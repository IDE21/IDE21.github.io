import React from "react";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const useLayout = typeof document !== "undefined" ? React.useLayoutEffect : React.useEffect;

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand("copy"); } catch {} ta.remove(); return ok;
  }
}

// A statistic that counts up once, the first time it is seen. The page itself always holds the final number.
export function CountUp({ value }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    // Optional sign, digits (commas allowed), then any suffix such as % or K+.
    const m = /^([+-]?)([\d,.]+)(.*)$/.exec(value), el = ref.current;
    if (!m || !("IntersectionObserver" in window)) return;
    const digits = m[2].replace(/,/g, ""), end = +digits, dec = (digits.split(".")[1] || "").length;
    const fmt = n => m[1] + (m[2].includes(",") ? Math.round(n).toLocaleString("en-US") : n.toFixed(dec)) + m[3];
    let raf;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = now => {
        const p = Math.min(1, (now - t0) / 1100);
        el.textContent = p === 1 ? value : fmt(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); el.textContent = value; };
  }, [value]);
  return <><span className="sr-only">{value}</span><span ref={ref} aria-hidden="true" className="tabular-nums">{value}</span></>;
}

// Cards glide to their new place when the filter changes.
export function useGlide(key) {
  const box = React.useRef(null), old = React.useRef(null);
  const cards = () => [...box.current.querySelectorAll("[data-card]")];
  const remember = () => { old.current = new Map(cards().map(el => [el.dataset.card, el.getBoundingClientRect()])); };
  useLayout(() => {
    const prev = old.current; old.current = null;
    if (!prev || calm()) return;
    cards().forEach(el => {
      const a = prev.get(el.dataset.card), b = el.getBoundingClientRect();
      if (!a) { el.animate([{ opacity: 0, transform: "scale(.96)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "ease-out" }); return; }
      const x = a.left - b.left, y = a.top - b.top;
      if (x || y) el.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(.2,.7,.2,1)" });
    });
  }, [key]);
  return [box, remember];
}

// Search text: ignore case, Arabic vowel marks and letter variants.
const norm = s => s.toLowerCase().replace(/[ً-ْـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");

// Quick search over sections, projects and papers.
export function Palette({ t, items, open, onClose }) {
  const dlg = React.useRef(null);
  const [q, setQ] = React.useState("");
  const [at, setAt] = React.useState(0);
  React.useEffect(() => {
    const d = dlg.current;
    if (open && !d.open) { setQ(""); setAt(0); d.showModal(); }
    if (!open && d.open) d.close();
  }, [open]);
  const words = norm(q).split(/\s+/).filter(Boolean);
  const found = items.filter(x => { const hay = norm(x.title + " " + x.find); return words.every(w => hay.includes(w)); });
  const move = n => {
    if (!found.length) return;
    const next = (n + found.length) % found.length; setAt(next);
    const el = document.getElementById("find-" + next); if (el) el.scrollIntoView({ block: "nearest" });
  };
  const onKey = e => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "ArrowDown") { e.preventDefault(); move(at + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); move(at - 1); }
    else if (e.key === "Enter") { e.preventDefault(); const el = document.getElementById("find-" + at); if (el) el.click(); }
  };
  return (
    <dialog ref={dlg} aria-label={t.search} onClose={onClose} onClick={e => { if (e.target === dlg.current) onClose(); }}
      className="palette w-[calc(100%-32px)] max-w-[620px] p-0 overflow-hidden rounded-[18px] border border-[var(--border)] bg-[var(--surf)] text-[var(--text)]">
      <div className="flex flex-col max-h-[min(540px,76dvh)]">
        <div className="shrink-0 flex items-center gap-2 ps-5 pe-3 border-b border-[var(--border)]">
          <input autoFocus value={q} onChange={e => { setQ(e.target.value); setAt(0); }} onKeyDown={onKey} placeholder={t.searchHint} aria-label={t.search}
            role="combobox" aria-expanded="true" aria-controls="find-list" aria-activedescendant={found.length ? "find-" + at : undefined} autoComplete="off" spellCheck="false"
            className="flex-1 min-w-0 min-h-[58px] bg-transparent outline-none text-[16px]" />
          <button type="button" onClick={onClose} className="ix min-h-[40px] px-3 rounded-[10px] text-[14px] font-semibold text-[var(--muted)] cursor-pointer hover:bg-[var(--soft)]">{t.close}</button>
        </div>
        <div id="find-list" role="listbox" aria-label={t.search} className="overflow-y-auto p-2">
          {found.map((x, i) => (
            <a key={x.href} id={"find-" + i} role="option" aria-selected={i === at} tabIndex={-1} href={x.href} {...(x.ext ? { target: "_blank", rel: "noopener" } : {})}
              onMouseMove={() => setAt(i)} onClick={onClose}
              className={"flex items-center justify-between gap-4 min-h-[46px] px-3 py-2 rounded-[10px] text-[15px] leading-[1.5] " + (i === at ? "bg-[var(--soft)] text-[var(--navy)]" : "")}>
              <span className="font-semibold" dir="auto">{x.title}</span><span className="shrink-0 text-[13px] text-[var(--muted)]">{x.kind}</span>
            </a>
          ))}
        </div>
        {!found.length && <p role="status" className="px-5 pb-6 pt-2 text-[15px] text-[var(--muted)]">{t.searchEmpty}</p>}
      </div>
    </dialog>
  );
}

// A tick that draws itself.
export function Tick() {
  return <svg className="tick" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 13l4.5 4.5L19 7" pathLength="1" /></svg>;
}

// The paper plane on the CV request buttons: it leaves forward and comes back from behind.
export function Plane() {
  return <svg data-plane="" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:-scale-x-100"><path d="M21 3 10 14M21 3l-7 18-4-7-7-4z" /></svg>;
}
export function flyPlane(e) {
  const el = e.currentTarget.querySelector("[data-plane]");
  if (!el || calm()) return;
  const d = document.documentElement.dir === "rtl" ? -1 : 1;
  el.animate([
    { translate: "0 0", opacity: 1 },
    { translate: 24 * d + "px -18px", opacity: 0, offset: 0.4 },
    { translate: -18 * d + "px 14px", opacity: 0, offset: 0.41 },
    { translate: "0 0", opacity: 1 },
  ], { duration: 750, easing: "ease-in-out" });
}

// Page background: a triangle lattice drawn on a canvas. Scrolling bends and stretches it in the direction
// the reader moves, any press sends a ring through it that lights the lines it crosses, and the pointer
// brightens the lines near it. It stops drawing when nothing moves.
export function ScrollBackdrop() {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const cv = ref.current, cx = cv.getContext("2d");
    if (!cx) return;
    const still = calm();
    const S = 58, H = S * Math.sqrt(3) / 2;         // side and row height of the triangles
    let W = 0, Ht = 0, dpr = 1, raf = 0, last = performance.now(), t = 0;
    let lastY = scrollY, vel = 0, energy = 1;
    const rings = [], ptr = { x: -1e4, y: -1e4, on: 0 };
    const css = () => {
      const st = getComputedStyle(document.documentElement);
      return { line: st.getPropertyValue("--line").trim() || "#2F6FB0", dark: document.documentElement.classList.contains("dark") };
    };
    const rgb = hex => { const m = hex.replace("#", ""); const v = parseInt(m.length === 3 ? m.replace(/./g, c => c + c) : m, 16); return [v >> 16 & 255, v >> 8 & 255, v & 255]; };
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; Ht = innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(Ht * dpr); cv.style.width = W + "px"; cv.style.height = Ht + "px";
    };
    const draw = () => {
      const { line, dark } = css(), [r, g, b] = rgb(line);
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, Ht);
      const base = dark ? 0.085 : 0.07, off = -((scrollY * 0.35) % (H * 2));
      const cols = Math.ceil(W / S) + 3, rows = Math.ceil(Ht / H) + 4;
      const now = performance.now();
      // Node positions, then bent by scroll speed, pushed by rings and pulled toward the pointer.
      const P = [], L = [];
      for (let j = 0; j < rows; j++) {
        const row = [], lit = [];
        for (let i = 0; i < cols; i++) {
          let x = (i - 1) * S + (j % 2 ? S / 2 : 0), y = (j - 2) * H + off, glow = 0;
          const wave = Math.sin(x / 160 + t * 1.3) * Math.cos(y / 220 - t * 0.7);
          y += vel * 0.9 * (0.6 + 0.4 * wave); x += vel * 0.25 * wave;
          for (const q of rings) {
            const age = (now - q.t) / 1000, R = age * 760, d = Math.hypot(x - q.x, y - q.y), k = Math.max(0, 1 - Math.abs(d - R) / 70) * Math.max(0, 1 - age / 1.6);
            if (k > 0 && d > 0) { x += (x - q.x) / d * 16 * k; y += (y - q.y) / d * 16 * k; glow += k; }
          }
          const dp = Math.hypot(x - ptr.x, y - ptr.y), kp = Math.max(0, 1 - dp / 190) * ptr.on;
          glow += kp * 0.8;
          row.push([x, y]); lit.push(Math.min(1.4, glow + Math.min(0.6, Math.abs(vel) / 40) * (0.5 + 0.5 * wave)));
        }
        P.push(row); L.push(lit);
      }
      cx.lineWidth = 1;
      const seg = (a, c, k) => {
        cx.strokeStyle = `rgba(${r},${g},${b},${(base + k * 0.5).toFixed(3)})`;
        cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(c[0], c[1]); cx.stroke();
      };
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const a = P[j][i], la = L[j][i];
        if (i + 1 < cols) seg(a, P[j][i + 1], (la + L[j][i + 1]) / 2);
        if (j + 1 < rows) {
          const d1 = j % 2 ? i : i - 1, d2 = j % 2 ? i + 1 : i;
          if (d1 >= 0 && d1 < cols) seg(a, P[j + 1][d1], (la + L[j + 1][d1]) / 2);
          if (d2 >= 0 && d2 < cols) seg(a, P[j + 1][d2], (la + L[j + 1][d2]) / 2);
        }
        if (la > 0.25) { cx.fillStyle = `rgba(${r},${g},${b},${Math.min(0.9, la * 0.7).toFixed(3)})`; cx.fillRect(a[0] - 1.5, a[1] - 1.5, 3, 3); }
      }
    };
    const loop = now => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      const dy = scrollY - lastY; lastY = scrollY;
      vel += (Math.max(-60, Math.min(60, dy)) - vel) * 0.18;
      ptr.on += ((ptr.x > -1e3 ? 1 : 0) - ptr.on) * 0.1;
      while (rings.length && now - rings[0].t > 1700) rings.shift();
      draw();
      energy = Math.abs(vel) + rings.length + (Math.abs(dy) > 0 ? 1 : 0);
      raf = energy > 0.05 || ptr.on > 0.02 && ptr.on < 0.98 ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => { if (!raf && !still) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    const onScroll = () => { if (still) draw(); else kick(); };
    const onDown = e => { if (still) return; rings.push({ x: e.clientX, y: e.clientY, t: performance.now() }); if (rings.length > 6) rings.shift(); kick(); };
    const onMove = e => { if (e.pointerType !== "mouse" || still) return; ptr.x = e.clientX; ptr.y = e.clientY; if (!raf) { draw(); kick(); } };
    const onLeave = () => { ptr.x = ptr.y = -1e4; kick(); };
    const onResize = () => { size(); draw(); };
    const themeWatch = new MutationObserver(() => draw());
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    size(); draw();
    addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onResize);
    addEventListener("pointerdown", onDown, { passive: true }); addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf); themeWatch.disconnect();
      removeEventListener("scroll", onScroll); removeEventListener("resize", onResize);
      removeEventListener("pointerdown", onDown); removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="backdrop" />;
}

// Experience as a deck of cards. The cards behind the top one are drawn in full, so when the top card
// leaves, the next one is already there with all its text. Tap, swipe, the buttons or the arrow keys move it.
export function ExperienceDeck({ t, lang, items }) {
  const [at, setAt] = React.useState(0);
  const [busy, setBusy] = React.useState(false);
  const cards = React.useRef([]), drag = React.useRef(null);
  const n = items.length;
  const rtl = t.dir === "rtl";
  const topEl = () => cards.current[at];
  const go = step => {
    if (busy) return;
    const el = topEl(), next = (at + step + n) % n;
    if (!el || calm()) { setAt(next); return; }
    const away = (step > 0 ? -1 : 1) * (rtl ? -1 : 1);
    if (step > 0) {
      // The top card flies off; the full card under it moves up.
      setBusy(true);
      const dx = drag.current ? drag.current.dx : 0;
      const out = el.animate([{ transform: `translateX(${dx}px)` }, { transform: `translateX(${away * 115}%) rotate(${away * 8}deg)`, opacity: 0 }],
        { duration: 340, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards" });
      setAt(next);
      out.onfinish = () => { out.cancel(); setBusy(false); };
    } else {
      // The previous card comes back in from the side, already showing its text.
      setAt(next);
      requestAnimationFrame(() => {
        const inEl = cards.current[next];
        if (inEl) inEl.animate([{ transform: `translateX(${away * 115}%) rotate(${away * 8}deg)`, opacity: 0 }, { transform: "none", opacity: 1 }],
          { duration: 360, easing: "cubic-bezier(.2,.7,.2,1)" });
      });
    }
  };
  // Jump straight to any role from the list of titles.
  const jump = i => { if (i !== at) go(i - at); };
  const down = e => {
    if (e.button !== 0 || e.target.closest("button,a")) return;
    drag.current = { x: e.clientX, y: e.clientY, dx: 0, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = e => {
    const d = drag.current;
    if (!d) return;
    d.dx = e.clientX - d.x;
    if (Math.abs(d.dx) > 6 || Math.abs(e.clientY - d.y) > 6) d.moved = true;
    if (d.moved && !calm()) topEl().style.translate = `${d.dx}px 0`, topEl().style.rotate = `${d.dx / 40}deg`;
  };
  const reset = el => { el.style.translate = ""; el.style.rotate = ""; };
  // The browser took the gesture over (a vertical scroll): put the card back, change nothing.
  const cancel = () => { if (drag.current) { drag.current = null; reset(topEl()); } };
  const up = () => {
    const d = drag.current;
    if (!d) return;
    const el = topEl();
    reset(el);
    if (!d.moved) { drag.current = null; go(1); return; }
    if (Math.abs(d.dx) > 70) {
      // Dragging toward the reading start means "next", the other way "previous".
      const forward = rtl ? d.dx > 0 : d.dx < 0;
      go(forward ? 1 : -1);
    } else {
      el.animate([{ translate: `${d.dx}px 0`, rotate: `${d.dx / 40}deg` }, { translate: "0 0", rotate: "0deg" }], { duration: 260, easing: "cubic-bezier(.2,.7,.2,1)" });
    }
    drag.current = null;
  };
  const orgOf = y => (lang === "ar" && y.orgAr) || y.org;
  // The deck is as tall as the card on top; longer cards behind it are clipped below.
  const deck = React.useRef(null);
  useLayout(() => {
    const el = topEl(), box = deck.current;
    if (!el || !box || !("ResizeObserver" in window)) return;
    const fit = () => { box.style.height = el.offsetHeight + 52 + "px"; };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, [at, lang]);
  return (
    <div className="flex flex-col gap-6" role="region" aria-roledescription={lang === "ar" ? "بطاقات" : "carousel"} aria-label={t.experienceTitle}
      onKeyDown={e => { const s = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key]; if (s) { e.preventDefault(); go(s); } }}>
      <ol aria-label={t.expAll} className="flex gap-2 overflow-x-auto no-bar -mx-5 px-5 pb-1 lg:mx-0 lg:px-0 lg:grid lg:grid-cols-4 lg:overflow-visible">
        {items.map((x, i) => (
          <li key={i} className="shrink-0 lg:min-w-0">
            <button type="button" onClick={() => jump(i)} aria-current={i === at ? "true" : undefined}
              className={"ix flex flex-col items-start gap-[2px] lg:w-full lg:h-full min-h-[44px] px-3 py-2 rounded-[10px] border text-start cursor-pointer transition-colors " +
                (i === at ? "border-[var(--navy)] bg-[var(--soft)]" : "border-[var(--border)] bg-[var(--surf)] hover:border-[var(--navy)]")}>
              <span className="text-[14px] font-semibold leading-[1.4] whitespace-nowrap lg:whitespace-normal">{x[lang][0]}</span>
              <span className="text-[12px] leading-[1.4] text-[var(--muted)] whitespace-nowrap lg:whitespace-normal" dir="auto">{orgOf(x)}</span>
            </button>
          </li>
        ))}
      </ol>
      <div ref={deck} className="deck grid items-start pt-[52px]">
        {items.map((x, i) => {
          const k = (i - at + n) % n, front = k === 0, shown = k < 3;
          const [title, tasks] = x[lang];
          return (
            <article key={i} ref={el => { cards.current[i] = el; }} aria-hidden={front ? undefined : true} inert={front ? undefined : ""}
              onPointerDown={front ? down : undefined} onPointerMove={front ? move : undefined} onPointerUp={front ? up : undefined} onPointerCancel={front ? cancel : undefined}
              className={"deck-card window rounded-[20px] border border-[var(--border)] p-6 lg:p-10 " + (front ? "cursor-pointer select-none touch-pan-y" : "pointer-events-none")}
              style={{ gridArea: "1 / 1", zIndex: n - k, background: k === 2 ? "var(--soft)" : "var(--surf)",
                transform: shown ? `translateY(${-k * 25}px) scale(${1 - k * 0.035})` : "translateY(-50px) scale(.93)", opacity: shown ? 1 : 0 }}>
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[14px] text-[var(--muted)]">
                <span className="font-semibold text-[var(--line)]" dir="auto">{orgOf(x)}</span>
                <span dir={lang === "ar" && x.dateAr ? "rtl" : "ltr"}>{(lang === "ar" && x.dateAr) || x.date}</span>
              </div>
              <h3 className="mt-3 text-[24px] lg:text-[32px] font-bold leading-[1.35]">{title}</h3>
              {x.type && <p className="mt-2 text-[14px] text-[var(--muted)]">{x.type[lang]}</p>}
              <ul className="mt-6 grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-x-10 text-[15px] lg:text-[16px] leading-[1.8]">
                {tasks.map(s => <li key={s} className="task">{s}</li>)}
              </ul>
            </article>
          );
        })}
      </div>
      <p className="sr-only" aria-live="polite">{orgOf(items[at])}: {items[at][lang][0]}</p>
      <div className="flex items-center justify-between gap-4">
        <span className="text-[15px] font-semibold text-[var(--muted)]"><span dir="ltr">{at + 1}</span> {t.expOf} <span dir="ltr">{n}</span></span>
        <div className="flex gap-2">
          <button type="button" onClick={() => go(-1)} aria-label={t.expPrev} className="ix w-[44px] h-[44px] inline-flex items-center justify-center rounded-[12px] border border-[var(--border)] bg-[var(--surf)] cursor-pointer hover:border-[var(--navy)]">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:-scale-x-100"><path d="M15 18l-6-6 6-6" /></svg>
          </button>
          <button type="button" onClick={() => go(1)} aria-label={t.expNext} className="ix btn inline-flex items-center gap-2 min-h-[44px] px-5 rounded-[12px] bg-[var(--btn)] text-white text-[15px] font-semibold cursor-pointer hover:bg-[var(--btn-h)]">
            {t.expNext}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:-scale-x-100"><path d="M9 18l6-6-6-6" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
}

// Experience timeline: a line that fills as the page scrolls, and lights each role once it reaches it.
// Without JavaScript the plain line stays; the live line only appears after it is measured.
export function useLiveLine() {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const ol = ref.current;
    if (!ol) return;
    let raf = 0, top = 0, len = 0, stops = [];
    const measure = () => {
      const dots = [...ol.querySelectorAll(".tl-dot")];
      if (dots.length < 2) return;
      // Layout offsets, not screen boxes: the roles fade in with a slide, and the line must sit where they end up.
      const mid = d => { let x = d.offsetWidth / 2, y = d.offsetHeight / 2, el = d; while (el && el !== ol) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } return { x, y }; };
      const pts = dots.map(mid);
      top = pts[0].y; len = pts[pts.length - 1].y - top;
      stops = pts.map(p => (p.y - top) / len);
      ol.style.setProperty("--rail-x", pts[0].x + "px");
      ol.style.setProperty("--rail-top", top + "px");
      ol.style.setProperty("--rail-h", len + "px");
      ol.classList.add("is-live");
      paint();
    };
    const paint = () => {
      raf = 0;
      if (!len) return;
      // The line's tip follows a point 60% down the screen.
      const y = window.innerHeight * 0.6 - ol.getBoundingClientRect().top - top;
      const p = Math.max(0, Math.min(1, y / len));
      ol.style.setProperty("--p", p.toFixed(4));
      ol.querySelectorAll(".tl-item").forEach((li, i) => li.classList.toggle("is-on", p >= stops[i] - 0.001));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(paint); };
    const ro = new ResizeObserver(measure);
    ro.observe(ol);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    measure();
    return () => { ro.disconnect(); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", measure); cancelAnimationFrame(raf); };
  }, []);
  return ref;
}

// A paragraph whose words light up one by one as it scrolls through the screen.
// The page itself holds the full text in normal colour; dimming starts only once this runs.
export function ScrollWords({ text, className }) {
  const ref = React.useRef(null);
  const words = text.split(" ");
  React.useEffect(() => {
    const p = ref.current;
    if (!p || calm()) return;
    const spans = [...p.querySelectorAll("[data-w]")];
    let raf = 0, last = -1;
    const paint = () => {
      raf = 0;
      const r = p.getBoundingClientRect(), h = window.innerHeight;
      // Starts when the paragraph's top reaches 85% of the screen, ends when its bottom reaches 55%.
      const start = h * 0.85, end = h * 0.55;
      const prog = Math.max(0, Math.min(1, (start - r.top) / (start - end + r.height)));
      const n = Math.round(prog * spans.length);
      if (n === last) return;
      last = n;
      spans.forEach((s, i) => s.classList.toggle("lit", i < n));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(paint); };
    p.classList.add("is-live");
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); p.classList.remove("is-live"); };
  }, [text]);
  return (
    <p ref={ref} className={"sw " + (className || "")}>
      {words.map((w, i) => <React.Fragment key={i}>{i > 0 && " "}<span data-w>{w}</span></React.Fragment>)}
    </p>
  );
}
