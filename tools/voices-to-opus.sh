#!/bin/bash
# Μία φορά: μετατρέπει τα υπάρχοντα mp3 της φωνής σε Opus 12 kbps (.ogg), σβήνει τα mp3 και ξαναγράφει τα index.js.
# Τρέχει ΜΟΝΟ όταν δεν τρέχει το make-voices.js. Η σιωπή κόβεται μόνο στην αρχή και στο τέλος (ίδια ρύθμιση με το make-voices.js).
set -e
cd "$(dirname "$0")/.."
pgrep -f "node make-voices.js" >/dev/null && { echo "τρέχει το make-voices.js — περίμενε να τελειώσει"; exit 1; }
AF='silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur=0.15'
for dir in voices/*/; do
  ls "$dir"*.mp3 >/dev/null 2>&1 || continue
  ls "$dir"*.mp3 | xargs -P 8 -I{} sh -c 'f="{}"; o="${f%.mp3}.ogg"; ffmpeg -v error -y -i "$f" -af "$0" -ac 1 -c:a libopus -b:a 12k -application voip "$o" && rm "$f"' "$AF"
  pack=$(basename "$dir")
  list=$(ls "$dir"*.ogg | xargs -n1 basename | sed 's/\.ogg$//' | sort | tr '\n' ' ' | sed 's/ $//')
  printf "Voice.add('voices/%s/', '%s', '.ogg');\n" "$pack" "$list" > "$dir/index.js"
  echo "$pack: $(ls "$dir"*.ogg | wc -l) αρχεία, $(du -sh "$dir" | cut -f1)"
done
