import { parseHash, matchRoute } from "./router.js";
import { t, getLang, onLang } from "./i18n.js";
import { renderHeader, renderFooter } from "./layout.js";
import home from "./pages/home.js";
import download from "./pages/download.js";
import about from "./pages/about.js";
import contact from "./pages/contact.js";
import notFound from "./pages/notfound.js";

const routes = { "/": home, "/download": download, "/about": about, "/contact": contact };
const headerEl = document.getElementById("header");
const mainEl = document.getElementById("main");
const footerEl = document.getElementById("footer");
let rendered = false;
let currentPath = "/";

function draw(keepPosition) {
  const parsed = parseHash(location.hash) || (rendered ? null : { path: "/", query: {} });
  if (!parsed) return; // an in-page anchor such as #main: leave the page as it is
  const match = matchRoute(routes, parsed.path);
  const page = match ? match.page : notFound;
  currentPath = match ? parsed.path : "/404";

  mainEl.replaceChildren(page.render({ params: match ? match.params : {}, query: parsed.query }));
  renderHeader(headerEl, currentPath);
  renderFooter(footerEl);
  document.documentElement.lang = getLang();
  document.title = page.titleKey ? t(page.titleKey) + " \u00B7 Koobkit" : "Koobkit \u00B7 " + t("hero.badge");

  if (!keepPosition) {
    window.scrollTo(0, 0);
    mainEl.focus({ preventScroll: true });
  }
  rendered = true;
}

window.addEventListener("hashchange", () => draw(false));
onLang(() => {
  draw(true);
  const btn = document.getElementById("langBtn");
  if (btn) btn.focus();
});

document.querySelector(".skip").addEventListener("click", (e) => {
  e.preventDefault();
  mainEl.focus();
});
document.querySelector(".skip").textContent = t("nav.skip");

draw(false);
