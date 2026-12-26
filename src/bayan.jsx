import React from "react";

// The four synthetic companies from the Bayan showcase page, with the model's real output for each: chance of growth, SHAP value per figure, and what happened.
const CASES = [
  { ar: "التأمين", en: "Insurance", prob: 78, grew: false, rows: [["base", "0.9×", 0.762], ["yoy", "+42%", 0.427], ["roa", "5.4%", 0.272]] },
  { ar: "البنوك", en: "Banks", prob: 31, grew: false, rows: [["base", "1.1×", -0.836], ["roe", "6.4%", -0.416], ["qoq", "−14%", 0.384]] },
  { ar: "التجزئة", en: "Retail", prob: 18, grew: true, rows: [["roa", "1.6%", -0.617], ["last", "−36%", 0.432], ["yoy", "−21%", -0.418]] },
  { ar: "المواد الأساسية", en: "Basic materials", prob: 6, grew: true, rows: [["base", "1.1×", -0.842], ["roa", "1.7%", -0.528], ["roe", "6.2%", -0.33]] },
];

// "Can you beat the model?": read a report's key figures, guess, then see the forecast, its reasons and the outcome.
export function Bayan({ t, lang, link, code }) {
  const b = t.bayan;
  const [at, setAt] = React.useState(0);
  const [guesses, setGuesses] = React.useState([]);
  const c = CASES[at], guess = guesses[at], open = guess !== undefined;
  const done = guesses.length === CASES.length;
  const right = guesses.filter((g, i) => g === CASES[i].grew).length;
  const model = CASES.slice(0, guesses.length).filter(x => (x.prob > 50) === x.grew).length;
  const next = React.useRef(null), ask = React.useRef(null), moved = React.useRef(false);
  // Keep the keyboard where the visitor is: on "next" after a guess, on the first answer after moving on.
  React.useEffect(() => { if (!moved.current) return; (open ? next : ask).current?.focus({ preventScroll: true }); }, [open, at]);
  const pick = g => { if(g===c.grew) window.dispatchEvent(new CustomEvent("enad-cue",{detail:"thumb"})); moved.current = true; setGuesses(a => [...a, g]); };
  const go = () => { moved.current = true; if (done) { setGuesses([]); setAt(0); } else setAt(at + 1); };
  const ok = (c.prob > 50) === c.grew;
  return (
    <section id="bayan" className="bayan w-full px-5 py-16 lg:py-28">
      <div className="max-w-[1220px] mx-auto grid grid-cols-1 lg:grid-cols-[1fr_1.12fr] gap-10 lg:gap-16 items-center">
        <div className="flex flex-col items-start gap-5">
          <h2 className="text-[34px] lg:text-[48px] font-bold leading-[1.25] tracking-[-0.02em] text-balance">{b.title}</h2>
          <p className="text-[16px] lg:text-[17px] leading-[1.9] text-[var(--muted)] max-w-[540px]">{b.text}</p>
          <p className="text-[16px] lg:text-[17px] leading-[1.9] max-w-[540px]"><strong className="font-bold">{b.findingLead}</strong> {b.finding}</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-1">
            <a href={link} target="_blank" rel="noopener" className="ix btn inline-flex items-center min-h-[44px] px-5 rounded-[12px] text-[15px] font-semibold bg-[var(--btn)] text-white hover:bg-[var(--btn-h)]">{b.more}</a>
            <a href={code} target="_blank" rel="noopener" className="ix ulink text-[15px] font-semibold text-[var(--navy)]">{t.code}</a>
          </div>
        </div>

        <div className="sheet flex flex-col gap-5 p-5 lg:p-8">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="text-[18px] lg:text-[20px] font-bold">{b.company(c[lang])}</h3>
            <span className="text-[14px] text-[var(--muted)] whitespace-nowrap">{b.round(at + 1, CASES.length)}</span>
          </div>
          <ul key={at} className="flex flex-col">
            {c.rows.map(([k, v, s]) => (
              <li key={k} className="sheet-row">
                <span className="text-[15px] leading-[1.6]">{b.figures[k]}</span>
                <span className="text-[18px] font-bold tabular-nums" dir="ltr">{v}</span>
                <span className={"sheet-why " + (open ? "is-open" : "")} aria-hidden={!open}>
                  <span className={"sheet-bar " + (s > 0 ? "is-up" : "")}><i style={{ width: open ? Math.abs(s) / 0.9 * 100 + "%" : 0 }} /></span>
                  <span className="text-[13px] font-semibold text-[var(--muted)] whitespace-nowrap">{s > 0 ? b.up : b.down}</span>
                </span>
              </li>
            ))}
          </ul>
          <div aria-live="polite" className="sheet-foot flex flex-col gap-3">
            {!open ? <p className="text-[17px] font-bold leading-[1.6]">{b.question}</p> : (
              <>
                <p className="text-[17px] font-bold leading-[1.6]">{b.outcome(c.grew)} {b.verdict(guess === c.grew, ok)}</p>
                <p className="text-[15px] leading-[1.7] text-[var(--muted)]">{b.model(c.prob)} {b.score(right, model, guesses.length)}{done && " " + b.end}</p>
              </>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {!open ? <>
              <button ref={ask} type="button" onClick={() => pick(true)} className="ix btn sheet-pick">{b.yes}</button>
              <button type="button" onClick={() => pick(false)} className="ix btn sheet-pick">{b.no}</button>
            </> : <button ref={next} type="button" onClick={go} className="ix btn sheet-pick is-next">{done ? b.again : b.next}</button>}
          </div>
          <p className="text-[13px] leading-[1.7] text-[var(--muted)]">{b.note}</p>
        </div>
      </div>
    </section>
  );
}
