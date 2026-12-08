#!/bin/sh
# 1本を回す（run6.sh の xargs から呼ぶ）。$1 名 $2 SEEDOFF $3 環境（KEY=VAL をカンマで。- はなし）$4 置き値の JSON
# 出力が既にあれば回さない。CACHE・CALFIX の保存がまだなければ、できるまで待つ（保存を書く組の .txt ができたら完成）。
set -f
O=$(cd "$(dirname "$0")" && pwd)
N=$1; SO=$2; E=$3; J=$4
[ -s "$O/$N.txt" ] && grep -q "^SUMMARY6" "$O/$N.txt" && exit 0
EV=""; [ "$E" != "-" ] && EV=$(echo "$E" | tr "," " ")
for kv in $EV; do case $kv in CALFIX=*|CACHE=*) f=${kv#*=}; t="$O/$(basename "$f" .json).txt"; while [ ! -s "$t" ] || [ ! -s "$f" ]; do sleep 20; done ;; esac; done
cd "$O"
env SEEDOFF=$SO $EV node allk6.js 12 "$J" > "$O/$N.tmp" 2>"$O/$N.err" && mv "$O/$N.tmp" "$O/$N.txt"
[ -s "$O/$N.err" ] || rm -f "$O/$N.err"
