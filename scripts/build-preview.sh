#!/bin/sh
# Builds an offline preview of the site (no server needed) into the folder given as $1.
set -e
OUT="$1"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
FLAGS="id pe bd at se pl gl ru nl lu ee cz bg de am ua fi dk fr ma ps ng lv hu bw ae td ga sl ne ci ml ye th co it ie cr ch gh dz mg ro gn be tt tr sr no cd bf tn sy qa mk kp jm sn mr lt jp gb ca cn us is gr cl cu za il"
rm -rf "$OUT" && mkdir -p "$OUT"
cp -R "$ROOT/public/." "$OUT/"
LIST=$(echo $FLAGS | sed 's/\([a-z][a-z]\)/"\1"/g; s/ /, /g')
printf 'export const PREVIEW = true;\nexport const FLAG_SET = [%s];\n' "$LIST" > "$OUT/js/config.js"
cp "$ROOT/scripts/preview-api.js" "$OUT/js/preview-api.js"
cp "$ROOT/netlify/data/answers.mjs" "$OUT/js/answers-data.js"
sed -e 's#"../data/answers.mjs"#"./answers-data.js"#' -e 's#"../../public/js/match.js"#"./match.js"#' "$ROOT/netlify/lib/answers.mjs" > "$OUT/js/answers.js"
# Smaller preview: a set of simple flags, and the 3D globe library from its CDN.
rm -rf "$OUT/flags" "$OUT/vendor" && mkdir "$OUT/flags"
for f in $FLAGS; do cp "$ROOT/public/flags/$f.svg" "$OUT/flags/"; done
sed -i 's#<script src="vendor/globe.gl.min.js"></script>#<script src="https://cdn.jsdelivr.net/npm/globe.gl@2.46.2/dist/globe.gl.min.js"></script>#' "$OUT/globe.html"
echo "Preview built in $OUT"
