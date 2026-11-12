# gerony-download

Bogga rasmiga ah ee laga soo dejiyo **Gerony** (APK-ga Android). Waa static site: HTML + CSS + JavaScript (ES modules), **build la'aan**, oo ku jira GitHub Pages.

Gerony-ka dhabta ah waa **app-ka Android** (APK). Bogga wuxuu leeyahay isla midabka iyo icon-ka G ee app-ka.

## Midabada
`#2391FF` (buluug) · `#E00000` (guduud) · `#005A9C` (navy) · `#542177` (purple) · cad · madow. Waxay ku jiraan `css/tokens.css`.

## Qaab-dhismeedka
- `index.html`: shell (header, main, footer)
- `css/`: tokens, base, components, pages
- `js/main.js` (router + render), `router.js`, `i18n.js` + `lang.js` (Soomaali / English), `layout.js`, `ui.js`, `release.js` (version-ka ugu dambeeya ee GitHub Release)
- `js/pages/`: home, download, about, contact, notfound
- `assets/`: logo.svg (G), icon.svg, icon-192/512.png, qr.png

## Amarada (Termux)
- Daabac bogga: `bash push-site.sh "fariin"`
- Daabac APK cusub: `bash publish.sh`
- Tijaabo: `node --test tests/site.test.mjs` (haddii Node la rakibay)

## Xeerar
- Qoraal kasta waa gudaha `js/lang.js` (labada luqadood).
- Ha gelin keystore, token ama source code repo-gan (waa dadweyne).
