#!/bin/bash
# Unzip student books (Vivlio-Mathiti + Anthologio) from finished grade packages and extract text.
# Incomplete zips fail `unzip -l` (central directory is at the end) and are skipped.
B="/home/teo/Έγγραφα/Claude/Coding/htmlGames/Books/Mathiti"
T="/home/teo/Έγγραφα/Claude/Coding/htmlGames/tools/bank/txt"
declare -A G=([K01]=a [K02]=b [K03]=g [K04]=d [K05]=e [K06]=st)
for k in K01 K02 K03 K04 K05 K06; do
  z="$B/zip/$k.zip"; g=${G[$k]}
  [ -f "$T/$g/.done" ] && continue
  unzip -l "$z" >/dev/null 2>&1 || { echo "$k: not ready"; continue; }
  mkdir -p "$B/$g" "$T/$g"
  unzip -o -q -j "$z" '*Vivlio-Mathiti*.pdf' '*Anthologio*.pdf' -d "$B/$g"
  for p in "$B/$g"/*.pdf; do
    n=$(basename "$p" .pdf)
    pdftotext -layout "$p" - 2>/dev/null | sed 's/  */ /g' | grep -v '^\s*$' > "$T/$g/$n.txt"
  done
  touch "$T/$g/.done"; echo "$k -> $g: $(ls "$T/$g" | wc -l) books"
done
