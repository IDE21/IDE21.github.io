// Pulls the newest public TikTok videos (title, date, cover) into public/tiktok.js, so the site shows them without calling TikTok until a visitor presses play.
// If TikTok can't be reached, the saved copy is kept and the build carries on.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const OUT = "public/tiktok.js", DIR = "public/tiktok", KEEP = 5;
const get = (url, ms = 15000) => fetch(url, { headers: { "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/130 Safari/537.36" }, signal: AbortSignal.timeout(ms) });

// Find the video list wherever it sits in the page's data.
function find(o) {
  if (!o || typeof o !== "object") return null;
  if (Array.isArray(o.videoList)) return o.videoList;
  for (const v of Object.values(o)) { const hit = find(v); if (hit) return hit; }
  return null;
}

export function parse(html, user) {
  for (const [, json] of html.matchAll(/<script[^>]*type="application\/json"[^>]*>([\s\S]*?)<\/script>/g)) {
    let list = null;
    try { list = find(JSON.parse(json)); } catch { continue; }
    if (list) return list.filter(v => /^\d+$/.test(v.id) && !v.privateItem && v.authorUniqueId === user).map(v => ({
      id: v.id,
      title: v.desc.replace(/#\S+/g, "").replace(/\s+/g, " ").trim(),
      // The first half of a TikTok id is the time it was posted.
      date: new Date(Number(BigInt(v.id) >> 32n) * 1000).toISOString().slice(0, 10),
      cover: v.originCoverUrl || v.coverUrl,
    })).filter(v => v.title && v.cover);
  }
  return [];
}

export async function updateVideos(profileUrl) {
  const user = profileUrl.split("@")[1];
  try {
    const res = await get("https://www.tiktok.com/embed/@" + user);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const items = parse(await res.text(), user);
    if (!items.length) throw new Error("no videos on the page");
    mkdirSync(DIR, { recursive: true });
    const ready = [];
    for (const { cover, ...v } of items) {
      const file = `${DIR}/${v.id}.jpg`;
      if (!existsSync(file)) {
        const img = await get(cover);
        if (!img.ok || !(img.headers.get("content-type") || "").startsWith("image/")) continue;
        writeFileSync(file, Buffer.from(await img.arrayBuffer()));
      }
      ready.push(v);
    }
    const ids = new Set(ready.map(v => v.id));
    const all = [...ready, ...saved().filter(v => !ids.has(v.id))].sort((a, b) => b.id.localeCompare(a.id)).slice(0, KEEP);
    writeFileSync(OUT, "// Made by scripts/tiktok.mjs from the public TikTok page. Don't edit by hand.\nwindow.SITE.videos = " + JSON.stringify(all, null, 2) + ";\n");
    console.log(`TikTok: ${items.length} on the page, ${all.length} shown`);
  } catch (e) {
    console.warn(`TikTok: kept the saved copy (${e.message})`);
  }
}

function saved() {
  try { const box = { window: { SITE: {} } }; vm.runInNewContext(readFileSync(OUT, "utf8"), box); return box.window.SITE.videos || []; } catch { return []; }
}
