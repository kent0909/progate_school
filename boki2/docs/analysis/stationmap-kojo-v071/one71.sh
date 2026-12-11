#!/bin/sh
# one71.sh — 1本を回す（run71.sh の xargs から）。$1 名 $2 SEEDOFF $3 環境（KEY=VAL をカンマで）$4 置き値の JSON
# out7/one7.sh の写し。変えた所：出力を out71/ に書く・out7/allk7.js を読むだけで呼ぶ・CALFIX/CACHE を待つ所を外した（14章の組は保存を読まない）
set -f
D=$(cd "$(dirname "$0")" && pwd); O="$D/out71"
N=$1; SO=$2; E=$3; J=$4
[ -s "$O/$N.txt" ] && grep -q "^SUMMARY7" "$O/$N.txt" && exit 0
EV=$(echo "$E" | tr "," " ")
env SEEDOFF=$SO $EV node "$D/../stationmap-kojo-draft/out7/allk7.js" 12 "$J" > "$O/$N.tmp" 2>"$O/$N.err" && mv "$O/$N.tmp" "$O/$N.txt"
[ -s "$O/$N.err" ] || rm -f "$O/$N.err"
