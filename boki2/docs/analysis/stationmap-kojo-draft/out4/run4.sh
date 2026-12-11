#!/bin/sh
# 版0.4 の試し（直しの担当、12/4）。計画は ../PLAN.md 10章（この台本と out4/ の出力より前に書いた）。正本ではない。
# 台本 allk4.js（allk3.js の写し＋R1 の線の cut＋SUMMARY4）。地図は mk-maps4.sh（X5o・Uo）と ../out3/maps（ほかの7つ）。
# 1行＝名 SEEDOFF 環境変数 JSON。順は PLAN.md 10.4（P → R → S → T0 → T → U → V → Q）。出力が既にある組は回し直さない。
set -e
cd "$(dirname "$0")"; O=$(pwd); M4=$O/maps; M3=$(cd ../out3/maps && pwd)
G='"lamMul":1,"entryDelay":2,"calMode":"map","whiteSpace":1'
KM='"K1":{"mC":1.93,"c":0.27}'; KH='"K1":{"mC":2.54,"c":0.27}'; V='"void":{"e":0.5}'; B='"big":1.32'
ko2() { echo ",\"kojo\":{\"set\":\"R1\",$KM,$V,$B,\"night\":${1:-0.5}${2}}"; }
sp() { case $1 in s214) echo '' ;; s45) echo '"tierSpan":4.5,' ;; s65) echo '"tierSpan":6.5,' ;; s79) echo '"tierSpan":7.9,' ;; esac; }
SPANS="s214 s45 s65 s79"; SEEDS="6 18 30 42 54"
J="$O/jobs4.txt"; : > "$J"
job() { echo "$1 $2 $3 {$4}" >> "$J"; }
# P 今の地図の20列
for s in $SPANS; do for so in $SEEDS; do
  job "P_K0_${s}_so$so" $so DAYNULL1=1 "$(sp $s)$G"
  job "P_KO2_${s}_so$so" $so DAYNULL1=1 "$(sp $s)$G$(ko2)"
  job "P_KO2T_${s}_so$so" $so DAYNULL1=1,KTFLAT=1 "$(sp $s)$G$(ko2)"; done; done
# R 1つずつ抜く
for s in s79 s214; do
  job "R_noK1_$s" 6 DAYNULL1=1 "$(sp $s)$G,\"kojo\":{\"set\":\"R1\",$V,$B}"
  job "R_noK2_$s" 6 DAYNULL1=1 "$(sp $s)$G,\"kojo\":{\"set\":\"R1\",$KM,$B,\"night\":0.5}"
  job "R_noK3h_$s" 6 DAYNULL1=1 "$(sp $s)$G,\"kojo\":{\"set\":\"R1\",$KH,$V,\"night\":0.5}"
  job "R_noK3m_$s" 6 DAYNULL1=1 "$(sp $s)$G,\"kojo\":{\"set\":\"R1\",$KM,$V,\"night\":0.5}"
  job "R_noK5_$s" 6 DAYNULL1=1 "$(sp $s)$G,\"kojo\":{\"set\":\"R1\",$KM,$V,$B}"; done
# S n の幅
for n in 0.25 0.375; do for s in $SPANS; do job "S_n${n#0.}_$s" 6 DAYNULL1=1 "$(sp $s)$G$(ko2 $n)"; done; done
# T0 基準（K0 で capLunch）
for c in 0.40 0.50; do for s in s79 s214; do job "T0_K0_cap${c#0.}_$s" 6 DAYNULL1=1 "$(sp $s)\"capLunch\":$c,$G"; done; done
# T n×capLunch
for n in 0.25 0.375 0.5; do for c in 0.40 0.45 0.50; do for s in s79 s214; do job "T_n${n#0.}_cap${c#0.}_$s" 6 DAYNULL1=1 "$(sp $s)\"capLunch\":$c,$G$(ko2 $n)"; done; done; done
# U c・e・s の両端（n 0.5）
for s in s79 s214; do
  job "U_c50_$s" 6 DAYNULL1=1 "$(sp $s)$G,\"kojo\":{\"set\":\"R1\",\"K1\":{\"mC\":1.93,\"c\":0.5},$V,$B,\"night\":0.5}"
  job "U_e0_$s" 6 DAYNULL1=1 "$(sp $s)$G,\"kojo\":{\"set\":\"R1\",$KM,\"void\":{\"e\":0},$B,\"night\":0.5}"
  job "U_e1_$s" 6 DAYNULL1=1 "$(sp $s)$G,\"kojo\":{\"set\":\"R1\",$KM,\"void\":{\"e\":1},$B,\"night\":0.5}"
  job "U_s100_$s" 6 DAYNULL1=1 "$(sp $s)$G,\"kojo\":{\"set\":\"R1\",$KM,$V,\"big\":1.0,\"night\":0.5}"
  job "U_s159_$s" 6 DAYNULL1=1 "$(sp $s)$G,\"kojo\":{\"set\":\"R1\",$KM,$V,\"big\":1.59,\"night\":0.5}"; done
# V R1 の線
for d in 0.70 0.76 0.80 0.84; do for s in s79 s214; do job "V_d${d#0.}_$s" 6 DAYNULL1=1 "$(sp $s)$G$(ko2 0.5 ",\"cut\":{\"dayCut\":$d}")"; done; done
# Q 入れ替えた地図（P2a）
for m in X1 X2 X2b X3 X4 X5o L A Uo; do case $m in X5o|Uo) MP=$M4/${m}_P2a.js ;; *) MP=$M3/${m}_P2a.js ;; esac
  for k in K0 KO2; do for s in $SPANS; do if [ $k = K0 ]; then job "Q_${m}_K0_$s" 6 "DAYNULL1=1,TOKYO23=$MP" "$(sp $s)$G"; else job "Q_${m}_KO2_$s" 6 "DAYNULL1=1,TOKYO23=$MP" "$(sp $s)$G$(ko2)"; fi; done; done; done
wc -l < "$J" > "$O/jobs4.count"
xargs -d '\n' -P 4 -n 1 sh -c 'set -f; set -- $0; [ -s "'"$O"'/$1.txt" ] && grep -q "^SUMMARY4" "'"$O"'/$1.txt" && exit 0; E=""; [ "$3" != "-" ] && E=$(echo "$3" | tr "," " "); env SEEDOFF=$2 $E node allk4.js 12 "$4" > "'"$O"'/$1.tmp" 2>"'"$O"'/$1.err" && mv "'"$O"'/$1.tmp" "'"$O"'/$1.txt"' < "$J"
grep -h "^SUMMARY" "$O"/[A-Z]_*.txt "$O"/[A-Z][0-9]_*.txt 2>/dev/null > "$O/summary4.txt" || true
echo "全部終わった $(date -u +%FT%TZ)" > "$O/run4.done"
