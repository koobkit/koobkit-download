// Hash router for a static host (GitHub Pages): "#/download?x=1" -> { path: "/download", query: { x: "1" } }.
// Hashes that do not start with "#/" (for example the "#main" skip link) are ignored.
export function parseHash(hash) {
  if (!hash || hash === "#") return { path: "/", query: {} };
  if (!hash.startsWith("#/")) return null;
  const [p, q = ""] = hash.slice(1).split("?");
  const path = "/" + p.split("/").filter(Boolean).join("/");
  return { path, query: Object.fromEntries(new URLSearchParams(q)) };
}

// routes: { "/": page, "/tournaments/:id": page }  ->  { page, params } or null
export function matchRoute(routes, path) {
  const parts = path.split("/").filter(Boolean);
  for (const [pattern, page] of Object.entries(routes)) {
    const pp = pattern.split("/").filter(Boolean);
    if (pp.length !== parts.length) continue;
    const params = {};
    let ok = true;
    for (let i = 0; i < pp.length; i++) {
      if (pp[i].startsWith(":")) params[pp[i].slice(1)] = decodeURIComponent(parts[i]);
      else if (pp[i] !== parts[i]) { ok = false; break; }
    }
    if (ok) return { page, params };
  }
  return null;
}
