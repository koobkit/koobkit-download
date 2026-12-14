// Newest APK release of koobkit/koobkit-download.
export const REPO = "koobkit/koobkit-download";
export const APK_URL = "https://github.com/koobkit/koobkit-download/releases/latest/download/koobkit.apk";
const API = "https://api.github.com/repos/koobkit/koobkit-download/releases/latest";
const KEY = "koobkit_release_v1";
const TTL_MS = 10 * 60 * 1000;
let inflight = null;
let failedAt = 0;

export function parseRelease(rel) {
  if (!rel || !rel.tag_name) return null;
  const apk = (rel.assets || []).find((a) => a.name === "koobkit.apk");
  if (!apk) return null;
  const body = String(rel.body || "");
  const sha = (body.match(/SHA-256:\\s*([0-9a-f]{64})/i) || [])[1] || null;
  const notes = body.split("\n").filter((l) => !/^\\s*SHA-256/i.test(l)).join("\n").trim();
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


// Sum GitHub's real APK asset download counters across published releases.
let downloadCountCache = null;
let downloadCountAt = 0;
let downloadCountRequest = null;
export function getDownloadCount() {
  if (downloadCountCache !== null && Date.now() - downloadCountAt < 60 * 1000) {
    return Promise.resolve(downloadCountCache);
  }
  if (!downloadCountRequest) {
    downloadCountRequest = fetch("https://api.github.com/repos/koobkit/koobkit-download/releases?per_page=100", {
      headers: { Accept: "application/vnd.github+json" }
    }).then((r) => {
      if (!r.ok) throw new Error("GitHub API " + r.status);
      return r.json();
    }).then((releases) => {
      const total = releases.reduce((sum, release) => sum + (release.assets || [])
        .filter((asset) => asset.name === "koobkit.apk")
        .reduce((n, asset) => n + (Number(asset.download_count) || 0), 0), 0);
      downloadCountCache = total;
      downloadCountAt = Date.now();
      return total;
    }).catch(() => null).finally(() => { downloadCountRequest = null; });
  }
  return downloadCountRequest;
}
