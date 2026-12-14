# koobkit-download

Bogga rasmiga ah ee laga soo dejiyo **Koobkit** (APK-ga Android). Waa static site: HTML + CSS + JavaScript (ES modules), **build la'aan**, oo ku jira GitHub Pages.

Koobkit-ka dhabta ah waa **app-ka Android** (APK). Bogga wuxuu leeyahay isla midabka iyo icon-ka (koob + taaj + gaashaan) ee app-ka.

## Midabada
`#F05D30` (orange) · `#0B4A63` (teal) · `#7A4A33` (bunni) · `#FDB638` (dahab) · `#03141B` (madow-teal) · cad. Waxay ku jiraan `css/tokens.css`.

## Qaab-dhismeedka
- `index.html`: shell (header, main, footer)
- `css/`: tokens, base, components, pages
- `js/main.js` (router + render), `router.js`, `i18n.js` + `lang.js` (Soomaali / English), `layout.js`, `ui.js`, `release.js` (version-ka ugu dambeeya ee GitHub Release)
- `js/pages/`: home, download, about, contact, notfound
- `assets/`: logo.png, icon-64/192/512.png, apple-touch-icon.png (icon-ka app-ka), qr.png

## Amarada (Termux)
- Daabac bogga: `bash push-site.sh "fariin"`
- Daabac APK cusub: `bash publish.sh`
- Tijaabo: `node --test tests/site.test.mjs` (haddii Node la rakibay)

## Xeerar
- Qoraal kasta waa gudaha `js/lang.js` (labada luqadood).
- Ha gelin keystore, token ama source code repo-gan (waa dadweyne).
