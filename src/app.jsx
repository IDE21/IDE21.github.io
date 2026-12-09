import React from "react";
import { MetalShader } from "./metal.jsx";
import { CountUp, ExperienceDeck, Palette, ScrollBackdrop, Tick, copyText, useGlide } from "./extras.jsx";

const S = window.SITE;
const articles = S.articles || [];
const ext = { target: "_blank", rel: "noopener" };

// The "E" mark from the X account picture, without its white background.
// It is drawn as a mask, so it takes the colour of the text around it (white over the hero, navy or light blue elsewhere).
function Logo({ size }) {
  return (
    <span role="img" aria-label="Enad Alruqi" className="logo-mark shrink-0 inline-block bg-current"
      style={{ width: Math.round(size * 214 / 186), height: size }} />
  );
}

// Buttons: solid navy or outlined.
function Button({ href, kind = "solid", children, ...rest }) {
  const k = {
    solid: "bg-[var(--btn)] text-white hover:bg-[var(--btn-h)]",
    outline: "border border-[var(--border)] text-[var(--text)] bg-[var(--surf)] hover:border-[var(--navy)]",
    light: "bg-white text-[#0A2F5C] hover:bg-[#E6EEF7]",
    glass: "border border-white/30 text-white hover:bg-white/10 hover:border-white",
  }[kind];
  return (
    <a href={href} {...rest} className={"ix btn inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-[12px] text-[15px] font-semibold whitespace-nowrap " + k}>{children}</a>
  );
}

// Section heading: title on the reading start, supporting text beside it.
function Heading({ title, sub }) {
  return (
    <div data-reveal className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-12 lg:items-end">
      <h2 className="text-[34px] lg:text-[48px] font-bold leading-[1.25] lg:leading-[1.2] tracking-[-0.02em] text-balance">{title}</h2>
      {sub && <p className="text-[16px] lg:text-[17px] leading-[1.8] text-[var(--muted)] max-w-[520px]">{sub}</p>}
    </div>
  );
}

function Section({ id, className = "", children }) {
  return (
    <section id={id} className={"w-full px-5 py-14 lg:py-24 " + className}>
      <div className="max-w-[1220px] mx-auto flex flex-col gap-8 lg:gap-12">{children}</div>
    </section>
  );
}

// Tools and interests, two quiet rows that sit still so they don't compete with the content.
function ToolStrip({ rows }) {
  return (
    <div className="flex flex-col gap-3 lg:gap-5">
      {rows.map((row, r) => (
        <ul key={r} className="flex flex-wrap justify-center gap-x-6 gap-y-2 lg:gap-x-10">
          {row.map(text => <li key={text} dir="auto" className="text-[17px] lg:text-[22px] font-bold text-[var(--muted)]">{text}</li>)}
        </ul>
      ))}
    </div>
  );
}

// Accuracy of each model in the published paper, as horizontal bars from 0 to 100%.
function AccuracyBars({ rows, label }) {
  return (
    <figure className="w-full h-full flex flex-col justify-center gap-3 px-6 lg:px-8 bg-[var(--soft)]" aria-label={label} dir="ltr">
      {rows.map(([name, v], i) => (
        <div key={name} className="grid grid-cols-[96px_1fr_52px] items-center gap-3 text-[13px]" style={{ fontFamily: "Inter, sans-serif" }}>
          <span className="font-semibold truncate">{name}</span>
          <span className="h-[10px] rounded-full bg-[var(--border)] overflow-hidden"><span className="block h-full rounded-full" style={{ width: v + "%", background: i === 0 ? "var(--navy)" : "var(--line)", opacity: i === 0 ? 1 : 0.55 }} /></span>
          <span className={"text-end tabular-nums " + (i === 0 ? "font-bold" : "text-[var(--muted)]")}>{v}%</span>
        </div>
      ))}
      <figcaption className="text-[12px] text-[var(--muted)]" style={{ fontFamily: "Inter, sans-serif" }}>ADNI · 4 stages · IEEE FICAC 2025</figcaption>
    </figure>
  );
}

function Showcase({ t, lang }) {
  const name = { code: t.code, demo: t.demo, paper: t.paper, showcase: t.showcaseLink };
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      {S.showcase.map(p => {
        const x = p[lang];
        return (
          <article key={p.repo} data-reveal className="flex flex-col rounded-[18px] border border-[var(--border)] bg-[var(--surf)] overflow-hidden">
            <div className="aspect-[16/10] border-b border-[var(--border)] overflow-hidden">
              {p.img
                ? <img src={p.img} alt={x.alt} width="960" height="600" loading="lazy" decoding="async" className="w-full h-full object-cover" />
                : <AccuracyBars rows={p.chart} label={x.alt} />}
            </div>
            <div className="flex flex-col gap-4 p-6 grow">
              <span className="tag self-start">{S.categories[p.cat][lang]}</span>
              <h3 className="text-[20px] font-bold leading-[1.45] text-balance">{x.title}</h3>
              <p className="text-[15px] leading-[1.8] text-[var(--muted)]">{x.text}</p>
              <dl className="grid grid-cols-2 gap-4 pt-1">
                {x.metrics.map(([v, l]) => (
                  <div key={v} className="flex flex-col items-start gap-1">
                    <dt className="order-2 text-[13px] leading-[1.6] text-[var(--muted)]">{l}</dt>
                    <dd className="order-1 text-[26px] font-bold leading-[1.2] text-[var(--navy)]" dir="ltr"><CountUp value={v} /></dd>
                  </div>
                ))}
              </dl>
              <div className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-2 text-[15px] font-semibold text-[var(--navy)]">
                {p.links.map(([k, href]) => (
                  <a key={k} href={href || "https://github.com/IDE21/" + p.repo} {...ext} aria-label={name[k] + ": " + x.title} className="ix ulink">{name[k]}</a>
                ))}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

// A window frame with the E mark and a title.
function Frame({ title, side, children, className = "" }) {
  return (
    <div className={"window flex overflow-hidden rounded-[16px] lg:rounded-[20px] border border-[var(--border)] bg-[var(--surf)] text-[var(--text)] " + className}>
      {side}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="shrink-0 flex items-center min-h-[54px] px-5 border-b border-[var(--border)] text-[15px] font-semibold">{title}</div>
        {children}
      </div>
    </div>
  );
}

function FilterButton({ on, onClick, children, count }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on}
      className={"ix shrink-0 inline-flex items-center gap-3 min-h-[40px] px-4 rounded-[10px] text-[14px] font-semibold whitespace-nowrap cursor-pointer transition-colors " +
        (on ? "bg-[var(--btn)] text-white" : "bg-[var(--surf)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] hover:border-[var(--navy)]")}>
      {children}<span className="opacity-70" dir="ltr">{count}</span>
    </button>
  );
}

// The hero window: every project in one table, filtered by field.
function Explorer({ t, lang, cats, label, count, cat, setCat }) {
  const list = S.projects.filter(p => cat === "all" || p.cat === cat).sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  const side = (
    <div className="hidden lg:flex w-[262px] shrink-0 flex-col border-e border-[var(--border)] bg-[var(--bg)]">
      <div className="flex items-center gap-3 min-h-[54px] px-5 border-b border-[var(--border)] font-bold text-[15px]"><span className="text-[var(--navy)] inline-flex"><Logo size={18} /></span>{t.name}</div>
      <div className="flex flex-col gap-1 p-3">
        {cats.map(c => (
          <button key={c} type="button" onClick={() => setCat(c)} aria-pressed={c === cat}
            className={"ix flex items-center justify-between gap-3 min-h-[42px] px-3 rounded-[10px] text-[14px] font-medium text-start cursor-pointer transition-colors " +
              (c === cat ? "bg-[var(--soft)] text-[var(--navy)] font-semibold" : "text-[var(--muted)] hover:bg-[var(--soft)]")}>
            {label(c)}<span className="text-[13px] opacity-70" dir="ltr">{count(c)}</span>
          </button>
        ))}
      </div>
    </div>
  );
  return (
    <Frame title={t.projectsTitle} side={side} className="h-[470px] lg:h-[590px]">
      <div className="lg:hidden shrink-0 flex gap-2 overflow-x-auto no-bar p-3 border-b border-[var(--border)]">
        {cats.map(c => <FilterButton key={c} on={c === cat} onClick={() => setCat(c)} count={count(c)}>{label(c)}</FilterButton>)}
      </div>
      <div className="bar flex-1 overflow-auto" tabIndex={0} role="region" aria-label={t.projectsTitle}>
        <table className="w-full border-collapse text-start text-[14px]">
          <thead className="sticky top-0 z-[1] bg-[var(--surf)] text-[13px] text-[var(--muted)]">
            <tr>
              <th className="th">{t.colProject}</th><th className="th">{t.colField}</th>
              <th className="th hidden sm:table-cell">{t.colTool}</th>
            </tr>
          </thead>
          <tbody>
            {list.map(p => (
              <tr key={p.repo} className="hover:bg-[var(--soft)] transition-colors">
                <td className="td font-semibold"><a className="ix ulink" href={"https://github.com/IDE21/" + p.repo} {...ext}>{p[lang][0]}</a></td>
                <td className="td"><span className="tag">{S.categories[p.cat][lang]}</span></td>
                <td className="td hidden sm:table-cell text-[var(--muted)]"><span dir="ltr">{p.lang}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Frame>
  );
}

// A bento cell: text on top, a small drawing of the fact below.
function Cell({ className = "", kind, title, text, children }) {
  return (
    <div data-reveal className={"cell relative overflow-hidden flex flex-col gap-6 p-6 lg:p-8 rounded-[20px] border border-[var(--border)] bg-[var(--surf)] " + className}>
      <div className="flex flex-col gap-2">
        <span className="text-[14px] font-medium text-[var(--line)]">{kind}</span>
        <h3 className="text-[20px] lg:text-[22px] font-bold leading-[1.4]">{title}</h3>
        {text && <p className="text-[15px] leading-[1.8] text-[var(--muted)] max-w-[640px]">{text}</p>}
      </div>
      <div className="mt-auto">{children}</div>
    </div>
  );
}

// Language: the build passes it in; in the browser the address decides (/en/ or ?lang=en), then the visitor's last choice.
function startLang() {
  const q = new URLSearchParams(location.search).get("lang");
  if (q === "ar" || q === "en") return q;
  if (/^\/en(\/|$)/.test(location.pathname)) return "en";
  return "ar";
}

export function Portfolio({ initialLang }) {
  const [lang, setLang] = React.useState(() => initialLang || startLang());
  const [cat, setCat] = React.useState("all");
  const [dark, setDark] = React.useState(() => typeof document !== "undefined" && document.documentElement.classList.contains("dark"));
  const [here, setHere] = React.useState("");
  const [scrolled, setScrolled] = React.useState(false);
  const [heroCat, setHeroCat] = React.useState("all");
  React.useEffect(() => { document.documentElement.classList.toggle("dark", dark); }, [dark]);
  React.useEffect(() => {
    // Follow the device setting until the visitor picks a mode.
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = e => { let saved = null; try { saved = localStorage.getItem("theme"); } catch {} if (!saved) setDark(e.matches); };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  const pickTheme = next => {
    setDark(next);
    try { localStorage.setItem("theme", next ? "dark" : "light"); } catch {}
  };
  const t = S.t[lang];

  // The header becomes a compact floating bar once the page moves.
  React.useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      // The section being read is the last one whose top has passed 40% of the screen.
      let now = "";
      document.querySelectorAll("main section[id]").forEach(el => { if (el.getBoundingClientRect().top < window.innerHeight * 0.4) now = el.id; });
      setHere(now);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Watch every [data-reveal] block; state is kept in data-state so React re-renders don't reset it.
  const seen = React.useRef(null);
  React.useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    document.documentElement.classList.add("reveal-on");
    if (!seen.current) {
      seen.current = { set: new WeakSet(), io: new IntersectionObserver(entries => {
        entries.forEach(e => {
          e.target.dataset.state = e.isIntersecting ? "in" : (e.boundingClientRect.top < 0 ? "above" : "below");
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }) };
    }
    const { set, io } = seen.current;
    document.querySelectorAll("[data-reveal]").forEach(el => {
      if (!set.has(el)) { set.add(el); io.observe(el); }
    });
  });
  React.useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = t.dir;
    // Keep the address in step with the language so it can be shared: / for Arabic, /en/ for English.
    const path = lang === "en" ? "/en/" : "/";
    const q = new URLSearchParams(location.search); q.delete("lang");
    const rest = (q.toString() ? "?" + q : "") + location.hash;
    if (location.pathname !== path || location.search !== (q.toString() ? "?" + q : "")) history.replaceState(null, "", path + rest);
    document.title = t.pageTitle;
  }, [lang]);

  const L = S.links;
  const cats = ["all", ...Object.keys(S.categories)];
  const label = c => (c === "all" ? t.all : S.categories[c][lang]);
  const count = c => (c === "all" ? S.projects.length : S.projects.filter(p => p.cat === c).length);
  const shown = S.projects.filter(p => cat === "all" || p.cat === cat).sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  const half = Math.ceil(t.skills.length / 2);
  const rows = [[...t.skills.slice(0, half), ...t.interests.slice(0, 2)], [...t.skills.slice(half), ...t.interests.slice(2)]];
  const A = S.achievements.map(a => a[lang]);
  // Public copy of the CV, without the phone number.
  const cv = { href: "/cv/Enad-Alruqi-CV.pdf", download: "Enad-Alruqi-CV.pdf", type: "application/pdf" };
  const down = <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>;
  const [copied, setCopied] = React.useState(false);
  const copyEmail = async () => {
    if (!(await copyText(L.email))) return;
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };
  const [cited, setCited] = React.useState(null);
  const copyCite = async p => {
    if (!(await copyText(p.cite))) return;
    setCited(p.url); setTimeout(() => setCited(c => (c === p.url ? null : c)), 2000);
  };
  const [wall, rememberWall] = useGlide(cat);
  const pickCat = c => { if (c !== cat) { rememberWall(); setCat(c); } };
  const [finding, setFinding] = React.useState(false);
  React.useEffect(() => {
    // e.code, so the shortcut also works on an Arabic keyboard.
    const onKey = e => { if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.code === "KeyK") { e.preventDefault(); setFinding(f => !f); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const findable = [
    ...Object.entries(t.nav).map(([k, v]) => ({ href: "#" + k, title: v, find: k, kind: t.kindSection })),
    ...S.projects.map(p => ({ href: "https://github.com/IDE21/" + p.repo, title: p[lang][0], find: p.ar[0] + " " + p.en[0] + " " + p.repo + " " + p.lang + " " + S.categories[p.cat].ar + " " + S.categories[p.cat].en, kind: t.kindProject, ext: true })),
    ...S.publications.map(p => ({ href: p.url, title: p.title, find: p.venue + " IEEE ورقة بحث الزهايمر", kind: t.kindPaper, ext: true })),
    ...articles.map(a => ({ href: a.url, title: a.title, find: a.title + " " + a.tags.join(" ") + " Medium مقال مقالات", kind: t.kindArticle, ext: true })),
  ];
  const dateOf = d => new Intl.DateTimeFormat(lang === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(d));
  const social = [["X", L.x], ["GitHub", L.github], ["LinkedIn", L.linkedin], ["Medium", L.medium], ["Telegram", L.telegram], ["ORCID", L.orcid]];
  const sun = <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>;
  const moon = <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>;
  const seg = on => "ix relative w-[34px] h-[34px] inline-flex items-center justify-center rounded-[9px] cursor-pointer transition-colors " + (on ? "text-[var(--navy)]" : "text-[var(--muted)] hover:text-[var(--text)]");

  return (
    <div id="top" className="relative w-full min-h-dvh overflow-x-clip bg-[var(--bg)]">
      <ScrollBackdrop />
      <header className="fixed top-0 inset-x-0 z-30 px-3 pt-3">
        <div className={"head mx-auto flex items-center justify-between gap-3 rounded-[16px] border ps-4 pe-2 py-2 " + (scrolled ? "is-floating max-w-[1040px]" : "max-w-[1220px]")}>
          <a href="#top" className="ix inline-flex items-center gap-[10px] rounded-[8px] font-bold text-[16px]"><span className="inline-flex text-[var(--navy)]"><Logo size={22} /></span>{t.name}</a>
          <nav className="hidden lg:flex gap-6 text-[15px] font-medium text-[var(--muted)]">
            {Object.entries(t.nav).map(([k, v]) => <a key={k} href={"#" + k} aria-current={here === k ? "location" : undefined} className="ix spy hover:text-[var(--text)]">{v}</a>)}
          </nav>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setFinding(true)} aria-label={t.search} aria-keyshortcuts="Meta+K Control+K" title={t.search + " (⌘K / Ctrl+K)"}
              className="ix w-[40px] h-[40px] shrink-0 inline-flex items-center justify-center rounded-[12px] border border-[var(--border)] bg-[var(--surf)] cursor-pointer hover:border-[var(--navy)]">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>
            </button>
            <div role="group" aria-label={t.themeLabel} className="relative flex gap-[2px] p-[2px] rounded-[12px] border border-[var(--border)] bg-[var(--surf)]">
              <span aria-hidden="true" className={"thumb " + (dark ? "is-dark" : "")} />
              <button type="button" onClick={() => pickTheme(false)} aria-pressed={!dark} aria-label={t.lightMode} className={seg(!dark)}>{sun}</button>
              <button type="button" onClick={() => pickTheme(true)} aria-pressed={dark} aria-label={t.darkMode} className={seg(dark)}>{moon}</button>
            </div>
            <button type="button" onClick={() => setLang(lang === "ar" ? "en" : "ar")} aria-label={lang === "ar" ? "English" : "العربية"}
              className="ix w-[40px] h-[40px] rounded-[12px] border border-[var(--border)] bg-[var(--surf)] text-[14px] font-bold cursor-pointer hover:border-[var(--navy)]">{t.other}</button>
            <span className="hidden sm:inline-flex"><Button href="#contact">{t.ctaContact}</Button></span>
          </div>
        </div>
      </header>
      <Palette t={t} items={findable} open={finding} onClose={() => setFinding(false)} />

      <main className="relative z-[1]">
        {/* Hero: centred introduction, then the project window over the metal light. */}
        <section className="relative px-5 pt-[118px] lg:pt-[168px] pb-14 lg:pb-20">
          <div aria-hidden="true" className="hero-scene absolute inset-x-0 bottom-0"><MetalShader className="absolute inset-0 w-full h-full" /></div>
          <div aria-hidden="true" className="guides absolute inset-y-0 hidden lg:block" />
          <div className="relative max-w-[1220px] mx-auto flex flex-col gap-12 lg:gap-16">
            <div className="flex flex-col items-center text-center gap-4 lg:gap-5">
              <span className="py-[7px] px-4 rounded-full border border-[var(--border)] bg-[var(--surf)] text-[14px] font-medium" dir="ltr">{t.badge}</span>
              <h1 className="text-[48px] sm:text-[68px] lg:text-[84px] font-bold leading-[1.2] tracking-[-0.03em]">{t.name}</h1>
              <p className="text-[20px] lg:text-[26px] font-semibold text-[var(--line)] text-balance">{t.role}</p>
              <p className="text-[16px] lg:text-[18px] leading-[1.8] text-[var(--muted)] max-w-[680px]">{t.heroText}</p>
              <div className="flex flex-wrap justify-center gap-2 lg:gap-3 pt-2">
                <Button href="#projects">{t.ctaProjects}</Button>
                <Button href="#contact" kind="outline">{t.ctaContact}</Button>
                <Button {...cv} kind="outline">{down}{t.cvRequest}</Button>
              </div>
            </div>
            <Explorer t={t} lang={lang} cats={cats} label={label} count={count} cat={heroCat} setCat={setHeroCat} />
          </div>
        </section>

        {/* Tools */}
        <section className="px-5 py-14 lg:py-20" aria-label={t.toolsTitle}>
          <div className="max-w-[1000px] mx-auto flex flex-col gap-8">
            <p className="text-center text-[16px] text-[var(--muted)]">{t.toolsTitle}</p>
            <ToolStrip rows={rows} />
          </div>
        </section>

        {/* About */}
        <Section id="about">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.6fr] lg:gap-12">
            <h2 data-reveal className="text-[34px] lg:text-[48px] font-bold leading-[1.25] tracking-[-0.02em]">{t.aboutTitle}</h2>
            <p data-reveal className="text-[17px] lg:text-[20px] leading-[1.9]">{t.aboutText}</p>
          </div>
          <dl data-reveal className="grid grid-cols-2 lg:grid-cols-4 gap-px overflow-hidden rounded-[20px] border border-[var(--border)] bg-[var(--border)]">
            {t.stats.map(([n, l]) => (
              <div key={l} className="flex flex-col-reverse justify-end items-center text-center gap-1 px-4 py-7 lg:py-10 bg-[var(--surf)]">
                <dt className="text-[14px] lg:text-[15px] leading-[1.6] text-[var(--muted)]">{l}</dt>
                <dd className="text-[30px] lg:text-[44px] leading-[1.2] font-bold text-[var(--navy)]" dir="ltr"><CountUp value={n} /></dd>
              </div>
            ))}
          </dl>
        </Section>

        {/* Achievements */}
        <Section id="achievements">
          <Heading title={t.achievementsTitle} sub={t.achievementsText} />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Cell className="lg:col-span-2" kind={A[1][0]} title={A[1][1]} text={A[1][2]}>
              <ol className="pipe grid grid-cols-1 gap-3 sm:grid-cols-3">
                {t.pipeline.map((x, i) => <li key={x} className={"flex items-center justify-center min-h-[64px] sm:min-h-[120px] px-4 rounded-[14px] border text-[15px] font-semibold " + (i === 1 ? "bg-[var(--btn)] border-[var(--btn)] text-white" : "bg-[var(--bg)] border-[var(--border)]")}>{x}</li>)}
              </ol>
            </Cell>
            <Cell kind={A[2][0]} title={A[2][1]} text={A[2][2]}>
              <ul className="flex flex-col">
                {S.education.map(e => (
                  <li key={e.org} className="flex flex-col gap-1 py-3 border-t border-[var(--border)]">
                    <span className="text-[15px] font-semibold leading-[1.6]">{e[lang]}</span>
                    <span className="text-[14px] text-[var(--muted)]">{e.org} <span dir="ltr">({e.date})</span></span>
                  </li>
                ))}
              </ul>
            </Cell>
            <Cell className="lg:col-span-2" kind={A[0][0]} title={A[0][1]} text={A[0][2]}>
              <div className="flex flex-col gap-3">
                {S.publications.map(p => (
                  <div key={p.url} className="paper flex flex-col gap-3 p-4 rounded-[14px] border border-[var(--border)] bg-[var(--bg)]">
                    <a href={p.url} {...ext} title={t.readPaper} className="ix flex flex-col gap-1" dir="ltr">
                      <span className="text-[15px] font-semibold leading-[1.6]" style={{ fontFamily: "Inter, sans-serif" }}>{p.title}</span>
                      <span className="text-[14px] text-[var(--muted)]">IEEE, {p.venue}</span>
                    </a>
                    <button type="button" onClick={() => copyCite(p)} aria-live="polite" className="ix btn self-start inline-flex items-center gap-2 min-h-[40px] px-4 rounded-[10px] border border-[var(--border)] bg-[var(--surf)] text-[14px] font-semibold text-[var(--navy)] cursor-pointer hover:border-[var(--navy)]">{cited === p.url ? <>{t.copied}<Tick /></> : t.copyCite}</button>
                  </div>
                ))}
                <a href={L.orcid} {...ext} className="ix ulink self-start text-[15px] font-semibold text-[var(--navy)]">{t.orcidLabel}</a>
              </div>
            </Cell>
            <div className="grid grid-cols-1 gap-4">
              <Cell kind={A[3][0]} title={A[3][1]} text={A[3][2]} />
              <div data-reveal className="cell relative flex flex-col gap-4 p-6 lg:p-8 rounded-[20px] border border-[var(--border)] bg-[var(--surf)]">
                <h3 className="text-[20px] lg:text-[22px] font-bold">{t.certsTitle}</h3>
                <ul className="flex flex-wrap gap-2">{S.certifications.map(c => <li key={c} dir="ltr" className="tag">{c}</li>)}</ul>
              </div>
            </div>
          </div>
        </Section>

        {/* Experience: a deck of cards */}
        <Section id="experience">
          <Heading title={t.experienceTitle} sub={t.experienceText} />
          <div data-reveal><ExperienceDeck t={t} lang={lang} items={S.experience} /></div>
        </Section>

        {/* Projects: a wall of cards */}
        <Section id="projects">
          <Heading title={t.projectsTitle} sub={t.projectsText} />
          <Showcase t={t} lang={lang} />
          <h3 className="pt-4 lg:pt-6 text-[22px] lg:text-[26px] font-bold">{t.allProjects}</h3>
          <div className="flex gap-2 overflow-x-auto no-bar -mx-5 px-5 lg:mx-0 lg:px-0 lg:flex-wrap">
            {cats.map(c => <FilterButton key={c} on={c === cat} onClick={() => pickCat(c)} count={count(c)}>{label(c)}</FilterButton>)}
          </div>
          <div ref={wall} className="wall">
            {shown.map(p => (
              <article key={p.repo} data-card={p.repo} className="lift flex flex-col gap-3 p-5 lg:p-6 rounded-[18px] border border-[var(--border)] bg-[var(--surf)]">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-[var(--muted)]">
                  <span className="flex flex-wrap gap-2">{p.featured && <span className="tag tag-strong">{t.featured}</span>}<span className="tag">{S.categories[p.cat][lang]}</span></span>
                  <span dir="ltr">{p.lang}</span>
                </div>
                <h3 className="text-[18px] font-bold leading-[1.5]">{p[lang][0]}</h3>
                <p className="text-[15px] leading-[1.8] text-[var(--muted)]">{p[lang][1]}</p>
                <div className="flex gap-5 text-[15px] font-semibold text-[var(--navy)]">
                  <a href={"https://github.com/IDE21/" + p.repo} {...ext} aria-label={t.code + ": " + p[lang][0]} className="ix ulink">{t.code}</a>
                  {p.demo && <a href={p.demo} {...ext} aria-label={(p.demoLabel ? p.demoLabel[lang] : t.demo) + ": " + p[lang][0]} className="ix ulink">{p.demoLabel ? p.demoLabel[lang] : t.demo}</a>}
                </div>
              </article>
            ))}
          </div>
        </Section>

        {articles.length > 0 && (
          <Section id="articles">
            <Heading title={t.articlesTitle} sub={t.articlesText} />
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
              {articles.map(a => (
                <a key={a.url} href={a.url} {...ext} data-reveal className="ix lift group flex flex-col gap-4 p-6 lg:p-8 rounded-[18px] border border-[var(--border)] bg-[var(--surf)]">
                  <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-[var(--muted)]">
                    <time dateTime={a.date}>{dateOf(a.date)}</time>
                    <span aria-hidden="true" className="w-[4px] h-[4px] rounded-full bg-[var(--border)]" />
                    <span>{t.minRead(a.minutes)}</span>
                  </span>
                  <span lang={a.lang} dir={a.lang === "ar" ? "rtl" : "ltr"} className="flex flex-col gap-3 text-start" style={a.lang === "en" ? { fontFamily: "Inter, sans-serif" } : undefined}>
                    <span className="text-[20px] lg:text-[24px] font-bold leading-[1.4] text-balance">{a.title}</span>
                    <span className="text-[15px] leading-[1.8] text-[var(--muted)]">{a.excerpt}</span>
                  </span>
                  <span className="mt-auto inline-flex items-center gap-2 text-[15px] font-semibold text-[var(--navy)]">
                    <span className="ulink">{t.readArticle}</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:-scale-x-100 transition-transform group-hover:translate-x-[3px] rtl:group-hover:-translate-x-[3px]"><path d="M7 17 17 7M8 7h9v9"/></svg>
                  </span>
                </a>
              ))}
            </div>
            <a href={L.medium} {...ext} className="ix ulink self-start text-[15px] font-semibold text-[var(--navy)]">{t.allArticles}</a>
          </Section>
        )}

        {/* Contact */}
        <section id="contact" className="px-3 lg:px-5 pt-8 pb-5">
          <div className="contact relative overflow-hidden max-w-[1400px] mx-auto px-5 py-16 lg:py-28 rounded-[24px] lg:rounded-[32px] text-white">
            <div className="relative flex flex-col items-center text-center gap-5">
              <h2 className="text-[46px] lg:text-[80px] font-bold leading-[1.25] tracking-[-0.03em]">{t.contactTitle}</h2>
              <p className="text-[17px] lg:text-[19px] leading-[1.8] text-[#C9D6E8] max-w-[520px]">{t.contactText}</p>
              <a href={"mailto:" + L.email} aria-label={t.emailLabel} className="ix ulink text-[20px] sm:text-[26px] font-bold" dir="ltr">{L.email}</a>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Button {...cv} kind="light">{down}{t.cvRequest}</Button>
                <button type="button" onClick={copyEmail} aria-live="polite" className="ix btn inline-flex items-center gap-2 min-h-[44px] px-5 rounded-[12px] border border-white/30 text-[15px] font-semibold cursor-pointer hover:bg-white/10 hover:border-white">{copied ? <>{t.copied}<Tick /></> : t.copyEmail}</button>
              </div>
              <p className="text-[14px] text-[#C9D6E8]">{t.cvNote}</p>
              <ul className="flex flex-wrap justify-center gap-x-7 gap-y-3 pt-6 text-[16px] font-semibold" dir="ltr">
                {social.map(([name, href]) => <li key={name}><a href={href} {...ext} className="ix ulink">{name}</a></li>)}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-[1] px-5 pt-8 pb-8">
        <div className="max-w-[1220px] mx-auto flex flex-col gap-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <span className="inline-flex text-[var(--navy)]"><Logo size={34} /></span>
              <div className="flex flex-col gap-1"><span className="text-[18px] font-bold">{t.name}</span><span className="text-[14px] leading-[1.7] text-[var(--muted)]">{t.footerTag}</span></div>
            </div>
            <nav className="flex flex-wrap gap-x-6 gap-y-2 text-[15px] text-[var(--muted)]">{Object.entries(t.nav).map(([k, v]) => <a key={k} href={"#" + k} className="ix hover:text-[var(--text)]">{v}</a>)}</nav>
          </div>
          <div className="flex flex-wrap justify-between gap-3 pt-5 border-t border-[var(--border)] text-[14px] text-[var(--muted)]"><p>{t.footer}</p><a href="#top" className="ix ulink">{t.backTop}</a></div>
        </div>
      </footer>
    </div>
  );
}
