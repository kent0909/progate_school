#!/bin/sh
# 1本を回す（run7.sh の xargs から呼ぶ）。$1 名 $2 SEEDOFF $3 環境（KEY=VAL をカンマで。- はなし）$4 置き値の JSON
# out6/one6.sh の写し。変えた所：SUMMARY7 で終わりを見る・allk7.js を回す・保存の .txt を保存の親のフォルダで探す・pref_*.json（mkjobs7.js が書く）は .txt を待たない。
set -f
O=$(cd "$(dirname "$0")" && pwd)
N=$1; SO=$2; E=$3; J=$4
[ -s "$O/$N.txt" ] && grep -q "^SUMMARY7" "$O/$N.txt" && exit 0
EV=""; [ "$E" != "-" ] && EV=$(echo "$E" | tr "," " ")
for kv in $EV; do case $kv in CALFIX=*|CACHE=*) f=${kv#*=}; case $(basename "$f") in pref_*) t=$f ;; *) t="$(dirname "$(dirname "$f")")/$(basename "$f" .json).txt" ;; esac; while [ ! -s "$t" ] || [ ! -s "$f" ]; do sleep 20; done ;; esac; done
cd "$O"
env SEEDOFF=$SO $EV node allk7.js 12 "$J" > "$O/$N.tmp" 2>"$O/$N.err" && mv "$O/$N.tmp" "$O/$N.txt"
[ -s "$O/$N.err" ] || rm -f "$O/$N.err"
