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
    const m = /^([\d.]+)(.*)$/.exec(value), el = ref.current;
    if (!m || !("IntersectionObserver" in window) || calm()) return;
    const end = +m[1], dec = (m[1].split(".")[1] || "").length;
    let raf;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = now => {
        const p = Math.min(1, (now - t0) / 1100);
        el.textContent = p === 1 ? value : (end * (1 - Math.pow(1 - p, 3))).toFixed(dec) + m[2];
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

// The line under the chosen tab: it stretches to the next tab, then shrinks onto it.
export function TabLine({ index }) {
  const ref = React.useRef(null), last = React.useRef(null);
  const place = move => {
    const line = ref.current, tab = line.parentElement.querySelectorAll("[role=tab]")[index];
    const b = { left: tab.offsetLeft, width: tab.offsetWidth }, a = last.current;
    last.current = b;
    line.style.left = b.left + "px"; line.style.width = b.width + "px";
    if (!move || !a || calm() || a.left === b.left) return;
    const left = Math.min(a.left, b.left), width = Math.max(a.left + a.width, b.left + b.width) - left;
    line.animate([a, { left, width }, b].map(r => ({ left: r.left + "px", width: r.width + "px" })), { duration: 420, easing: "ease-in-out" });
  };
  useLayout(() => { place(true); }, [index]);
  React.useEffect(() => {
    if (!("ResizeObserver" in window)) return;
    const ro = new ResizeObserver(() => place(false));
    ref.current.parentElement.querySelectorAll("[role=tab]").forEach(el => ro.observe(el));
    return () => ro.disconnect();
  }, [index]);
  return <span ref={ref} aria-hidden="true" className="absolute bottom-0 h-[2px] rounded-full bg-[var(--navy)] pointer-events-none" />;
}
