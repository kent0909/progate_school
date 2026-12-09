#!/bin/sh
# 1本を回す（runx.sh の xargs から呼ぶ。draft/out6/one6.sh と同じ回し方。台本は ./allk6r.js、出力は ./out/）。$1 名 $2 SEEDOFF $3 環境（KEY=VAL をカンマで）$4 置き値の JSON
set -f
D=$(cd "$(dirname "$0")" && pwd); O="$D/out"
N=$1; SO=$2; E=$3; J=$4
[ -s "$O/$N.txt" ] && grep -q "^SUMMARY6" "$O/$N.txt" && exit 0
EV=""; [ "$E" != "-" ] && EV=$(echo "$E" | tr "," " ")
cd "$D"
env SEEDOFF=$SO $EV node allk6r.js 12 "$J" > "$O/$N.tmp" 2>"$O/$N.err" && mv "$O/$N.tmp" "$O/$N.txt"
[ -s "$O/$N.err" ] || rm -f "$O/$N.err"
