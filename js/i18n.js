import { DICT } from "./lang.js";

let lang = "so";
try { lang = localStorage.getItem("gerony_lang") || "so"; } catch (e) { /* storage blocked: keep Somali */ }
if (!DICT[lang]) lang = "so";
const listeners = [];

export function getLang() { return lang; }

export function setLang(next) {
  if (!DICT[next] || next === lang) return;
  lang = next;
  try { localStorage.setItem("gerony_lang", lang); } catch (e) { /* ignore */ }
  if (typeof document !== "undefined") document.documentElement.lang = lang;
  listeners.forEach((f) => f(lang));
}

export function onLang(fn) { listeners.push(fn); }

// t("meta.version", { v: "0.47.0" }) -> text in the current language (falls back to English, then to the key)
export function t(key, vars) {
  const s = (DICT[lang] && DICT[lang][key]) ?? DICT.en[key] ?? key;
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? String(vars[k]) : m)) : s;
}
