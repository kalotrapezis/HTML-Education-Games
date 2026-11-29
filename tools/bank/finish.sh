#!/bin/bash
# Merge finished generated files into the bank, add new files to the manifest, move them to done/.
# Usage: finish.sh job [job ...]     e.g. finish.sh giortes-a pliroforiki-b
S=/home/teo/Έγγραφα/Claude/Coding/htmlGames/tools/bank
R="/home/teo/Έγγραφα/Claude/Coding/htmlGames"
for j in "$@"; do
  g="$S/gen/$j.js"; b="$R/bank/$j.js"
  [ -f "$g" ] || { echo "$j: no output"; continue; }
  node "$S/check.js" "$g"
  node "$S/merge.js" "$b" "$g" || { echo "$j: MERGE FAILED"; continue; }
  if ! grep -q "\"$j.js\"" "$R/bank/manifest.js"; then
    # append before the closing ] of files (last "…js" line gets a comma)
    python3 -I - "$R/bank/manifest.js" "$j.js" <<'EOF'
import sys,re
p,f=sys.argv[1],sys.argv[2]; t=open(p,encoding='utf-8').read()
t2=re.sub(r'("[\w-]+\.js")\n(\s*)\]\n\};\s*$', lambda m: f'{m.group(1)},\n{m.group(2)}  "{f}"\n{m.group(2)}]\n}};\n', t)
assert t2!=t, 'manifest pattern'
open(p,'w',encoding='utf-8').write(t2)
EOF
  fi
  mv "$g" "$S/done/$j.js"
done
node -e 'global.window={};require(process.argv[1]);console.log("manifest files:",window.QUIZ_MANIFEST.files.length)' "$R/bank/manifest.js"
