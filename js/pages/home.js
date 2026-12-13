import { h, icon } from "../ui.js";
import { t } from "../i18n.js";
import { getRelease, getDownloadCount } from "../release.js";

const APK_URL = "https://github.com/koobkit/koobkit-download/releases/download/v1.0.3/koobkit.apk";

function hero() {
  const meta = h("p", { class: "hero-meta" }, "\u00A0");
  const downloads = h("div", { class: "download-count", role: "status" },
    h("span", { class: "download-count-icon" }, icon("download")),
    h("span", null, t("downloads.label")),
    h("strong", null, "…")
  );
  getRelease().then((rel) => {
    const parts = rel ? [t("meta.version", { v: rel.version }), rel.sizeMB ? rel.sizeMB + " MB" : null, t("meta.android")] : [t("meta.android")];
    meta.textContent = parts.filter(Boolean).join("  •  ");
  });
  getDownloadCount().then((count) => {
    downloads.querySelector("strong").textContent = count === null ? "—" : count.toLocaleString();
  });
  return h("section", { class: "hero" },
    h("div", { class: "container hero-grid" },
      h("div", { class: "hero-copy" },
        h("span", { class: "badge" }, t("hero.badge")),
        h("p", { class: "welcome" }, t("hero.welcome")),
        h("h1", { class: "wordmark" },
          h("span", { class: "sr-only" }, "Koobkit"),
          h("span", { "aria-hidden": "true" }, h("span", { class: "wordmark-green" }, "K"), h("span", { class: "wordmark-orange" }, "o"), h("span", { class: "wordmark-green" }, "obkit"))
        ),
        h("p", { class: "tagline" }, t("hero.tagline1"), h("i", null, " • "), t("hero.tagline2"), h("i", null, " • "), t("hero.tagline3")),
        h("p", { class: "lead" }, t("hero.lead")),
        h("div", { class: "cta-row" },
          h("a", { class: "btn btn-green", href: APK_URL }, icon("download"), t("btn.downloadApk")),
          h("a", { class: "btn btn-outline-green", href: "#/about" }, t("btn.learnMore"))
        ),
        meta,
        downloads
      )
    )
  );
}
function tournamentBanner() {
  return h("section", { class: "tournament-banner container" },
    h("img", { src: "assets/games-tournament.svg", alt: "Koobkit Games Tournament: eFootball, FC Mobile, PUBG Mobile, Free Fire iyo Sports", loading: "eager" })
  );
}
export default { titleKey: null, render() { return h("div", { class: "landing-page" }, hero(), tournamentBanner()); } };
