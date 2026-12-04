#!/bin/sh
# 論証の検査役（版0.4 の検査、12/4）の回し。台本 allk4r.js（out4/allk4.js の写し＋WVAR）。出力 out/。くじごとの JSON は DRAWS（コミットしない場所）に。
# 1行＝名 SEEDOFF 環境変数 JSON。置き値は out4/run4.sh の KO2 と同じ（n だけ・WVAR だけ変える）。
set -e
cd "$(dirname "$0")"; O=$(pwd)/out; DRAWS=${DRAWS:-/tmp/claude-0/s/942484862789/scratchpad/draws}; mkdir -p "$DRAWS"
G='"lamMul":1,"entryDelay":2,"calMode":"map","whiteSpace":1'
ko2() { echo ",\"kojo\":{\"set\":\"R1\",\"K1\":{\"mC\":1.93,\"c\":0.27},\"void\":{\"e\":0.5},\"big\":1.32,\"night\":${1:-0.5}}"; }
sp() { case $1 in s214) echo '' ;; s45) echo '"tierSpan":4.5,' ;; s65) echo '"tierSpan":6.5,' ;; s79) echo '"tierSpan":7.9,' ;; esac; }
J="$O/jobs.txt"; : > "$J"
job() { echo "$1 $2 $3 {$4}" >> "$J"; }
# Z 写しの確かめ（out4/P_KO2_s79_so6 と SUMMARY・SUMMARY3・SUMMARY4 が同じになるはず）
job Z_KO2_s79_so6 6 DAYNULL1=1 "$(sp s79)$G$(ko2)"
# a n を刻む（seed 6、4つの段の比）
for n in 0.30 0.35 0.40 0.45; do for s in s214 s45 s65 s79; do job "A_n${n#0.}_$s" 6 DAYNULL1=1 "$(sp $s)$G$(ko2 $n)"; done; done
# i KO2 のくじを保存（seed 18〜54。seed 6 は out4/X1_KO2_*.draws.json）
for so in 18 30 42 54; do for s in s214 s79; do job "I_KO2_${s}_so$so" $so "DAYNULL1=1,SAVE=$DRAWS/I_KO2_${s}_so$so.json" "$(sp $s)$G$(ko2)"; done; done
# b 世界ごとに湾岸の働き手（K1・K5）を揺らす（平均は1）
for w in 0.5 1.0; do for s in s214 s79; do job "B_w${w#*.}${w%.*}_$s" 6 "DAYNULL1=1,WVAR=$w,SAVE=$DRAWS/B_w${w}_$s.json" "$(sp $s)$G$(ko2)"; done; done
wc -l < "$J"
xargs -d '\n' -P 4 -n 1 sh -c 'set -f; set -- $0; [ -s "'"$O"'/$1.txt" ] && exit 0; E=$(echo "$3" | tr "," " "); env SEEDOFF=$2 $E node allk4r.js 12 "$4" > "'"$O"'/$1.tmp" 2>"'"$O"'/$1.err" && mv "'"$O"'/$1.tmp" "'"$O"'/$1.txt"' < "$J"
echo "全部終わった $(date -u +%FT%TZ)" > "$O/run.done"
