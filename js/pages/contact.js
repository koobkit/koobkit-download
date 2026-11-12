import { h, icon } from "../ui.js";
import { t } from "../i18n.js";

const ITEMS = [
  { key: "contact.whatsapp", value: "+252 61 630 7713", href: "https://wa.me/252616307713", ic: "chat" },
  { key: "contact.call", value: "+252 61 630 7713", href: "tel:+252616307713", ic: "phone" },
  { key: "contact.email", value: "geronymainadmin@gmail.com", href: "mailto:geronymainadmin@gmail.com", ic: "mail" }
];

export default {
  titleKey: "nav.contact",
  render() {
    return h("div", null,
      h("section", { class: "page-head" }, h("div", { class: "container" }, h("h1", null, t("contact.title")), h("p", null, t("contact.sub")))),
      h("div", { class: "container section" },
        h("div", { class: "contact-list" },
          ITEMS.map((i) => h("a", { class: "contact-item", href: i.href, rel: "noopener" },
            h("span", { class: "ico" }, icon(i.ic)),
            h("span", null, h("b", null, t(i.key)), h("span", null, i.value))
          ))
        )
      )
    );
  }
};
