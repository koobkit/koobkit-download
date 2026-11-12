import { h } from "../ui.js";
import { t } from "../i18n.js";

export default {
  titleKey: "nav.about",
  render() {
    return h("div", null,
      h("section", { class: "page-head" }, h("div", { class: "container" }, h("h1", null, t("about.page.title")), h("p", null, t("about.page.sub")))),
      h("div", { class: "container section" },
        h("div", { class: "stack", style: "max-width:760px" },
          h("p", { style: "font-size:18px" }, t("about.p")),
          h("section", { class: "card" },
            h("h2", { style: "font-size:22px;margin-bottom:12px" }, t("about.page.featTitle")),
            h("ul", { class: "list-check" }, [1, 2, 3, 4, 5, 6, 7, 8].map((n) => h("li", null, t("about.f" + n))))
          ),
          h("section", { class: "card" },
            h("h2", { style: "font-size:22px;margin-bottom:6px" }, t("about.dev")),
            h("p", { style: "font-weight:800" }, t("about.devName")),
            h("p", { class: "muted" }, t("about.slogan"))
          )
        )
      )
    );
  }
};
