import { h } from "../ui.js";
import { t } from "../i18n.js";

export default {
  titleKey: "nf.title",
  render() {
    return h("div", { class: "container section center", style: "padding:70px 16px" },
      h("h1", { style: "font-size:34px;margin-bottom:10px" }, t("nf.title")),
      h("p", { class: "muted", style: "margin-bottom:22px" }, t("nf.text")),
      h("a", { class: "btn btn-red", href: "#/" }, t("btn.home"))
    );
  }
};
