import React from "react";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const cssVar = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

// Repeatable random numbers, so every visitor starts from the same picture.
function seeded(a) {
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Two curved groups that interlock, plus noise. Positions are 0 to 1 across the canvas; c is the class (0 blue, 1 orange).
const START = (() => {
  const r = seeded(21), out = [];
  for (let i = 0; i < 17; i++) {
    const a = Math.PI * (i / 16), n = () => (r() - 0.5) * 0.12;
    out.push({ x: 0.38 + 0.27 * Math.cos(a) + n(), y: 0.60 - 0.40 * Math.sin(a) + n(), c: 0 });
    out.push({ x: 0.62 - 0.27 * Math.cos(a) + n(), y: 0.40 + 0.40 * Math.sin(a) + n(), c: 1 });
  }
  return out;
})();
const MAX = 120;

// The k points closest to (x, y), measured in pixels.
function nearest(pts, x, y, k, w, h) {
  const best = [];
  for (const p of pts) {
    const dx = p.x * w - x, dy = p.y * h - y, d = dx * dx + dy * dy;
    if (best.length === k && d >= best[k - 1].d) continue;
    let i = best.length === k ? k - 1 : best.length;
    while (i > 0 && best[i - 1].d > d) { best[i] = best[i - 1]; i--; }
    best[i] = { d, p };
  }
  return best;
}

// The border between the two classes as one smooth line: edge midpoints are joined into chains, then averaged with their neighbours.
function border(side, cw, ch, cell) {
  const next = new Map(), W = cw * 2 + 2, link = (a, b) => { (next.get(a) || next.set(a, []).get(a)).push(b); (next.get(b) || next.set(b, []).get(b)).push(a); };
  for (let y = 0; y < ch - 1; y++) for (let x = 0; x < cw - 1; x++) {
    const i = y * cw + x, a = side[i], b = side[i + 1], c = side[i + cw + 1], d = side[i + cw], m = [];
    // Midpoints of the four sides of this square, on a grid twice as fine.
    if (a !== b) m.push(y * 2 * W + x * 2 + 1);
    if (b !== c) m.push((y * 2 + 1) * W + x * 2 + 2);
    if (c !== d) m.push((y * 2 + 2) * W + x * 2 + 1);
    if (d !== a) m.push((y * 2 + 1) * W + x * 2);
    for (let n = 0; n + 1 < m.length; n += 2) link(m[n], m[n + 1]);
  }
  const path = new Path2D(), seen = new Set();
  const walk = start => {
    const pts = []; let at = start;
    while (at !== undefined && !seen.has(at)) { seen.add(at); pts.push([(at % W / 2 + 0.5) * cell, (Math.floor(at / W) / 2 + 0.5) * cell]); at = next.get(at).find(n => !seen.has(n)); }
    const closed = pts.length > 8 && next.get(start).length > 1, R = 4, N = pts.length;
    for (let i = 0; i < N; i++) {
      let sx = 0, sy = 0, n = 0;
      const r = closed ? R : Math.min(R, i, N - 1 - i);
      for (let k = -r; k <= r; k++) { const p = pts[(i + k + N) % N]; sx += p[0]; sy += p[1]; n++; }
      i ? path.lineTo(sx / n, sy / n) : path.moveTo(sx / n, sy / n);
    }
    if (closed) path.closePath();
  };
  for (const [k, v] of next) if (v.length === 1 && !seen.has(k)) walk(k);
  for (const k of next.keys()) if (!seen.has(k)) walk(k);
  return path;
}

// A real k-nearest-neighbours classifier the visitor can teach: tap to add a point and the map is worked out again.
export function KnnPlay({ t }) {
  const canvas = React.useRef(null);
  const [colour, setColour] = React.useState(1);
  const [k, setK] = React.useState(5);
  const [added, setAdded] = React.useState(0);
  const [read, setRead] = React.useState(null);
  const live = React.useRef({ pts: START, k: 5, colour: 1, probe: null, touched: false });
  const api = React.useRef(null);

  React.useEffect(() => {
    const el = canvas.current, g = el.getContext("2d"), st = live.current;
    let w = 0, h = 0, field = null, old = null, t0 = 0, raf = 0, shown = false, col = {}, last = "";
    const CELL = matchMedia("(pointer:coarse)").matches ? 4 : 2;
    const colours = () => { col = { a: cssVar("--line"), b: cssVar("--warm"), bg: cssVar("--surf"), text: cssVar("--text") }; };

    const compute = () => {
      const cw = Math.ceil(w / CELL), ch = Math.ceil(h / CELL);
      const c = document.createElement("canvas"); c.width = cw; c.height = ch;
      const img = new ImageData(cw, ch), side = new Uint8Array(cw * ch), A = rgb(col.a), B = rgb(col.b);
      for (let j = 0, i = 0; j < ch; j++) for (let x = 0; x < cw; x++, i++) {
        let v = 0;
        for (const n of nearest(st.pts, (x + 0.5) * CELL, (j + 0.5) * CELL, st.k, w, h)) v += n.p.c;
        const share = v / st.k, s = share > 0.5 ? 1 : 0, C = s ? B : A;
        side[i] = s;
        // The surer the vote, the stronger the colour.
        img.data[i * 4] = C[0]; img.data[i * 4 + 1] = C[1]; img.data[i * 4 + 2] = C[2];
        img.data[i * 4 + 3] = 34 + 64 * Math.abs(share * 2 - 1);
      }
      c.getContext("2d").putImageData(img, 0, 0);
      c.line = border(side, cw, ch, CELL);
      old = field; field = c; t0 = performance.now();
    };

    const draw = now => {
      raf = 0;
      if (!w || !field) return;
      const mix = old && !calm() ? Math.min(1, (now - t0) / 320) : 1;
      g.clearRect(0, 0, w, h);
      if (mix < 1) { g.globalAlpha = 1 - mix; g.drawImage(old, 0, 0, w, h); }
      g.globalAlpha = mix; g.drawImage(field, 0, 0, w, h);
      g.strokeStyle = col.text; g.lineWidth = 2.5; g.lineCap = g.lineJoin = "round"; g.stroke(field.line); g.globalAlpha = 1;

      // Until someone touches it, a test point wanders across the map to show how it works.
      const roam = !st.touched && !calm();
      if (roam) { const s = now / 1000; st.probe = { x: w * (0.5 + 0.34 * Math.sin(s * 0.42)), y: h * (0.5 + 0.32 * Math.sin(s * 0.63 + 1)) }; }
      let near = [], vote = 0;
      if (st.probe) {
        near = nearest(st.pts, st.probe.x, st.probe.y, st.k, w, h);
        vote = near.reduce((a, n) => a + n.p.c, 0);
        g.strokeStyle = col.text; g.lineWidth = 1.5; g.globalAlpha = 0.55;
        for (const n of near) { g.beginPath(); g.moveTo(st.probe.x, st.probe.y); g.lineTo(n.p.x * w, n.p.y * h); g.stroke(); }
        g.globalAlpha = 1;
      }
      let popping = false;
      for (const p of st.pts) {
        let r = 6;
        if (p.born) { const a = Math.min(1, (now - p.born) / 380); if (a < 1) popping = true; r = 7 * (calm() ? 1 : 1 + 1.3 * Math.sin(a * Math.PI) * (1 - a * 0.4)); }
        g.beginPath(); g.arc(p.x * w, p.y * h, r, 0, 7); g.fillStyle = p.c ? col.b : col.a; g.fill(); g.lineWidth = 2; g.strokeStyle = col.bg; g.stroke();
      }
      if (st.probe) {
        const win = vote > st.k / 2 ? 1 : 0, votes = win ? vote : st.k - vote;
        g.beginPath(); g.arc(st.probe.x, st.probe.y, 11, 0, 7); g.fillStyle = col.bg; g.fill(); g.lineWidth = 4; g.strokeStyle = win ? col.b : col.a; g.stroke();
        const key = win + "/" + votes + "/" + st.k;
        if (key !== last) { last = key; setRead([win, votes, st.k]); }
      }
      if (shown && (roam || mix < 1 || popping)) raf = requestAnimationFrame(draw);
    };
    const paint = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const again = () => { compute(); paint(); };
    const size = () => {
      const r = {width:el.clientWidth,height:el.clientHeight}, dpr = Math.min(2, window.devicePixelRatio || 1);
      if (!r.width || (r.width === w && r.height === h)) return;
      w = r.width; h = r.height; el.width = Math.round(w * dpr); el.height = Math.round(h * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      st.probe = null; field = null; compute(); old = null; paint();
    };
    const add = (x, y) => {
      st.touched = true; st.probe = { x, y };
      st.pts = [...st.pts, { x: x / w, y: y / h, c: st.colour, born: performance.now() }].slice(-MAX);
      setAdded(n => n + 1); again();
    };
    const at = e => { const r = el.getBoundingClientRect(); return [(e.clientX - r.left)*w/r.width, (e.clientY - r.top)*h/r.height]; };
    const move = e => { if (e.pointerType !== "mouse") return; const [x, y] = at(e); st.touched = true; st.probe = { x, y }; paint(); };
    const click = e => add(...at(e));
    // Keyboard: arrows move the test point, Enter or Space adds a point there.
    const key = e => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (d) {
        e.preventDefault(); st.touched = true; const p = st.probe || { x: w / 2, y: h / 2 };
        st.probe = { x: Math.max(8, Math.min(w - 8, p.x + d[0] * 16)), y: Math.max(8, Math.min(h - 8, p.y + d[1] * 16)) }; paint();
      } else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); const p = st.probe || { x: w / 2, y: h / 2 }; add(p.x, p.y); }
    };
    api.current = { again, reset() { st.pts = START; st.touched = false; again(); } };

    colours(); size();
    const ro = new ResizeObserver(size); ro.observe(el);
    const io = new IntersectionObserver(([e]) => { shown = e.isIntersecting; if (shown) paint(); }); io.observe(el);
    const mo = new MutationObserver(() => { const was = col.a + col.b; colours(); if (was !== col.a + col.b) again(); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    el.addEventListener("pointermove", move); el.addEventListener("click", click); el.addEventListener("keydown", key);
    return () => { ro.disconnect(); io.disconnect(); mo.disconnect(); cancelAnimationFrame(raf); el.removeEventListener("pointermove", move); el.removeEventListener("click", click); el.removeEventListener("keydown", key); };
  }, []);

  const pickColour = c => { live.current.colour = c; setColour(c); };
  const pickK = n => { live.current.k = n; setK(n); api.current.again(); };
  const seg = on => "ix inline-flex items-center justify-center gap-2 min-h-[44px] min-w-[44px] px-3 rounded-[9px] text-[14px] font-semibold cursor-pointer transition-colors " + (on ? "bg-[var(--soft)] text-[var(--text)]" : "text-[var(--muted)] hover:text-[var(--text)]");
  const group = "inline-flex gap-[2px] p-[3px] rounded-[12px] border border-[var(--border)] bg-[var(--surf)]";
  return (
    <div className="play flex flex-col gap-3">
      <div className="relative rounded-[24px] overflow-hidden border border-[var(--border)] bg-[var(--surf)]">
        <canvas ref={canvas} tabIndex={0} role="application" aria-label={t.play.label} className="play-canvas ix block w-full" />
        <p className="play-read" aria-hidden="true">{read ? <><i className={read[0] ? "is-warm" : ""} />{t.play.read(read[0], read[1], read[2])}</> : t.play.hint}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label={t.play.pick} className={group}>
          {t.play.colours.map((n, i) => <button key={n} type="button" aria-pressed={colour === i} onClick={() => pickColour(i)} className={seg(colour === i)}><i className={"dot " + (i ? "is-warm" : "")} />{n}</button>)}
        </div>
        <div role="group" aria-label={t.play.kLabel} className={group}>
          {[1, 5, 15].map(n => <button key={n} type="button" aria-pressed={k === n} onClick={() => pickK(n)} className={seg(k === n)} dir="ltr">k={n}</button>)}
        </div>
        <button type="button" disabled={!added} style={{visibility:added?"visible":"hidden"}} onClick={() => { setAdded(0); api.current.reset(); }} className="ix ulink min-h-[40px] px-2 text-[14px] font-semibold text-[var(--navy)] cursor-pointer">{t.play.reset}</button>
      </div>
      <p className="text-[14px] leading-[1.8] text-[var(--muted)]">{t.play.note}</p>
      <span className="sr-only" aria-live="polite">{added > 0 ? t.play.said(added) : ""}</span>
    </div>
  );
}

// 1000 scans as 1000 dots, with the wrong ones lit. The same shuffled order is used for every model, so a weaker one only adds to the errors.
const ORDER = (() => { const r = seeded(9914), a = Array.from({ length: 1000 }, (_, i) => i); for (let i = 999; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
const RANK = (() => { const a = []; ORDER.forEach((d, i) => { a[d] = i; }); return a; })();
export const MODELS = [["CNN+KNN", 99.14], ["CNN", 98.12], ["AdaBoost", 97.34], ["Random Forest", 91.33]];
const wrongOf = acc => Math.round((100 - acc) * 10);

export function Result({ t, paper }) {
  const [m, setM] = React.useState(0);
  const canvas = React.useRef(null), goal = React.useRef(wrongOf(MODELS[0][1])), go = React.useRef(() => {});
  const [name, acc] = MODELS[m], wrong = wrongOf(acc);
  React.useEffect(() => {
    const el = canvas.current, g = el.getContext("2d");
    const cols = 40;
    let w = 0, h = 0, now = 0, raf = 0, shown = false;
    const draw = () => {
      raf = 0;
      if (!w) return;
      const target = shown ? goal.current : 0;
      now = calm() ? target : Math.abs(target - now) < 0.3 ? target : now + (target - now) * 0.09;
      g.clearRect(0, 0, w, h);
      const s = w / cols;
      for (let i = 0; i < 1000; i++) {
        const x = (i % cols + 0.5) * s, y = (Math.floor(i / cols) + 0.5) * s, lit = Math.max(0, Math.min(1, now - RANK[i]));
        g.fillStyle = "rgba(127,178,240,.38)"; g.beginPath(); g.arc(x, y, s * 0.2, 0, 7); g.fill();
        if (lit > 0) { g.fillStyle = "#FFA63D"; g.beginPath(); g.arc(x, y, s * (0.2 + 0.2 * lit), 0, 7); g.fill(); }
      }
      if (now !== target) raf = requestAnimationFrame(draw);
    };
    const paint = () => { if (!raf) raf = requestAnimationFrame(draw); };
    go.current = paint;
    const size = () => {
      const r = el.parentElement.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      if (!r.width || r.width === w) return;
      w = r.width; h = w / cols * (1000 / cols);
      el.style.height = h + "px"; el.width = Math.round(w * dpr); el.height = Math.round(h * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0); paint();
    };
    size();
    const ro = new ResizeObserver(size); ro.observe(el.parentElement);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { shown = true; paint(); io.disconnect(); } }, { threshold: 0.25 }); io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  const pick = i => { setM(i); goal.current = wrongOf(MODELS[i][1]); go.current(); };
  return (
    <section id="result" className="result w-full px-5 py-16 lg:py-28">
      <div className="max-w-[1220px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
        <div className="flex flex-col items-start gap-5">
          <p className="result-num" dir="ltr">{acc.toFixed(2)}%</p>
          <h2 className="text-[26px] lg:text-[36px] font-bold leading-[1.45] text-balance" aria-live="polite">{t.result.title(wrong)}</h2>
          <p className="text-[16px] lg:text-[17px] leading-[1.9] text-[#C9D6E8] max-w-[540px]">{t.result.text}</p>
          <div className="flex flex-col gap-3">
            <p className="text-[14px] text-[#A9BAD2]">{t.result.compare}</p>
            <div role="group" aria-label={t.result.compare} className="flex flex-wrap gap-2">
              {MODELS.map(([n], i) => <button key={n} type="button" aria-pressed={m === i} onClick={() => pick(i)} dir="ltr" className={"result-pick " + (m === i ? "is-on" : "")}>{n}</button>)}
            </div>
          </div>
          <p className="text-[14px] leading-[1.8] text-[#A9BAD2]">{t.result.note} <a href={paper} target="_blank" rel="noopener" className="ulink font-semibold text-white">{t.readPaper}</a></p>
        </div>
        <div className="w-full"><canvas ref={canvas} role="img" aria-label={t.result.alt(name, wrong)} className="block w-full" /></div>
      </div>
    </section>
  );
}
