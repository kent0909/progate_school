#!/bin/sh
# 版0.5 の B 群（組み合わせ）。組は PLAN-after.md 11.B（回す前に書いた）。run5.sh が終わってから回す。
set -e
cd "$(dirname "$0")"; O=$(pwd)
until [ -f "$O/run5.done" ]; do sleep 60; done
G='"lamMul":1,"entryDelay":2,"calMode":"map","whiteSpace":1'
KO2=',"kojo":{"set":"R1","K1":{"mC":1.93,"c":0.27},"void":{"e":0.5},"big":1.32,"night":0.5}'
sp() { case $1 in s214) echo '' ;; s45) echo '"tierSpan":4.5,' ;; s65) echo '"tierSpan":6.5,' ;; s79) echo '"tierSpan":7.9,' ;; esac; }
SPANS="s214 s45 s65 s79"; SEEDS="6 18 30 42 54"
mid() { case $1 in m1) echo '"m1":{"mC":1.465}' ;; m2) echo '"m2":{"b":0.25}' ;; m4) echo '"m4":{"r":0.7}' ;; m7) echo '"m7":{"e":0.5}' ;; m8) echo '"m8":{"k":0.75}' ;; m9) echo '"m9":{"k":0.75}' ;; esac; }
hi() { case $1 in m1) echo '"m1":{"mC":1.93}' ;; m2) echo '"m2":{"b":0.4}' ;; m4) echo '"m4":{"r":0.5}' ;; m7) echo '"m7":{"e":0}' ;; m8) echo '"m8":{"k":1.0}' ;; m9) echo '"m9":{"k":1.0}' ;; esac; }
EFF="m1 m2 m4 m7 m8 m9"
J="$O/jobs5b.txt"; : > "$J"
job() { for s in $SPANS; do for so in $SEEDS; do echo "$1_${s}_so$so $so DAYNULL1=1 {$(sp $s)$G$KO2,\"mix\":{$2}}" >> "$J"; done; done; }
all() { f=$1; x=""; for m in $EFF; do x="$x${x:+,}$($f $m)"; done; echo "$x"; }
job B_all_mid "$(all mid)"
job B_all_hi "$(all hi)"
set -- $EFF
for a in $EFF; do for b in $EFF; do
  [ "$a" \< "$b" ] || continue
  case "$a$b" in m1m2|m1m4|m1m7|m1m8|m1m9|m2m4|m2m7|m2m8|m2m9|m4m7|m4m8|m4m9|m7m8|m7m9|m8m9) job "B_${a}${b}_mid" "$(mid $a),$(mid $b)" ;; esac
done; done
xargs -d '\n' -P 4 -n 1 sh -c 'set -f; set -- $0; [ -s "'"$O"'/$1.txt" ] && grep -q "^SUMMARY5" "'"$O"'/$1.txt" && exit 0; E=""; [ "$3" != "-" ] && E=$(echo "$3" | tr "," " "); env SEEDOFF=$2 $E node allk5.js 12 "$4" > "'"$O"'/$1.tmp" 2>"'"$O"'/$1.err" && mv "'"$O"'/$1.tmp" "'"$O"'/$1.txt"' < "$J"
echo "全部終わった $(date -u +%FT%TZ)" > "$O/run5b.done"
