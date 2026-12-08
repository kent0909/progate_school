#!/bin/sh
# 論証の検査（版0.5）の追加の試し。台本は draft の out5/allk5.js をそのまま使う（書き換えない・写さない）。
# 呼び方は out5/run5.sh・run5b.sh と同じ（DAYNULL1=1・K12・γ・KO2・SEEDOFF）。出力は ./out/ にだけ書く。
# 組（B 章の「落ちている案」のうち、allk5.js の引数だけで試せるもの）：
#   X_m8_k0625 / X_m8_k0875 … m8 の3点の間の細かい点（V-D の「脆い」の確かめ）
#   X_m4hi_m8lo             … 2つ組で強さを下げた点（家賃 ×0.5＋住む人 k 0.5。押し出しの小さい形）
#   X_m4hi_m7hi             … 押し出しの小さい2案を上の端で組む（版0.5 は m4＋m7 を中の点だけ回した）
set -e
cd "$(dirname "$0")"; O=$(pwd)/out; A=$(cd ../stationmap-kojo-draft/out5 && pwd)
G='"lamMul":1,"entryDelay":2,"calMode":"map","whiteSpace":1'
KO2=',"kojo":{"set":"R1","K1":{"mC":1.93,"c":0.27},"void":{"e":0.5},"big":1.32,"night":0.5}'
sp() { case $1 in s214) echo '' ;; s45) echo '"tierSpan":4.5,' ;; s65) echo '"tierSpan":6.5,' ;; s79) echo '"tierSpan":7.9,' ;; esac; }
SPANS="s214 s45 s65 s79"; SEEDS="6 18 30 42 54"
J="$O/jobsx.txt"; : > "$J"
job() { for s in $SPANS; do for so in $SEEDS; do echo "$1_${s}_so$so $so DAYNULL1=1 {$(sp $s)$G$KO2,\"mix\":{$2}}" >> "$J"; done; done; }
echo "R_m8_mid_s79_so6 6 DAYNULL1=1 {$(sp s79)$G$KO2,\"mix\":{\"m8\":{\"k\":0.75}}}" >> "$J"  # 再現：out5/A_m8_mid_s79_so6 と同じ呼び方
job X_m8_k0625 '"m8":{"k":0.625}'
job X_m8_k0875 '"m8":{"k":0.875}'
job X_m4hi_m8lo '"m4":{"r":0.5},"m8":{"k":0.5}'
job X_m4hi_m7hi '"m4":{"r":0.5},"m7":{"e":0}'
cd "$A"
xargs -d '\n' -P 4 -n 1 sh -c 'set -f; set -- $0; [ -s "'"$O"'/$1.txt" ] && grep -q "^SUMMARY5" "'"$O"'/$1.txt" && exit 0; E=""; [ "$3" != "-" ] && E=$(echo "$3" | tr "," " "); env SEEDOFF=$2 $E node allk5.js 12 "$4" > "'"$O"'/$1.tmp" 2>"'"$O"'/$1.err" && mv "'"$O"'/$1.tmp" "'"$O"'/$1.txt"' < "$J"
echo "全部終わった $(date -u +%FT%TZ)" > "$O/runx.done"
