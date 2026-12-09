// Pulls the latest Medium articles into public/articles.js, so the site shows them without calling Medium from the visitor's browser.
// If Medium can't be reached, the saved copy is kept and the build carries on.
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const OUT = "public/articles.js";

const decode = s => s
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const field = (xml, tag) => {
  const m = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
  return m ? m[1].replace(/^<!\[CDATA\[|\]\]>$/g, "").trim() : "";
};

export function parse(xml) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => {
    const html = field(item, "content:encoded");
    // Drop figures and captions, then keep plain text for the excerpt and the reading time.
    const text = decode(html.replace(/<figure[\s\S]*?<\/figure>/g, " ").replace(/<\/(p|h\d|li|blockquote)>/g, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
    const words = text.split(" ").filter(Boolean).length;
    let excerpt = text.slice(0, 220);
    if (text.length > 220) excerpt = excerpt.slice(0, excerpt.lastIndexOf(" ")).replace(/[,.;:!?،]+$/, "") + "…";
    const title = decode(field(item, "title"));
    return {
      title,
      url: field(item, "link").split("?")[0],
      date: new Date(field(item, "pubDate")).toISOString().slice(0, 10),
      minutes: Math.max(1, Math.round(words / 230)),
      excerpt,
      lang: /[؀-ۿ]/.test(title) ? "ar" : "en",
      tags: [...item.matchAll(/<category>([\s\S]*?)<\/category>/g)].map(m => m[1].replace(/^<!\[CDATA\[|\]\]>$/g, "")),
    };
  }).filter(a => a.title && a.url);
}

export async function updateArticles(profileUrl) {
  const feed = profileUrl.replace(/\/?$/, "/feed");
  try {
    const res = await fetch(feed, { headers: { "user-agent": "Mozilla/5.0 (personal site build)" }, signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const items = parse(await res.text());
    if (!items.length) throw new Error("no articles in the feed");
    // Medium's feed only holds the latest posts: keep older ones already saved.
    const saved = loadSaved();
    const urls = new Set(items.map(a => a.url));
    const all = [...items, ...saved.filter(a => !urls.has(a.url))].sort((a, b) => b.date.localeCompare(a.date));
    writeFileSync(OUT, "// Made by scripts/medium.mjs from the Medium feed. Don't edit by hand.\nwindow.SITE.articles = " + JSON.stringify(all, null, 2) + ";\n");
    console.log(`Medium: ${items.length} in the feed, ${all.length} saved`);
  } catch (e) {
    console.warn(`Medium: kept the saved copy (${e.message})`);
  }
}

function loadSaved() {
  try {
    const box = { window: { SITE: {} } };
    vm.runInNewContext(readFileSync(OUT, "utf8"), box);
    return box.window.SITE.articles || [];
  } catch { return []; }
}
