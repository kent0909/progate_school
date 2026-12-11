#!/bin/sh
# PLAN.md 12.7 の確かめ：CACHE を読んだ数と、読まずに全部回した数（CALFIX だけ）が同じか。F_A_m8_mid_s214_so6 の1組で。
# 並べて回す数を4に保つため、回している間は run6.sh の node を2つ止める（kill -STOP、終わったら -CONT）。
set -f
cd "$(dirname "$0")"; mkdir -p chk
L=$(grep "^F_A_m8_mid_s214_so6 " jobs6.txt)
set -- $L
E1=$(echo "$3" | tr "," " ")
E2=$(echo "$3" | sed 's/,CACHE=[^,]*//' | tr "," " ")
P=$(pgrep -f "node allk6.js" | head -2)
kill -STOP $P
env SEEDOFF=$2 $E1 node allk6.js 12 "$4" > chk/with_cache.txt 2>chk/with_cache.err &
env SEEDOFF=$2 $E2 node allk6.js 12 "$4" > chk/no_cache.txt 2>chk/no_cache.err &
wait
kill -CONT $P
{ echo "# CACHE の確かめ（PLAN.md 12.7）。$(date -u +%FT%TZ) 終わり。組 F_A_m8_mid_s214_so6"
  echo "環境（CACHE あり）：$E1" | sed "s#$(pwd)/##g"
  echo "環境（CACHE なし）：$E2" | sed "s#$(pwd)/##g"
  if cmp -s chk/with_cache.txt chk/no_cache.txt; then echo "全文：同じ（cmp の差 0）"; else echo "全文：違う"; diff chk/with_cache.txt chk/no_cache.txt | head -20; fi
  a=$(sed 's/"cache":true/"cache":X/' chk/with_cache.txt | md5sum); b=$(sed 's/"cache":false/"cache":X/' chk/no_cache.txt | md5sum)
  [ "$a" = "$b" ] && echo "SUMMARY6 の \"cache\" の印（true／false）を除くと：同じ" || echo "SUMMARY6 の \"cache\" の印を除いても：違う"
  echo "行数：$(wc -l < chk/with_cache.txt)・$(wc -l < chk/no_cache.txt)"; } > cachecheck.txt
for f in chk/*.err; do [ -s "$f" ] || rm -f "$f"; done
