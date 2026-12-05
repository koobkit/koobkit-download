import { h, icon } from "./ui.js";
import { t, getLang, setLang } from "./i18n.js";

const NAV = [
  { path: "/", key: "nav.home" },
  { path: "/about", key: "nav.about" },
  { path: "/contact", key: "nav.contact" },
  { path: "/download", key: "nav.download", mobileOnly: true }
];

let closeMenu = () => {};
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(true); });
window.addEventListener("resize", () => { if (window.innerWidth >= 900) closeMenu(false); });

export function renderHeader(root, activePath) {
  const burger = h("button", { class: "icon-btn", id: "menuBtn", type: "button", "aria-expanded": "false", "aria-controls": "nav", "aria-label": t("nav.menu") }, icon("menu"));
  const nav = h("nav", { class: "nav", id: "nav", "aria-label": t("nav.main") },
    NAV.map((item) => h("a", { href: "#" + item.path, class: item.mobileOnly ? "only-mobile" : false, "aria-current": item.path === activePath ? "page" : false }, t(item.key)))
  );

  const setOpen = (open, focusBurger) => {
    nav.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? t("nav.close") : t("nav.menu"));
    burger.replaceChildren(icon(open ? "close" : "menu"));
    if (!open && focusBurger) burger.focus();
  };
  closeMenu = (focusBurger) => { if (nav.classList.contains("open")) setOpen(false, focusBurger); };
  burger.addEventListener("click", () => setOpen(!nav.classList.contains("open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });

  const langBtn = h("button", { class: "icon-btn", id: "langBtn", type: "button", "aria-label": t("lang.switch"), onclick: () => setLang(getLang() === "so" ? "en" : "so") }, t("lang.other"));
  const dl = h("a", { class: "btn btn-purple btn-sm", href: "#/download" }, icon("download"), t("nav.download"));

  root.replaceChildren(
    h("div", { class: "container bar" },
      h("a", { class: "brand", href: "#/", "aria-label": "Gerony" }, h("img", { src: "assets/logo.png", alt: "", width: 38, height: 38 }), "Gerony"),
      nav,
      h("div", { class: "actions" }, dl, langBtn, burger)
    ),
    h("div", { class: "gradline" })
  );
}

export function renderFooter(root) {
  const social = [
    { href: "https://wa.me/252616307713", label: t("contact.whatsapp"), ic: "chat" },
    { href: "tel:+252616307713", label: t("contact.call"), ic: "phone" },
    { href: "mailto:geronymainadmin@gmail.com", label: t("contact.email"), ic: "mail" }
  ];
  root.replaceChildren(
    h("div", { class: "container" },
      h("div", { class: "foot" },
        h("a", { class: "brand", href: "#/" }, h("img", { src: "assets/logo.png", alt: "", width: 38, height: 38 }), "Gerony"),
        h("nav", { class: "foot-links", "aria-label": "Footer" },
          NAV.map((item) => h("a", { href: "#" + item.path }, t(item.key)))
        ),
        h("div", { class: "foot-social" },
          social.map((s) => h("a", { href: s.href, "aria-label": s.label, rel: "noopener" }, icon(s.ic)))
        )
      ),
      h("p", { class: "copy" }, t("footer.copy"))
    )
  );
}
