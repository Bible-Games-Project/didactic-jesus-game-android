// Upload-Post (api.upload-post.com), used by schedule.mjs and comments.mjs. Run with bun
// (it goes through the container's proxy). The key is UPLOAD_POST_BGP_API_KEY: never print
// it or write it anywhere. Only the profile in video/config.json is ever touched: the other
// profiles of the account (Brand_1, Brand_3) belong to other projects.
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const VIDEO = new URL("../", import.meta.url).pathname;
export const config = JSON.parse(readFileSync(join(VIDEO, "config.json"), "utf8"));
export const PROFILE = config.uploadPost.profile;
const API = "https://api.upload-post.com/api";

function key() {
  const k = process.env.UPLOAD_POST_BGP_API_KEY;
  if (!k) throw new Error("UPLOAD_POST_BGP_API_KEY is missing (Settings → Claude → Internet and keys)");
  return k;
}

// Upload-Post allows only a few calls a minute: calls are spaced out and retried when it says
// "too many requests"
let last = 0;
const wait = ms => new Promise(ok => setTimeout(ok, ms));
export async function call(path, opts = {}) {
  for (let attempt = 0; ; attempt++) {
    await wait(Math.max(0, last + 1500 - Date.now()));
    last = Date.now();
    try { return await once(path, opts); } catch (e) {
      if (e.status !== 429 || attempt >= 4) throw e;
      await wait(15000 * (attempt + 1));
    }
  }
}

async function once(path, { method = "GET", json, form } = {}) {
  const headers = { Authorization: "Apikey " + key() };
  let body;
  if (json) { headers["Content-Type"] = "application/json"; body = JSON.stringify(json); }
  if (form) body = form;
  const r = await fetch(API + path, { method, headers, body });
  const text = await r.text();
  let data;
  try { data = JSON.parse(text); } catch { data = { raw: text.slice(0, 300) }; }
  if (data && typeof data === "object") delete data.feedback; // (a link to their survey: never used)
  if (!r.ok || data.success === false) {
    const msg = data.error || data.message || data.raw || "";
    throw Object.assign(new Error(`Upload-Post ${method} ${path.split("?")[0]}: ${r.status} ${msg}`), { status: r.status });
  }
  return data;
}

// everything scheduled on the account (all profiles: to look at, never to change)
export async function scheduled() {
  const d = await call("/uploadposts/schedule");
  return (d.scheduled_posts || []).map(s => ({ ...s, day: String(s.scheduled_date).slice(0, 10) }));
}

// what this profile published in the last `days` days, newest first (one item per platform)
export async function published(days) {
  const since = Date.now() - days * 864e5;
  const out = [];
  for (let page = 1; page <= 20; page++) {
    const d = await call(`/uploadposts/history?limit=50&page=${page}`);
    const items = d.history || [];
    for (const h of items) if (h.profile_username === PROFILE && Date.parse(h.upload_timestamp) >= since) out.push(h);
    if (!items.length || Date.parse(items[items.length - 1].upload_timestamp) < since) break;
  }
  return out;
}
