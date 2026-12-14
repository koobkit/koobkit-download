import { h, rich, icon, toast, copyText } from "../ui.js";
import { t, getLang } from "../i18n.js";
import { getRelease, formatDate, APK_URL } from "../release.js";

function skeleton() { return h("span", { class: "skeleton", "aria-hidden": "true" }); }

export default {
  titleKey: "nav.download",
  render() {
    const dd = { version: h("dd", null, skeleton()), size: h("dd", null, skeleton()), updated: h("dd", null, skeleton()) };
    const shaBox = h("div", { hidden: true });
    const failed = h("p", { class: "notice notice-warn", hidden: true, role: "status" }, t("dl.failed"));
    const notesCard = h("section", { class: "card", hidden: true });
    const downloadButton = h("a", { class: "btn btn-red btn-block", href: "#/download", "aria-disabled": "true" }, icon("download"), t("btn.downloadApk"));

    getRelease().then((rel) => {
      if (!rel) {
        Object.values(dd).forEach((el) => el.replaceChildren("-"));
        failed.hidden = false;
        return;
      }
      downloadButton.href = APK_URL;
      downloadButton.removeAttribute("aria-disabled");
      dd.version.replaceChildren(rel.version);
      dd.size.replaceChildren(rel.sizeMB ? rel.sizeMB + " MB" : "-");
      dd.updated.replaceChildren(formatDate(rel.date, getLang()));
      if (rel.sha) {
        const code = h("code", { class: "hash" }, rel.sha);
        const copy = h("button", { class: "btn btn-ghost btn-sm", type: "button", onclick: async () => {
          toast((await copyText(rel.sha)) ? t("btn.copied") : "!");
        } }, icon("copy"), t("btn.copy"));
        shaBox.replaceChildren(h("dt", { style: "margin-bottom:6px" }, t("dl.sha")), code, h("p", { style: "margin-top:8px" }, copy));
        shaBox.hidden = false;
      }
      if (rel.notes) {
        notesCard.replaceChildren(h("h2", { style: "font-size:20px;margin-bottom:10px" }, t("dl.notes") + " (v" + rel.version + ")"), h("pre", { class: "notes" }, rel.notes));
        notesCard.hidden = false;
      }
    });

    const share = h("button", { class: "btn btn-ghost btn-block", type: "button", onclick: async () => {
      const data = { title: "Koobkit", text: t("dl.shareText"), url: location.origin + location.pathname };
      if (navigator.share) { try { await navigator.share(data); } catch (e) { /* cancelled */ } }
      else toast((await copyText(data.url)) ? t("btn.copied") : "!");
    } }, icon("share"), t("btn.share"));

    return h("div", null,
      h("section", { class: "page-head" }, h("div", { class: "container" }, h("h1", null, t("dl.title")), h("p", null, t("dl.sub")))),
      h("div", { class: "container section" },
        h("div", { class: "dl-hero" },
          h("div", { class: "stack" },
            h("section", { class: "card stack" },
              downloadButton,
              h("dl", { class: "kv" },
                h("div", null, h("dt", null, t("dl.version")), dd.version),
                h("div", null, h("dt", null, t("dl.size")), dd.size),
                h("div", null, h("dt", null, t("dl.updated")), dd.updated),
                h("div", null, h("dt", null, t("dl.android")), h("dd", null, "8.0+"))
              ),
              shaBox,
              failed,
              share
            ),
            notesCard
          ),
          h("section", { class: "card stack" },
            h("h2", { style: "font-size:22px" }, t("dl.stepsTitle")),
            h("ol", { class: "steps" }, ["dl.s1", "dl.s2", "dl.s3", "dl.s4"].map((k) => h("li", null, h("span", null, rich(t(k)))))),
            h("p", { class: "notice" }, rich(t("dl.play"))),
            h("p", { class: "notice" }, t("dl.update"))
          )
        )
      )
    );
  }
};
