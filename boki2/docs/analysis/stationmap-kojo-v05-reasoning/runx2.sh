#!/bin/sh
# 論証の検査（版0.5）の追加の試し その2（runx.sh が終わってから回す）。呼び方は out5/run5.sh と同じ。
#   X_Mrec_KO2 … M のうち駅が食い違う9か所だけ、駅と歩きを元の記録にした地図（mk-mrec.js の出力。大きいのでコミットしない。
#                 作り直し：node mk-mrec.js > <どこか>/tokyo23-Mrec.js。TOKYO23 で渡す）で、KO2 だけ（M の仕組みなし）
#   X_Mrec_m8lo … 同じ地図で KO2＋m8 下（k 0.5）
set -e
cd "$(dirname "$0")"; O=$(pwd)/out; A=$(cd ../stationmap-kojo-draft/out5 && pwd)
MAP=${MAP:?地図のパスを MAP で渡す}
until [ -f "$O/runx.done" ]; do sleep 30; done
G='"lamMul":1,"entryDelay":2,"calMode":"map","whiteSpace":1'
KO2=',"kojo":{"set":"R1","K1":{"mC":1.93,"c":0.27},"void":{"e":0.5},"big":1.32,"night":0.5}'
sp() { case $1 in s214) echo '' ;; s45) echo '"tierSpan":4.5,' ;; s65) echo '"tierSpan":6.5,' ;; s79) echo '"tierSpan":7.9,' ;; esac; }
SPANS="s214 s45 s65 s79"; SEEDS="6 18 30 42 54"
J="$O/jobsx2.txt"; : > "$J"
job() { for s in $SPANS; do for so in $SEEDS; do echo "$1_${s}_so$so $so DAYNULL1=1,TOKYO23=$MAP {$(sp $s)$G$KO2$2}" >> "$J"; done; done; }
job X_Mrec_KO2 ''
job X_Mrec_m8lo ',"mix":{"m8":{"k":0.5}}'
cd "$A"
xargs -d '\n' -P 4 -n 1 sh -c 'set -f; set -- $0; [ -s "'"$O"'/$1.txt" ] && grep -q "^SUMMARY5" "'"$O"'/$1.txt" && exit 0; E=""; [ "$3" != "-" ] && E=$(echo "$3" | tr "," " "); env SEEDOFF=$2 $E node allk5.js 12 "$4" > "'"$O"'/$1.tmp" 2>"'"$O"'/$1.err" && mv "'"$O"'/$1.tmp" "'"$O"'/$1.txt"' < "$J"
echo "全部終わった $(date -u +%FT%TZ)" > "$O/runx2.done"
