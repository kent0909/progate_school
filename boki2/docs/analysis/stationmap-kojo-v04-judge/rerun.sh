#!/bin/sh
# 判定役の回し直し。picks.txt の組を jobs4.txt の行のとおりに回し、出力を $1（作業の場所）に置き、out4 の元の出力と cmp する
set -e
D=$(cd "$(dirname "$0")" && pwd); O=$(cd "$D/../stationmap-kojo-draft/out4" && pwd); W=${1:?outdir}; mkdir -p "$W"
cd "$O"
for n in $(cat "$D/picks.txt"); do grep "^$n " jobs4.txt; done | xargs -d '\n' -P 4 -n 1 sh -c 'set -f; set -- $0; E=""; [ "$3" != "-" ] && E=$(echo "$3" | tr "," " "); env SEEDOFF=$2 $E node allk4.js 12 "$4" > "'"$W"'/$1.txt" 2>"'"$W"'/$1.err"'
for n in $(cat "$D/picks.txt"); do if cmp -s "$W/$n.txt" "$O/$n.txt"; then echo "$n バイト一致 $(wc -c < "$W/$n.txt")"; else echo "$n 違う"; fi; done
