// Run: node --test tests/
import test from "node:test";
import assert from "node:assert/strict";
import { parseHash, matchRoute } from "../js/router.js";
import { parseRelease } from "../js/release.js";
import { t, setLang, getLang } from "../js/i18n.js";
import { DICT } from "../js/lang.js";

test("parseHash: routes, query and anchors", () => {
  assert.deepEqual(parseHash(""), { path: "/", query: {} });
  assert.deepEqual(parseHash("#"), { path: "/", query: {} });
  assert.deepEqual(parseHash("#/"), { path: "/", query: {} });
  assert.deepEqual(parseHash("#/download"), { path: "/download", query: {} });
  assert.deepEqual(parseHash("#//about//"), { path: "/about", query: {} });
  assert.deepEqual(parseHash("#/tournaments?game=pubg&page=2"), { path: "/tournaments", query: { game: "pubg", page: "2" } });
  assert.equal(parseHash("#main"), null); // skip link: must not navigate
});

test("matchRoute: static and :param routes", () => {
  const a = { name: "a" }, b = { name: "b" }, c = { name: "c" };
  const routes = { "/": a, "/tournaments": b, "/tournaments/:id": c };
  assert.equal(matchRoute(routes, "/").page, a);
  assert.equal(matchRoute(routes, "/tournaments").page, b);
  const m = matchRoute(routes, "/tournaments/abc%20123");
  assert.equal(m.page, c);
  assert.deepEqual(m.params, { id: "abc 123" });
  assert.equal(matchRoute(routes, "/nope"), null);
  assert.equal(matchRoute(routes, "/tournaments/1/extra"), null);
});

test("parseRelease: version, size, sha and notes", () => {
  const sha = "b".repeat(64);
  const r = parseRelease({
    tag_name: "v0.47.0", published_at: "2026-11-10T04:00:00Z",
    assets: [{ name: "other.txt", size: 1 }, { name: "koobkit.apk", size: 44244158 }],
    body: `SHA-256: ${sha}\nStatus S2: who saw it.`
  });
  assert.equal(r.version, "0.47.0");
  assert.equal(r.sizeMB, 42);
  assert.equal(r.sha, sha);
  assert.equal(r.notes, "Status S2: who saw it.");
  assert.equal(parseRelease(null), null);
  assert.equal(parseRelease({}), null);
  const noApk = parseRelease({ tag_name: "1.0", assets: [], body: "" });
  assert.equal(noApk, null);
  assert.equal(parseRelease({ tag_name: "v1.0", assets: [{ name: "other.apk", size: 10 }], body: "" }), null);
});

test("i18n: Somali default, English switch, fallback and variables", () => {
  assert.equal(getLang(), "so");
  assert.equal(t("nav.home"), "Bogga");
  assert.equal(t("meta.version", { v: "1.2.3" }), "Version 1.2.3");
  assert.equal(t("missing.key"), "missing.key");
  setLang("en");
  assert.equal(t("nav.home"), "Home");
  setLang("xx"); // unknown language is ignored
  assert.equal(getLang(), "en");
});

test("every Somali string has an English one and the other way round", () => {
  const so = Object.keys(DICT.so).sort();
  const en = Object.keys(DICT.en).sort();
  assert.deepEqual(so, en);
});
