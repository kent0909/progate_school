#!/bin/sh
# 版0.5 の試し（設計の担当、12/8）。計画は ../PLAN.md 11章（この台本と out5/ の出力より前にコミットした：0ab3c2b）。正本ではない。
# 1行＝名 SEEDOFF 環境変数 JSON。順は PLAN.md 11.3（Z → A の上の端 → A の中 → A の下の端）。B（組み合わせ）は run5b.sh（A の上の端のあとに 11.4 で決める）。
# 出力が既にある組は回し直さない（止まっても続きから回せる）。
set -e
cd "$(dirname "$0")"; O=$(pwd)
G='"lamMul":1,"entryDelay":2,"calMode":"map","whiteSpace":1'
KO2=',"kojo":{"set":"R1","K1":{"mC":1.93,"c":0.27},"void":{"e":0.5},"big":1.32,"night":0.5}'
sp() { case $1 in s214) echo '' ;; s45) echo '"tierSpan":4.5,' ;; s65) echo '"tierSpan":6.5,' ;; s79) echo '"tierSpan":7.9,' ;; esac; }
SPANS="s214 s45 s65 s79"; SEEDS="6 18 30 42 54"
J="$O/jobs5.txt"; : > "$J"
job() { echo "$1 $2 $3 {$4}" >> "$J"; }
# Z 確かめ
for s in s79 s214; do job "Z_K0_$s" 6 DAYNULL1=1 "$(sp $s)$G"; job "Z_KO2_$s" 6 DAYNULL1=1 "$(sp $s)$G$KO2"; done
# A：m1〜m10 × 3点（点の名 hi・mid・lo）
pt() { # $1 案 $2 点 → over.mix の中身
  case "$1.$2" in
  m1.lo) echo '"m1":{"mC":1.0}' ;; m1.mid) echo '"m1":{"mC":1.465}' ;; m1.hi) echo '"m1":{"mC":1.93}' ;;
  m2.lo) echo '"m2":{"b":0.1}' ;; m2.mid) echo '"m2":{"b":0.25}' ;; m2.hi) echo '"m2":{"b":0.4}' ;;
  m3.lo) echo '"m3":{"r":1.2}' ;; m3.mid) echo '"m3":{"r":1.35}' ;; m3.hi) echo '"m3":{"r":1.5}' ;;
  m4.lo) echo '"m4":{"r":0.9}' ;; m4.mid) echo '"m4":{"r":0.7}' ;; m4.hi) echo '"m4":{"r":0.5}' ;;
  m5.lo) echo '"m5":{"s":1.0}' ;; m5.mid) echo '"m5":{"s":0.8}' ;; m5.hi) echo '"m5":{"s":0.6}' ;;
  m6.lo) echo '"m6":{"w":0.33}' ;; m6.mid) echo '"m6":{"w":0.67}' ;; m6.hi) echo '"m6":{"w":1.0}' ;;
  m7.lo) echo '"m7":{"e":1}' ;; m7.mid) echo '"m7":{"e":0.5}' ;; m7.hi) echo '"m7":{"e":0}' ;;
  m8.lo) echo '"m8":{"k":0.5}' ;; m8.mid) echo '"m8":{"k":0.75}' ;; m8.hi) echo '"m8":{"k":1.0}' ;;
  m9.lo) echo '"m9":{"k":0.5}' ;; m9.mid) echo '"m9":{"k":0.75}' ;; m9.hi) echo '"m9":{"k":1.0}' ;;
  m10.lo) echo '"m10":{"ret":[1.2,0.85]}' ;; m10.mid) echo '"m10":{"ret":[1.35,0.775]}' ;; m10.hi) echo '"m10":{"ret":[1.5,0.7]}' ;;
  esac; }
# 「強さ」の向き：hi＝M に有利な端（m4 は家賃 0.5、m5 は小さい 0.6、m7 は参入 0）。lo＝反対の端
for p in hi mid lo; do for m in m1 m2 m3 m4 m5 m6 m7 m8 m9 m10; do for s in $SPANS; do for so in $SEEDS; do
  job "A_${m}_${p}_${s}_so$so" $so DAYNULL1=1 "$(sp $s)$G$KO2,\"mix\":{$(pt $m $p)}"; done; done; done; done
wc -l < "$J" > "$O/jobs5.count"
xargs -d '\n' -P 4 -n 1 sh -c 'set -f; set -- $0; [ -s "'"$O"'/$1.txt" ] && grep -q "^SUMMARY5" "'"$O"'/$1.txt" && exit 0; E=""; [ "$3" != "-" ] && E=$(echo "$3" | tr "," " "); env SEEDOFF=$2 $E node allk5.js 12 "$4" > "'"$O"'/$1.tmp" 2>"'"$O"'/$1.err" && mv "'"$O"'/$1.tmp" "'"$O"'/$1.txt"' < "$J"
echo "全部終わった $(date -u +%FT%TZ)" > "$O/run5.done"
