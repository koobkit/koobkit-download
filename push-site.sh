#!/data/data/com.termux/files/usr/bin/bash
# Publishes the website files (not the APK) to GitHub Pages:  bash push-site.sh ["commit message"]
# Needs the GitHub token (scope: repo) saved in ~/.gerony_gh_token
set -euo pipefail
cd "$(dirname "$0")"
TOKEN_FILE="$HOME/.gerony_gh_token"
[ -f "$TOKEN_FILE" ] || { echo "ERROR: token file $TOKEN_FILE not found" >&2; exit 1; }
rm -f assets/icon.png assets/icon-384.png assets/logo.svg assets/icon.svg   # old icon files, no longer used
git add -A
if git diff --cached --quiet; then
  echo "Nothing new to publish"
else
  git commit -q -m "${1:-Update site}"
fi
git push "https://geronies:$(tr -d '[:space:]' < "$TOKEN_FILE")@github.com/geronies/gerony-download.git" main
echo
echo "Done. Site: https://geronies.github.io/gerony-download/  (it updates in 1-2 minutes)"
