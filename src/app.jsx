import Progress,{Releases} from "./Progress.jsx";
import {Brief,Current,Share,switchLang} from "./V8.jsx";
import {Bridge,Motion} from "./Motion.jsx";
import Story from "./Story.jsx";
import {Journey,Lab,Flow,Mateen,Finale} from "./Explore.jsx";
import {Gallery,Ask} from "./Scenes.jsx";
import React from "react";
import { CountUp, Palette, Tick, copyText, useLiveLine, ScrollWords } from "./extras.jsx";
import { TOOLS, ToolLogo } from "./logos.jsx";
import { KnnPlay } from "./play.jsx";
import { Bayan } from "./bayan.jsx";
import { TikTok, TikTokMark } from "./tiktok.jsx";

const S = window.SITE;
const articles = S.articles || [], videos = S.videos || [];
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

// Section heading: title, with its supporting line right under it.
function Heading({ title, sub }) {
  return (
    <div data-reveal className="flex flex-col gap-3">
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

// "See all" link drawn as a clear outlined button with an arrow.
function MoreButton({ href, children, ...rest }) {
  return (
    <a href={href} {...rest} className="ix btn self-start inline-flex items-center gap-2 min-h-[44px] px-5 rounded-[12px] border border-[var(--navy)] text-[15px] font-semibold text-[var(--navy)] hover:bg-[var(--soft)]">
      {children}
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:-scale-x-100"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
    </a>
  );
}

// Experience as a vertical timeline, newest first. Each role shows its title, place and dates; the tasks open on demand.
function Timeline({ t, lang, items }) {
  const orgOf = y => (lang === "ar" && y.orgAr) || y.org;
  const line = useLiveLine();
  return (
    <ol ref={line} className="timeline flex flex-col">
      <li aria-hidden="true" className="tl-rail"><span className="tl-fill" /></li>
      {items.map((x, i) => {
        const [title, tasks] = x[lang];
        return (
          <li key={i} data-reveal className="tl-item relative grid grid-cols-1 lg:grid-cols-[190px_1fr] lg:gap-x-10 pb-8 last:pb-0">
            <span className="lg:pt-[5px] ps-8 lg:ps-0 text-[14px] font-semibold text-[var(--line)]">{(lang === "ar" && x.dateAr) || <span dir="ltr">{x.date}</span>}</span>
            <div className="tl-body relative ps-8 lg:ps-10">
            <span aria-hidden="true" className={"tl-dot " + (i === 0 ? "is-now" : "")} />
            <div className="flex flex-col gap-1">
              <h3 className="text-[20px] lg:text-[22px] font-bold leading-[1.4]">{title}</h3>
              <p className="text-[15px] text-[var(--muted)]"><span dir="auto">{orgOf(x)}</span>{x.type && <> · {x.type[lang]}</>}</p>
            </div>
            {x.tools && (
              <ul className="flex flex-wrap gap-2 mt-3" aria-label={t.toolsLabel}>
                {x.tools.map(n => <li key={n} className="inline-flex items-center gap-2 h-[32px] px-3 rounded-[8px] border border-[var(--border)] bg-[var(--surf)] text-[13px] font-semibold" dir="ltr"><ToolLogo name={n} size={16} />{n}</li>)}
              </ul>
            )}
            <details className="tl-more mt-3">
              <summary className="ix inline-flex items-center gap-2 min-h-[36px] text-[15px] font-semibold text-[var(--navy)] cursor-pointer">{t.expDetails}<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="chev"><path d="M6 9l6 6 6-6"/></svg></summary>
              <ul className="mt-2 flex flex-col gap-2 text-[15px] lg:text-[16px] leading-[1.8] max-w-[820px]">
                {tasks.map(s => <li key={s} className="task">{s}</li>)}
              </ul>
            </details>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

// Accuracy of each model in the published paper, as horizontal bars from 0 to 100%.
// A small bar chart of a card's headline result. Values are either percentages (unit "%") or scores from 0 to 1.
function AccuracyBars({ rows, unit, caption, label }) {
  const pct = unit === "%";
  return (
    <figure className="w-full h-full flex flex-col justify-center gap-3 px-6 lg:px-8 bg-[var(--soft)]" aria-label={label} dir="ltr">
      {rows.map(([name, v], i) => (
        <div key={name} className="grid grid-cols-[96px_1fr_52px] items-center gap-3 text-[13px]" style={{ fontFamily: "Inter, sans-serif" }}>
          <span className="font-semibold truncate">{name}</span>
          <span className="h-[10px] rounded-full bg-[var(--border)] overflow-hidden"><span className="block h-full rounded-full" style={{ width: (pct ? v : v * 100) + "%", background: i === 0 ? "var(--warm)" : "var(--line)", opacity: i === 0 ? 1 : 0.55 }} /></span>
          <span className={"text-end tabular-nums " + (i === 0 ? "font-bold" : "text-[var(--muted)]")}>{pct ? v + "%" : v.toFixed(3)}</span>
        </div>
      ))}
      <figcaption className="flex flex-col gap-1 text-[12px] text-[var(--muted)]" style={{ fontFamily: "Inter, sans-serif" }}>{caption.map(c => <span key={c}>{c}</span>)}</figcaption>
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
                : <AccuracyBars {...p.chart} label={x.alt} />}
            </div>
            <div className="flex flex-col gap-4 p-6 grow">
              <h3 className="text-[20px] font-bold leading-[1.45] text-balance">{x.title}</h3>
              <p className="text-[15px] leading-[1.8] text-[var(--muted)]">{x.text}</p>
              <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-[15px] font-semibold text-[var(--navy)]">
                {p.links.map(([k, href], i) => i === 0
                  ? <Button key={k} href={href || "https://github.com/IDE21/" + p.repo} {...ext} aria-label={name[k] + ": " + x.title}>{name[k]}</Button>
                  : <a key={k} href={href || "https://github.com/IDE21/" + p.repo} {...ext} aria-label={name[k] + ": " + x.title} className="ix ulink">{name[k]}</a>)}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

// Every other project as one line: name, field and its result. A click opens the details.
function ProjectList({ t, lang }) {
  const FIRST = 5, top = S.showcase.map(p => p.repo), list = S.projects.filter(p => !top.includes(p.repo));
  const [all, setAll] = React.useState(false);
  React.useLayoutEffect(()=>{
    function reveal(){
      if(!location.hash.startsWith('#repo-'))return;
      const item=document.getElementById(location.hash.slice(1));
      if(item?.matches('details.proj')){setAll(true);item.open=true;requestAnimationFrame(()=>item.scrollIntoView({block:'center',behavior:'instant'}))}
    }
    reveal();window.addEventListener('hashchange',reveal);return ()=>window.removeEventListener('hashchange',reveal)
  },[lang]);
  const box = React.useRef(null);
  const showAll = () => { setAll(true); requestAnimationFrame(() => box.current.querySelectorAll("summary")[FIRST]?.focus({ preventScroll: true })); };
  return (
    <div data-reveal className="flex flex-col gap-6">
      <ul ref={box} className="flex flex-col border-t border-[var(--border)]">
        {list.map((p, i) => (
          <li key={p.repo} hidden={!all && i >= FIRST} className="border-b border-[var(--border)]">
            <details id={"repo-"+p.repo} className="proj">
              <summary className="ix">
                <span className="proj-name">{p[lang][0]}<span aria-hidden="true" className="hidden snippet10">{p[lang][1]}</span><span className="block text-[14px] font-medium text-[var(--muted)]">{S.categories[p.cat][lang]}</span></span>
                <span className="proj-result"><b dir="ltr">{p.result.value}</b><span>{p.result[lang]}</span></span>
                <svg className="proj-sign" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14"/><path className="v" d="M12 5v14"/></svg>
              </summary>
              <div className="flex flex-col items-start gap-3 pb-7">
                <p className="text-[15px] lg:text-[16px] leading-[1.9] text-[var(--muted)] max-w-[680px]">{p[lang][1]}</p>
                <a href={"https://github.com/IDE21/" + p.repo} {...ext} aria-label={t.seeProject + ": " + p[lang][0]} className="ix ulink text-[15px] font-semibold text-[var(--navy)]">{t.seeProject}</a>{p.updated&&<small dir="ltr">GitHub · ★ {p.stars} · {p.updated.slice(0,10)} {p.archived&&(lang==="ar"?" · مؤرشف":" · Archived")}</small>}<Share p={p} ar={lang==="ar"}/>
              </div>
            </details>
          </li>
        ))}
      </ul>
      {!all && list.length > FIRST && <button type="button" onClick={showAll} className="ix btn self-start inline-flex items-center min-h-[44px] px-5 rounded-[12px] border border-[var(--navy)] text-[15px] font-semibold text-[var(--navy)] cursor-pointer hover:bg-[var(--soft)]">{t.showAll(list.length - FIRST)}</button>}
    </div>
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
  const [dark, setDark] = React.useState(() => typeof document !== "undefined" && document.documentElement.classList.contains("dark"));
  const [here, setHere] = React.useState("");
  const [scrolled, setScrolled] = React.useState(false);
  React.useEffect(() => { document.documentElement.classList.toggle("dark", dark);document.querySelector('meta[name="theme-color"]')?.setAttribute("content",dark?"#031327":"#f6f9ff"); }, [dark]);
  React.useEffect(() => {
    // Follow the device setting until the visitor picks a mode.
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = e => { let saved = null; try { saved = localStorage.getItem("theme"); } catch {} if (!saved) setDark(e.matches); };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  const toggleMotion = () => {
    const lite = document.documentElement.classList.toggle("lite");
    try { localStorage.lite = lite ? "1" : "0"; } catch { /* Use the in-memory setting. */ }
    window.dispatchEvent(new Event("motionchange"));
  };
  const pickTheme = (next,e) => {
    if(e&&next!==dark&&document.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&!document.documentElement.classList.contains('lite')){
      const r=e.currentTarget.getBoundingClientRect();
      const transition=document.startViewTransition(()=>pickTheme(next));
      transition.ready.then(()=>document.documentElement.animate({clipPath:['circle(0px at '+r.x+'px '+r.y+'px)','circle(150vmax at '+r.x+'px '+r.y+'px)']},{duration:390,easing:'ease-out',pseudoElement:'::view-transition-new(root)'})).catch(()=>{});
      return
    }
    if(next!==dark)window.dispatchEvent(new CustomEvent("enad-cue",{detail:"switch"}));
    document.documentElement.classList.toggle("dark", next);
    setDark(next);
    try { localStorage.setItem("theme", next ? "dark" : "light"); } catch {}
  };
  const t = S.t[lang];

  // The header becomes a compact floating bar once the page moves.
  React.useEffect(() => {
    const phone = matchMedia("(pointer:coarse), (max-width:930px)");
    let frame=0;
    const update = () => {
      frame=0;
      if(phone.matches&&innerWidth<=640){setScrolled(false);return}
      setScrolled(prev=>window.scrollY > (prev ? 14 : 62));
      if(phone.matches)return;
      // The section being read is the last one whose top has passed 40% of the screen.
      let now = "";
      document.querySelectorAll("main section[id]").forEach(el => { if (el.getBoundingClientRect().top < window.innerHeight * 0.4) now = el.id; });
      setHere(now);
    };
    const onScroll=()=>{if(!frame)frame=requestAnimationFrame(update)};
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize",onScroll);
    return () => {cancelAnimationFrame(frame);window.removeEventListener("resize",onScroll);window.removeEventListener("scroll", onScroll)};
  }, []);

  // Watch every [data-reveal] block; state is kept in data-state so React re-renders don't reset it.
  const seen = React.useRef(null);
  React.useEffect(() => {
    if (!("IntersectionObserver" in window) || matchMedia("(pointer:coarse), (max-width:930px)").matches) return;
    document.documentElement.classList.add("reveal-on");
    if (!seen.current) {
      seen.current = { set: new WeakSet(), io: new IntersectionObserver(entries => {
        entries.forEach(e => {
          e.target.dataset.state = e.isIntersecting ? "in" : (e.boundingClientRect.top < 0 ? "above" : "below");
        });
      }, { threshold: 0.01, rootMargin: "0px 0px -2% 0px" }) };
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
    if (location.pathname !== path || location.search !== (q.toString() ? "?" + q : "")) location.protocol!=="file:" && history.replaceState(null, "", path + rest);
    document.title = t.pageTitle;
  }, [lang]);

  const L = S.links;
  const fields = t.skills.filter(x => !TOOLS.includes(x));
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
  const [finding, setFinding] = React.useState(false);
  React.useEffect(() => {
    // e.code, so the shortcut also works on an Arabic keyboard.
    const onKey = e => { if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.code === "KeyK") { e.preventDefault(); setFinding(f => !f); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const progressTitle = lang === "ar" ? "مشاريع قيد الإنجاز" : "Projects in progress";
  const findable = [
    {href:"#in-progress",title:progressTitle,find:"مشاريع قيد الإنجاز projects in progress",kind:t.kindSection},
    ...["lab","journey"].map((key,i)=>({href:"#"+key,title:(lang==="ar"?["المختبر","رحلتي"]:["Lab","Journey"])[i],find:key,kind:t.kindSection})),
    ...Object.entries(t.nav).map(([k, v]) => ({ href: "#" + k, title: v, find: k, kind: t.kindSection })),
    ...S.projects.map(p => ({ href: "https://github.com/IDE21/" + p.repo, title: p[lang][0], find: p.ar[0] + " " + p.en[0] + " " + p.repo + " " + p.lang + " " + S.categories[p.cat].ar + " " + S.categories[p.cat].en, kind: t.kindProject, ext: true })),
    ...S.publications.map(p => ({ href: p.url, title: p.title, find: p.venue + " IEEE ورقة بحث الزهايمر", kind: t.kindPaper, ext: true })),
    ...articles.map(a => ({ href: a.url, title: a.title, find: a.title + " " + a.tags.join(" ") + " Medium مقال مقالات", kind: t.kindArticle, ext: true })),
    ...videos.map(v => ({ href: L.tiktok + "/video/" + v.id, title: v.title, find: v.title + " TikTok video تيك توك مقطع فيديو", kind: t.tiktok.kind, ext: true })),
  ];
  const dateOf = (d, l = lang) => new Intl.DateTimeFormat(l === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(d));
  // Articles keep their own language and direction, whatever the page language is.
  const linkTo = a => ({ href: a.url, ...ext, lang: a.lang, dir: a.lang === "ar" ? "rtl" : "ltr", style: a.lang === "en" ? { fontFamily: "Inter, sans-serif" } : undefined });
  const metaOf = a => <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-[var(--muted)]"><time dateTime={a.date}>{dateOf(a.date, a.lang)}</time><span>{S.t[a.lang].minRead(a.minutes)}</span></span>;
  const social = [["X", L.x], ["GitHub", L.github], ["LinkedIn", L.linkedin], ["Medium", L.medium], ["Telegram", L.telegram], ["TikTok", L.tiktok], ["ORCID", L.orcid]];
  const sun = <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>;
  const moon = <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>;
  const seg = on => "ix hs relative inline-flex items-center justify-center cursor-pointer " + (on ? "text-[var(--navy)]" : "text-[var(--muted)] hover:text-[var(--text)]");

  return (
    <div id="top" className="relative w-full min-h-dvh overflow-x-clip bg-[var(--bg)]">
      {/* For keyboard and screen reader users: jump past the header straight to the content. */}
      <a href="#main" className="skip">{t.skip}</a>
      <button className="lite-toggle" onClick={toggleMotion}>{lang==="ar"?"الأداء":"Motion"} <span/></button><header className="fixed top-0 inset-x-0 z-30 px-3 pt-3">
        <div className={"head mx-auto flex items-center justify-between gap-3 rounded-[16px] border ps-4 pe-2 py-2 " + (scrolled ? "is-floating" : "max-w-[1220px]")}>
          <a href="#top" className="ix brand inline-flex items-center gap-[10px] rounded-[8px] font-bold text-[16px] whitespace-nowrap"><span className="brand-mark inline-flex text-[var(--navy)]"><Logo size={22} /></span><span className="fold brand-name" aria-hidden={scrolled || undefined}>{t.name}</span></a>
          <nav className="hidden lg:flex gap-3 xl:gap-6 text-[14px] xl:text-[15px] font-medium text-[var(--muted)]">
            {Object.entries(t.nav).map(([k, v]) => <a key={k} href={"#" + k} aria-current={here === k ? "location" : undefined} className="ix spy hover:text-[var(--text)]">{v}</a>)}
          </nav>
          <div className="tools flex items-center">
            <button type="button" onClick={() => setFinding(true)} aria-label={t.search} aria-keyshortcuts="Meta+K Control+K" title={t.search + " (⌘K / Ctrl+K)"}
              className="ix hb shrink-0 inline-flex items-center justify-center border border-[var(--border)] bg-[var(--surf)] cursor-pointer hover:border-[var(--navy)]">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>
            </button>
            <div role="group" aria-label={t.themeLabel} className="relative shrink-0 flex gap-[2px] p-[2px] rounded-[12px] border border-[var(--border)] bg-[var(--surf)]">
              <span aria-hidden="true" className={"thumb " + (dark ? "is-dark" : "")} />
              <button type="button" data-theme="light" title={t.lightMode} onClick={e => pickTheme(false,e)} aria-pressed={!dark} aria-label={t.lightMode} className={seg(!dark)}>{sun}</button>
              <button type="button" data-theme="dark" title={t.darkMode} onClick={e => pickTheme(true,e)} aria-pressed={dark} aria-label={t.darkMode} className={seg(dark)}>{moon}</button>
            </div>
            <button type="button" onClick={() => switchLang(setLang,lang === "ar" ? "en" : "ar")} aria-label={lang === "ar" ? "English" : "العربية"}
              className="ix hb shrink-0 border border-[var(--border)] bg-[var(--surf)] text-[14px] font-bold cursor-pointer hover:border-[var(--navy)]">{t.other}</button>
            <span className="fold cta hidden sm:inline-flex"><Button href="#contact" tabIndex={scrolled ? -1 : undefined} aria-hidden={scrolled || undefined}>{t.ctaContact}</Button></span>
          </div>
        </div>
      </header>
      <Palette t={t} items={findable} open={finding} onClose={() => setFinding(false)} />

      <main id="main" tabIndex={-1} className="relative z-[1] outline-none">
        {/* Hero: his line beside a model the visitor can teach, then the top three projects over the metal light. */}
        <Motion lang={lang}/><Story t={t} lang={lang} />
        <section id="intro" className="relative px-5 pt-[104px] lg:pt-[136px] pb-14 lg:pb-20">
          <div aria-hidden="true" className="guides absolute inset-y-0 hidden lg:block" />
          <div className="relative max-w-[1220px] mx-auto flex flex-col gap-12 lg:gap-16">
            {/* On phones the demo comes right after the statement, so the first screen has something to touch. */}
            <div className="hero-top grid grid-cols-1 gap-x-14 gap-y-7">
              <h1 className="hero-say flex flex-col gap-4 lg:gap-5">
                <span className="text-[17px] lg:text-[20px] font-semibold leading-[1.6]">{t.name}<span className="block font-medium text-[var(--muted)]">{t.role}</span></span>
                <span className="text-[clamp(30px,9.2vw,52px)] lg:text-[60px] font-bold leading-[1.3] tracking-[-0.02em]">{lang==="ar"?"جرّب كيف يصنّف النموذج النقاط":"Explore how a model classifies points"}</span>
              </h1>
              <div className="hero-play min-w-0"><KnnPlay t={t} /></div>
              <div className="hero-more flex flex-col gap-5">
                <p className="text-[16px] lg:text-[17px] leading-[1.9] text-[var(--muted)] max-w-[560px]">{t.heroText}</p>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <Brief lang={lang}/><Button href="#top-projects">{t.ctaProjects}</Button>
                  <a {...cv} className="ix ulink inline-flex items-center gap-2 text-[15px] font-semibold text-[var(--navy)]">{down}{t.cvRequest}</a>
                  <a href={videos.length ? "#tiktok" : L.tiktok} className="ix ulink inline-flex items-center gap-2 text-[15px] font-semibold text-[var(--navy)]"><TikTokMark size={16} />{t.tiktok.short}</a>
                </div>
              </div>
            </div>
            {/* The three strongest projects come first, right under the introduction. */}

          </div>
        </section>

        {/* About */}
        <Bridge kind={0}/><Lab ar={lang==="ar"}/><Section id="about">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.6fr] lg:gap-12">
            <h2 data-reveal className="text-[34px] lg:text-[48px] font-bold leading-[1.25] tracking-[-0.02em]">{t.aboutTitle}</h2>
            <div className="flex flex-col gap-6">
              <ScrollWords key={lang} text={t.aboutText} className="text-[21px] lg:text-[28px] font-medium leading-[1.8] lg:leading-[1.75]" />
              <div data-reveal className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {[[t.skillsTitle, fields], [t.interestsTitle, t.interests]].map(([h, list]) => (
                  <div key={h} className="flex flex-col gap-3">
                    <h3 className="text-[15px] font-semibold text-[var(--muted)]">{h}</h3>
                    <ul className="flex flex-wrap gap-2">{list.map(x => <li key={x} className="tag">{x}</li>)}</ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <dl data-reveal className="grid grid-cols-3 gap-px overflow-hidden rounded-[20px] border border-[var(--border)] bg-[var(--border)]">
            {t.stats.map(([n, l]) => (
              <div key={l} className="flex flex-col-reverse justify-end items-center text-center gap-1 px-2 lg:px-4 py-7 lg:py-10 bg-[var(--surf)]">
                <dt className="text-[14px] lg:text-[15px] leading-[1.6] text-[var(--muted)]">{l}</dt>
                <dd className="text-[30px] lg:text-[44px] leading-[1.2] font-bold text-[var(--navy)]" dir="ltr"><CountUp value={n === "repositories" ? String(new Set([...S.projects, ...S.showcase].map(p => p.repo.toLowerCase())).size) : n} /></dd>
              </div>
            ))}
          </dl>
        </Section>

        {/* Experience: a timeline, with the tools I use as logos */}
        <Bridge kind={1}/><Journey ar={lang==="ar"}/><Section id="experience">
          <Heading title={t.experienceTitle} sub={t.experienceText} />
          <div data-reveal className="flex flex-col gap-4">
            <h3 className="text-[15px] font-semibold text-[var(--muted)]">{t.toolsLabel}</h3>
            <ul className="grid grid-cols-4 gap-2 lg:grid-cols-8 lg:gap-3">
              {TOOLS.map(n => (
                <li key={n} className="flex flex-col items-center justify-center gap-2 py-4 px-1 rounded-[14px] border border-[var(--border)] bg-[var(--surf)] text-center">
                  <ToolLogo name={n} size={30} />
                  <span className="text-[12px] lg:text-[13px] font-semibold leading-[1.3]" dir="ltr">{n}</span>
                </li>
              ))}
            </ul>
          </div>
          <Timeline t={t} lang={lang} items={S.experience} />
        </Section>
<Bridge kind={2}/><div className="portfolio-wrap">            <div id="top-projects" className="flex flex-col gap-5 scroll-mt-[90px]">
              <Progress lang={lang} title={progressTitle}/>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <h2 className="text-[24px] lg:text-[30px] font-bold">{t.topProjects}</h2>
                <MoreButton href="#projects">{t.allProjectsBtn}</MoreButton>
              </div>
              <Current lang={lang}/><Gallery t={t} lang={lang} /><Flow ar={lang==="ar"}/><Mateen ar={lang==="ar"}/>
            </div></div>

        {/* TikTok videos */}
        <Bridge kind={3}/><TikTok t={t} href={L.tiktok} videos={videos} />

        {/* Achievements: research and results only */}
        <Bridge kind={4}/><Section id="achievements">
          <Heading title={t.achievementsTitle} sub={t.achievementsText} />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Cell className="lg:col-span-2" kind={A[0][0]} title={A[0][1]} text={A[0][2]}>
              <div className="flex flex-col gap-3">
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                  {S.publications.map(p => {const doi=p.cite.match(/doi: (10\.\S+)\.$/)?.[1];return (
                    <div key={p.url} className="paper flex flex-col gap-3 p-4 rounded-[14px] border border-[var(--border)] bg-[var(--bg)]">
                      <a href={p.url} {...ext} title={t.readPaper} className="ix flex flex-col gap-1" dir="ltr">
                        <span className="text-[15px] font-semibold leading-[1.6]" style={{ fontFamily: "Inter, sans-serif" }}>{p.title}</span>
                        <span className="text-[14px] text-[var(--muted)]">IEEE, {p.venue}</span>
                      </a>
                      {doi&&<a className="ulink text-sm break-all" dir="ltr" href={'https://doi.org/'+doi} {...ext}>DOI {doi} ↗</a>}
                      <button type="button" onClick={() => copyCite(p)} aria-live="polite" className="ix btn mt-auto self-start inline-flex items-center gap-2 min-h-[40px] px-4 rounded-[10px] border border-[var(--border)] bg-[var(--surf)] text-[14px] font-semibold text-[var(--navy)] cursor-pointer hover:border-[var(--navy)]">{cited === p.url ? <>{t.copied}<Tick /></> : t.copyCite}</button>
                    </div>
                  )})}
                </div>
                <a href={L.orcid} {...ext} className="ix ulink self-start text-[15px] font-semibold text-[var(--navy)]">{t.orcidLabel}</a>
              </div>
            </Cell>
            <Cell kind={A[2][0]} title={A[2][1]} text={A[2][2]} />
          </div>
        </Section>

        {/* The result: one full-width band, the only one of its kind on the page */}

        {/* Education and certificates, side by side as plain lines */}
        <Section id="education">
          <Heading title={t.educationTitle} />
          <div data-reveal className="grid grid-cols-1 gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
            <div className="flex flex-col gap-3">
              <h3 className="text-[15px] font-semibold text-[var(--muted)]">{t.degreesTitle}</h3>
              <ol className="border-t border-[var(--border)]">
                {S.education.map(e => (
                  <li key={e.org} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-5 border-b border-[var(--border)]">
                    <span className="text-[18px] lg:text-[20px] font-bold leading-[1.5]">{e[lang]}<span className="block text-[15px] font-medium text-[var(--muted)]">{e.org}</span></span>
                    <span className="text-[15px] font-semibold text-[var(--line)]" dir="ltr">{e.date}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="flex flex-col gap-3">
              <h3 className="text-[15px] font-semibold text-[var(--muted)]">{t.certsTitle}</h3>
              <ul className="border-t border-[var(--border)]">
                {S.certifications.map(c => <li key={c} className="py-4 border-b border-[var(--border)] text-[15px] lg:text-[16px] font-semibold leading-[1.5]" style={{ fontFamily: "Inter, sans-serif" }}><span dir="ltr">{c}</span></li>)}
              </ul>
            </div>
          </div>
        </Section>

        {/* Bayan: the flagship project as a game against the model */}
        <Bayan t={t} lang={lang} link={S.showcase[0].links[1][1]} code="https://github.com/IDE21/Bayan-Project" />

        {/* The other projects */}
        <Section id="projects">
          <Heading title={t.projectsTitle} sub={t.projectsText} />
          <Releases lang={lang}/><div className="stats11"><a href={L.github} {...ext}>GitHub ↗</a><span><b>{S.projects.length}</b> {lang==='ar'?'مشروعًا':'projects'}</span>{S.github?.length>0&&<><span>★ {S.github.reduce((n,r)=>n+r.stars,0)}</span><span>{lang==='ar'?'آخر تحديث للمستودعات':'Latest push'} <bdi>{S.github.map(r=>r.updated).sort().at(-1).slice(0,10)}</bdi></span></>}</div><ProjectList t={t} lang={lang} />
        </Section>

        {/* Articles: the newest one large, the rest as lines */}
        {articles.length > 0 && (
          <Section id="articles" className="pt-0 lg:pt-0">
            <Heading title={t.articlesTitle} sub={t.articlesText} />
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-12">
              <a {...linkTo(articles[0])} data-reveal className="ix lead group flex flex-col gap-5 p-7 lg:p-10 rounded-[24px] text-start">
                {metaOf(articles[0])}
                <span className="text-[28px] lg:text-[40px] font-bold leading-[1.25] tracking-[-0.02em] text-balance">{articles[0].title}</span>
                <span className="text-[16px] leading-[1.8] text-[var(--muted)]">{articles[0].excerpt}</span>
                <span className="mt-auto pt-2 text-[15px] font-semibold text-[var(--navy)]"><span className="ulink">{S.t[articles[0].lang].readArticle}</span></span>
              </a>
              <ul data-reveal className="flex flex-col border-t border-[var(--border)]">
                {articles.slice(1, 5).map(a => (
                  <li key={a.url} className="border-b border-[var(--border)]">
                    <a {...linkTo(a)} className="ix group flex flex-col gap-2 py-6 text-start">{metaOf(a)}<span className="text-[18px] lg:text-[20px] font-bold leading-[1.45] text-balance group-hover:text-[var(--line)] transition-colors">{a.title}</span></a>
                  </li>
                ))}
              </ul>
            </div>
            <a className="ulink font-bold" href={lang==='ar'?'/reading/':'/en/reading/'}>{lang==='ar'?'مكتبة المقالات':'Article library'} ↗</a>
            <MoreButton href={L.medium} {...ext}>{t.allArticlesBtn}</MoreButton>
          </Section>
        )}

        {/* Contact */}
        <Bridge kind={5}/><Finale ar={lang==="ar"}/><section id="contact" className="px-3 lg:px-5 pt-8 pb-5">
          <div data-reveal className="contact relative overflow-hidden max-w-[1400px] mx-auto px-5 py-16 lg:py-28 rounded-[24px] lg:rounded-[32px] text-white">
            <div className="relative flex flex-col items-center text-center gap-5">
              <h2 className="text-[46px] lg:text-[80px] font-bold leading-[1.25] tracking-[-0.03em]">{t.contactTitle}</h2>
              <p className="text-[17px] lg:text-[19px] leading-[1.8] text-[#C9D6E8] max-w-[520px]">{t.contactText}</p>
              <a href={"mailto:" + L.email} aria-label={t.emailLabel} className="ix ulink text-[20px] sm:text-[26px] font-bold" dir="ltr">{L.email}</a>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <a className="ix ulink self-center" href={lang==='ar'?'/resume/':'/en/resume/'}>{lang==='ar'?'السيرة التفاعلية':'Interactive CV'} ↗</a>
                <a className="ix ulink self-center" download href="/enad.vcf">{lang==='ar'?'حفظ جهة الاتصال':'Save contact'}</a>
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
          <div className="flex flex-wrap justify-between gap-3 pt-5 border-t border-[var(--border)] text-[14px] text-[var(--muted)]"><details className="install10"><summary>{lang==='ar'?'تثبيت الموقع':'Install site'}</summary><p>{lang==='ar'?'على آيفون، افتح الموقع في سفاري واختر مشاركة ثم إضافة إلى الشاشة الرئيسية. على ماك اختر إضافة إلى شريط الأيقونات من قائمة ملف في سفاري. تُحفظ الصفحة الأساسية للقراءة دون اتصال بعد الزيارة الأولى.':'In Safari on iPhone use Share → Add to Home Screen. On Mac use File → Add to Dock. The main page is saved for offline reading after the first visit.'}</p></details><p>{t.footer}</p><a href="#top" className="ix ulink">{t.backTop}</a></div>
        </div>
      </footer><Ask key={lang} t={t} lang={lang}/>
    </div>
  );
}
