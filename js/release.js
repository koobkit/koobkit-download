// Newest APK release of geronies/gerony-download (the same place publish.sh uploads to).
export const REPO = "geronies/gerony-download";
export const APK_URL = `https://github.com/${REPO}/releases/latest/download/gerony.apk`;
const API = `https://api.github.com/repos/${REPO}/releases/latest`;
const KEY = "gerony_release_v1";
const TTL_MS = 10 * 60 * 1000;
let inflight = null;
let failedAt = 0;

export function parseRelease(rel) {
  if (!rel || !rel.tag_name) return null;
  const apk = (rel.assets || []).find((a) => a.name === "gerony.apk");
  const body = String(rel.body || "");
  const sha = (body.match(/SHA-256:\s*([0-9a-f]{64})/i) || [])[1] || null;
  const notes = body.split("\n").filter((l) => !/^\s*SHA-256/i.test(l)).join("\n").trim();
  return {
    version: String(rel.tag_name).replace(/^v/, ""),
    sizeMB: apk ? Math.round(apk.size / 1048576) : null,
    date: rel.published_at || null,
    sha,
    notes
  };
}

function readCache() {
  try {
    const c = JSON.parse(sessionStorage.getItem(KEY) || "null");
    return c && Date.now() - c.at < TTL_MS ? c.data : null;
  } catch (e) { return null; }
}

// Resolves to the release info, or null when GitHub cannot be reached (callers show a calm fallback).
export function getRelease() {
  const cached = readCache();
  if (cached) return Promise.resolve(cached);
  if (Date.now() - failedAt < 60 * 1000) return Promise.resolve(null);
  if (!inflight) {
    inflight = fetch(API, { headers: { Accept: "application/vnd.github+json" } })
      .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then((json) => {
        const data = parseRelease(json);
        if (data) { try { sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), data })); } catch (e) { /* ignore */ } }
        return data;
      })
      .catch(() => { failedAt = Date.now(); return null; })
      .finally(() => { inflight = null; });
  }
  return inflight;
}

export function formatDate(iso, lang) {
  if (!iso) return "-";
  try {
    return new Date(iso).toLocaleDateString(lang === "so" ? "en-GB" : undefined, { day: "numeric", month: "short", year: "numeric" });
  } catch (e) { return "-"; }
}
