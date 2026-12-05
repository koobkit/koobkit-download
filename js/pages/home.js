import { h, icon } from "../ui.js";
import { t } from "../i18n.js";
import { getRelease } from "../release.js";

const FEATURES = [
  { ic: "trophy", t: "feat.t1", d: "feat.d1" },
  { ic: "live", t: "feat.t2", d: "feat.d2" },
  { ic: "chat", t: "feat.t3", d: "feat.d3" },
  { ic: "shield", t: "feat.t4", d: "feat.d4" }
];
const GAMES = ["efootball", "fcmobile", "pubg", "freefire", "sport"];

function hero() {
  const meta = h("p", { class: "hero-meta" }, "\u00A0");
  getRelease().then((rel) => {
    const parts = rel ? [t("meta.version", { v: rel.version }), rel.sizeMB ? rel.sizeMB + " MB" : null, t("meta.android")] : [t("meta.android")];
    meta.textContent = parts.filter(Boolean).join("  \u2022  ");
  });
  return h("section", { class: "hero" },
    h("div", { class: "container hero-grid" },
      h("div", null,
        h("span", { class: "badge" }, t("hero.badge")),
        h("p", { class: "welcome" }, t("hero.welcome")),
        h("h1", { class: "wordmark" },
          h("span", { class: "sr-only" }, "Gerony"),
          h("span", { "aria-hidden": "true" }, h("span", { class: "g" }, "G"), h("span", { class: "e" }, "e"), h("span", { class: "r" }, "ro"), h("span", { class: "n" }, "ny"))
        ),
        h("p", { class: "tagline" }, t("hero.tagline1"), h("i", null, "\u2022"), t("hero.tagline2"), h("i", null, "\u2022"), t("hero.tagline3")),
        h("p", { class: "lead" }, t("hero.lead")),
        h("div", { class: "cta-row" },
          h("a", { class: "btn btn-red", href: "#/download" }, icon("download"), t("btn.downloadApk")),
          h("a", { class: "btn btn-ghost", href: "#/about" }, t("btn.learnMore"))
        ),
        meta
      ),
      h("div", { class: "hero-art", "aria-hidden": "true" },
        h("div", { class: "art-bg" }, h("i"), h("i"), h("i")),
        h("img", { class: "app-tile", src: "assets/icon-192.png", alt: "", width: 112, height: 112 }),
        h("div", { class: "phone" },
          h("img", { src: "assets/logo.png", alt: "" }),
          h("b", null, "Gerony"),
          h("span", null, t("hero.badge"))
        )
      )
    )
  );
}

function aboutStrip() {
  return h("section", { class: "about-strip" },
    h("div", { class: "container" },
      h("div", { class: "about-card" },
        h("div", null,
          h("span", { class: "pill-title" }, t("about.pill")),
          h("h2", null, t("about.h2a"), h("em", null, t("about.h2b")), t("about.h2c")),
          h("p", { class: "muted" }, t("about.p")),
          h("p", { style: "margin-top:14px" }, h("a", { class: "btn btn-purple btn-sm", href: "#/about" }, t("btn.learnMore")))
        ),
        h("div", { class: "feat-grid" },
          FEATURES.map((f) => h("div", { class: "feat" },
            h("div", { class: "dot" }, icon(f.ic)),
            h("h3", null, t(f.t)),
            h("p", null, t(f.d))
          ))
        )
      )
    )
  );
}

function games() {
  return h("section", { class: "section" },
    h("div", { class: "container" },
      h("h2", { class: "section-title" }, t("games.title")),
      h("ul", { class: "games" },
        GAMES.map((g) => h("li", { class: "game" }, h("b", null, t("games." + g)), h("span", null, t("games." + g + ".d"))))
      )
    )
  );
}

function how() {
  return h("section", { class: "section", style: "padding-top:0" },
    h("div", { class: "container" },
      h("h2", { class: "section-title" }, t("how.title")),
      h("ol", { class: "how" },
        [1, 2, 3, 4].map((n) => h("li", { class: "step" },
          h("span", { class: "num", "aria-hidden": "true" }, n),
          h("div", null, h("h3", null, t("how.t" + n)), h("p", null, t("how.d" + n)))
        ))
      )
    )
  );
}

function ctaBand() {
  return h("section", { class: "cta-band" },
    h("div", { class: "container cta-inner" },
      h("div", null, h("h2", null, t("cta.title")), h("p", null, t("cta.sub"))),
      h("a", { class: "btn btn-red", href: "#/download" }, icon("download"), t("btn.downloadApk")),
      h("div", { class: "cta-qr" }, h("img", { src: "assets/qr.png", alt: "QR", width: 112, height: 112 }), t("cta.qr"))
    )
  );
}

export default {
  titleKey: null,
  render() {
    return h("div", null, hero(), aboutStrip(), games(), how(), ctaBand());
  }
};
