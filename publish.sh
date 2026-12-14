#!/data/data/com.termux/files/usr/bin/bash
# Publishes the newest Koobkit APK as a GitHub Release of koobkit/koobkit-download (curl + jq, no `gh` needed).
# Usage:  bash publish.sh [apk-path] [version]
#   apk-path  default ~/storage/downloads/koobkit.apk
#   version   default = versionName read from ~/egerony/app/build.gradle.kts (e.g. 0.46.0 -> tag v0.46.0)
# Needs a GitHub token (scope: repo) saved in ~/.gerony_gh_token
# Optional: NOTES="text" bash publish.sh   -> extra text in the release notes
set -euo pipefail

OWNER="koobkit"
REPO="koobkit-download"
TOKEN_FILE="$HOME/.gerony_gh_token"
APK="${1:-$HOME/storage/downloads/koobkit.apk}"
VERSION="${2:-}"
API="https://api.github.com"
UPLOADS="https://uploads.github.com"

fail() { echo "ERROR: $*" >&2; exit 1; }
command -v jq >/dev/null 2>&1 || fail "jq is missing. Run: pkg install -y jq"
[ -f "$TOKEN_FILE" ] || fail "token file $TOKEN_FILE not found"
[ -f "$APK" ] || fail "APK not found: $APK"
TOKEN="$(tr -d '[:space:]' < "$TOKEN_FILE")"
[ -n "$TOKEN" ] || fail "token file is empty"

if [ -z "$VERSION" ]; then
  GRADLE="$HOME/egerony/app/build.gradle.kts"
  [ -f "$GRADLE" ] || fail "give the version: bash publish.sh <apk> <version>"
  VERSION="$(sed -n 's/.*versionName = "\([^"]*\)".*/\1/p' "$GRADLE" | head -1)"
  [ -n "$VERSION" ] || fail "could not read versionName"
fi
TAG="v$VERSION"
SHA="$(sha256sum "$APK" | cut -d' ' -f1)"
SIZE_MB=$(( ($(stat -c %s "$APK") + 1048575) / 1048576 ))
echo "Publishing $TAG  ($SIZE_MB MB)  sha256 $SHA"

HTTP_CODE=""
RESP=""
gh_api() { # method path [json-body]  -> sets RESP (body) and HTTP_CODE; call it WITHOUT $( ) so the variables stay
  local method="$1" path="$2" data="${3:-}" out
  out="$(mktemp)"
  if [ -n "$data" ]; then
    HTTP_CODE="$(curl -sS -o "$out" -w '%{http_code}' -X "$method" \
      -H "Authorization: Bearer $TOKEN" -H "Accept: application/vnd.github+json" \
      -H "Content-Type: application/json" -d "$data" "$API$path")"
  else
    HTTP_CODE="$(curl -sS -o "$out" -w '%{http_code}' -X "$method" \
      -H "Authorization: Bearer $TOKEN" -H "Accept: application/vnd.github+json" "$API$path")"
  fi
  RESP="$(cat "$out")"
  rm -f "$out"
}

# 1) the release: create it, or reuse it when the tag already exists
NOTES_TEXT="SHA-256: $SHA"
[ -n "${NOTES:-}" ] && NOTES_TEXT="$NOTES"$'\n\n'"$NOTES_TEXT"
REL_ID=""

ensure_release() {
  gh_api GET "/repos/$OWNER/$REPO/releases/tags/$TAG"
  if [ "$HTTP_CODE" = "200" ]; then
    REL_ID="$(echo "$RESP" | jq -r .id)"
    local upd
    upd="$(jq -n --arg body "$NOTES_TEXT" '{body:$body, make_latest:"true"}')"
    gh_api PATCH "/repos/$OWNER/$REPO/releases/$REL_ID" "$upd"
    [ "$HTTP_CODE" = "200" ] || fail "could not update the release (HTTP $HTTP_CODE)"
    echo "Release $TAG found (id $REL_ID)"
  else
    local body
    body="$(jq -n --arg tag "$TAG" --arg name "Koobkit $VERSION" --arg body "$NOTES_TEXT" \
      '{tag_name:$tag, name:$name, body:$body, target_commitish:"main", draft:false, prerelease:false, make_latest:"true"}')"
    gh_api POST "/repos/$OWNER/$REPO/releases" "$body"
    [ "$HTTP_CODE" = "201" ] || fail "could not create the release (HTTP $HTTP_CODE): $(echo "$RESP" | jq -r '.message // .')"
    REL_ID="$(echo "$RESP" | jq -r .id)"
    echo "Release $TAG created (id $REL_ID)"
  fi
}

remove_old_apk() {
  gh_api GET "/repos/$OWNER/$REPO/releases/$REL_ID/assets"
  local ids aid
  ids="$(echo "$RESP" | jq -r '.[] | select(.name=="koobkit.apk") | .id')"
  for aid in $ids; do
    gh_api DELETE "/repos/$OWNER/$REPO/releases/assets/$aid"
    echo "Old/partial koobkit.apk removed"
  done
}

ensure_release

# 2) upload, with automatic retries (mobile networks stall: GitHub answers 408 when no data arrives for a while)
MAX_TRIES=6
OK=0
for TRY in $(seq 1 "$MAX_TRIES"); do
  remove_old_apk
  echo "Uploading koobkit.apk (try $TRY of $MAX_TRIES) ..."
  UP="$(mktemp)"
  CODE="$(curl --http1.1 -# -o "$UP" -w '%{http_code}' -X POST \
    --speed-limit 8000 --speed-time 45 --max-time 1800 \
    -H "Authorization: Bearer $TOKEN" -H "Accept: application/vnd.github+json" \
    -H "Content-Type: application/vnd.android.package-archive" \
    --data-binary @"$APK" "$UPLOADS/repos/$OWNER/$REPO/releases/$REL_ID/assets?name=koobkit.apk")" || CODE="${CODE:-000}"
  if [ "$CODE" = "201" ]; then
    rm -f "$UP"; OK=1; break
  fi
  MSG="$(jq -r '.message // .' "$UP" 2>/dev/null || true)"
  echo "Upload failed (HTTP $CODE) ${MSG:+- $MSG}" >&2
  # a half-finished upload can leave a name clash that cannot be listed: start again with a fresh release
  if grep -q "already_exists" "$UP" 2>/dev/null; then
    echo "Name clash: recreating the release ..." >&2
    gh_api DELETE "/repos/$OWNER/$REPO/releases/$REL_ID"
    ensure_release
  fi
  rm -f "$UP"
  [ "$TRY" -lt "$MAX_TRIES" ] && { echo "Retrying in 5 s (keep Termux open and the screen on) ..."; sleep 5; }
done
[ "$OK" = "1" ] || fail "upload did not finish after $MAX_TRIES tries. Use Wi-Fi / a better signal and run again."
echo "koobkit.apk uploaded"

# 2b) check that GitHub really has the whole file
gh_api GET "/repos/$OWNER/$REPO/releases/$REL_ID/assets"
REMOTE_SIZE="$(echo "$RESP" | jq -r '.[] | select(.name=="koobkit.apk") | .size' | head -1)"
LOCAL_SIZE="$(stat -c %s "$APK")"
if [ "$REMOTE_SIZE" = "$LOCAL_SIZE" ]; then
  echo "Size check OK ($LOCAL_SIZE bytes)"
else
  fail "size on GitHub ($REMOTE_SIZE) differs from the file ($LOCAL_SIZE): run again"
fi

# 3) GitHub Pages (only needed once; an existing Pages site is left alone)
gh_api POST "/repos/$OWNER/$REPO/pages" '{"source":{"branch":"main","path":"/"}}' || true
case "$HTTP_CODE" in
  201) echo "GitHub Pages enabled (the site appears in 1-2 minutes)" ;;
  409) echo "GitHub Pages was already enabled" ;;
  *)   echo "Pages call returned HTTP $HTTP_CODE (if the site does not open: repo > Settings > Pages > Branch main)" ;;
esac

echo
echo "Done.  Site:      https://$OWNER.github.io/$REPO/"
echo "       Direct APK: https://github.com/$OWNER/$REPO/releases/latest/download/koobkit.apk"
