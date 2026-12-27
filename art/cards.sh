#!/bin/sh
# Build compact UI previews from the same WebP renders as the map.
set -eu
cd "$(dirname "$0")/.."
mkdir -p web/src/art/cards web/src/art/badges
if [ "$#" -eq 0 ]; then set -- web/src/art/[a-z]*.webp; fi
for source do
  name=$(basename "$source")
  case "$name" in
    crew.webp|crew-alert.webp)
      # 3x2 atlas, 96 px per portrait for the top bar and mission brief.
      convert "$source" -resize 288x192 -strip -quality 90 "web/src/art/badges/portrait${name#crew}"
      ;;
    *) convert "$source" -resize 576x384 -strip -quality 87 "web/src/art/cards/$name" ;;
  esac
done
