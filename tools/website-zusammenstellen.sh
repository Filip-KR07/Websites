#!/bin/sh
# Stellt die Website zum Veröffentlichen zusammen: nur, was öffentlich sein soll.
# Aufruf: sh tools/website-zusammenstellen.sh _site
set -eu
ziel="${1:-_site}"
mkdir -p "$ziel/assets/bestellung"
ziel="$(cd "$ziel" && pwd)"
cd "$(dirname "$0")/.."
cp index.html bestellen.html bezahlen.html widerrufen.html impressum.html datenschutz.html agb.html 404.html \
   favicon.svg site.webmanifest robots.txt sitemap.xml CNAME "$ziel/"
cp -R assets/site "$ziel/assets/"
cp -R entwurf "$ziel/"
cp assets/bestellung/config.js assets/bestellung/bestellung.js "$ziel/assets/bestellung/"
for b in macchia eisenblau ponyhof stehauf hellwach minus-zwoelf punze optik-fernweh; do
  mkdir -p "$ziel/beispiele/$b"
  cp beispiele/$b/index.html beispiele/$b/*.css beispiele/$b/*.js "$ziel/beispiele/$b/"
  cp -R "beispiele/$b/img" "$ziel/beispiele/$b/"
done
echo "Fertig: $(find "$ziel" -type f | wc -l | tr -d ' ') Dateien in $ziel"
