#!/usr/bin/env bash
set -euo pipefail

OUT="_restart"
HERO_ID="1nP5pjCQu9C3my8XzaXM3efezniWOpe3x"
FILM_ID="1-Wk9qeBHHrewC-XlIDf3mivOAauRXOiw"
MOBILE_FILM_ID="1v9yC1ndGvngSIE-SAk1fZ9ABfYxLLmYM"
HERO_SHA="e9054efa1eea286e74e50d76ddcb7e436cb2fe733b3a968553da5451de9f904e"
FILM_SHA="76e000d4d1e8e4e31a45d4f0bcbc412b286c4ac9524ed8fa8e84e145f3475abc"
MOBILE_FILM_SHA="f5b1f899f442fd76283ae47f1332a975b3ce2d625da4f453ed990b1289393b6d"

rm -rf "$OUT"
mkdir -p "$OUT/media"
cp restart-front-door/index.html "$OUT/index.html"
cp restart-front-door/front-door.css "$OUT/front-door.css"
cp restart-front-door/front-door.js "$OUT/front-door.js"
cp restart-front-door/hii-hero-front-door-final-frame.jpg "$OUT/media/hii-hero-front-door-final-frame.jpg"

# Reuse byte-identical media from the current verified deployment if available.
# Drive remains a fallback; the original SHA-256 and size checks still apply.
MEDIA_BASE="https://6b1f3021cf8402ca37fb6023--hiiearth.netlify.app/media"
fetch_approved() {
  local file="$1" id="$2" expected="$3"
  local target="$OUT/media/$file"
  if curl -fsSL --retry 1 --max-time 90 "$MEDIA_BASE/$file" -o "$target" &&
    [[ "$(sha256sum "$target" | awk '{print $1}')" == "$expected" ]]; then
    return 0
  fi
  rm -f "$target"
  if ! command -v gdown >/dev/null 2>&1; then
    python -m pip install --quiet --disable-pip-version-check gdown
  fi
  gdown "https://drive.google.com/uc?id=${id}" -O "$target"
}
fetch_approved "hii-hero-front-door-approved.mp4" "$HERO_ID" "$HERO_SHA"
fetch_approved "hii-film-approved-web-1080p.mp4" "$FILM_ID" "$FILM_SHA"
fetch_approved "hii-film-mobile-vertical.mp4" "$MOBILE_FILM_ID" "$MOBILE_FILM_SHA"

ACTUAL_HERO_SHA="$(sha256sum "$OUT/media/hii-hero-front-door-approved.mp4" | awk '{print $1}')"
ACTUAL_FILM_SHA="$(sha256sum "$OUT/media/hii-film-approved-web-1080p.mp4" | awk '{print $1}')"
ACTUAL_MOBILE_FILM_SHA="$(sha256sum "$OUT/media/hii-film-mobile-vertical.mp4" | awk '{print $1}')"

if [[ "$ACTUAL_HERO_SHA" != "$HERO_SHA" ]]; then
  echo "Approved Hii hero checksum mismatch. Refusing to publish preview."
  exit 2
fi
if [[ "$ACTUAL_FILM_SHA" != "$FILM_SHA" ]]; then
  echo "Approved Hii Film checksum mismatch. Refusing to publish preview."
  exit 2
fi
if [[ "$ACTUAL_MOBILE_FILM_SHA" != "$MOBILE_FILM_SHA" ]]; then
  echo "Approved mobile Hii Film checksum mismatch. Refusing to publish preview."
  exit 2
fi

test "$(stat -c%s "$OUT/media/hii-hero-front-door-approved.mp4")" -gt 2000000
test "$(stat -c%s "$OUT/media/hii-film-approved-web-1080p.mp4")" -gt 15000000
test "$(stat -c%s "$OUT/media/hii-film-mobile-vertical.mp4")" -gt 30000000

echo "Hii restart front door verified. Approved desktop and mobile media staged."
