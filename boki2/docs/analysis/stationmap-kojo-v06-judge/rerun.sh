#!/bin/sh
# 判定役の回し直し（6本を同時に回した。2026-12-09 13:01〜13:04 UTC、rerun/times.txt）：picked.tsv の各行を out6/one6.sh と同じ形（env SEEDOFF=<so> <環境> node allk6.js 12 '<置き値>'）で回し、出力は rerun/ へ
set -f
J=$(cd "$(dirname "$0")" && pwd)
O=$J/../stationmap-kojo-draft/out6
cd "$O"
while IFS="$(printf '\t')" read -r k N SO E JS; do
  echo "$N $SO $E" 
  EV=$(echo "$E" | tr "," " ")
  ( start=$(date -u +%FT%TZ); env SEEDOFF=$SO $EV node allk6.js 12 "$JS" > "$J/rerun/$N.txt" 2> "$J/rerun/$N.err"; echo "$N start=$start end=$(date -u +%FT%TZ) exit=$?" >> "$J/rerun/times.txt" ) &
done < "$J/rerun/picked.tsv"
wait
