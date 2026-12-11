#!/bin/sh
# 版0.5 の「検査役の筋から採ったもの」の出力の列の元（自分で回す確かめ）。使い方：sh out5/evid5.sh > out5/evid5.txt（draft の下で）
cd "$(dirname "$0")/.."
R=../../..
echo "## J1 X5o と今の地図の hitW（SUMMARY3、seed 6）"
for s in s214 s45 s65 s79; do a=$(grep "^SUMMARY3" out4/Q_X5o_KO2_$s.txt | grep -o '"hitW":[0-9]*'); b=$(grep "^SUMMARY3" out4/P_KO2_${s}_so6.txt | grep -o '"hitW":[0-9]*'); echo "$s X5o $a 今の地図 $b"; done
echo "## J1 港南5丁目の世界の数（out4/table4.md 88〜97行）"
sed -n 88,97p out4/table4.md | grep -o "港南5 [0-9]*" | tr '\n' ' '; echo
echo "## J2・J3 ⑪k の線3（out5/kline5.md の頭）"
sed -n 3p out5/kline5.md
echo "## J4 羽田空港の駅の名（tokyo23.js）"
grep -o '"name":"羽田空港[^"]*"' $R/js/data/tokyo23.js | sort -u
echo "## J5 stations-build.py の 208・216・272行"
sed -n 208p $R/tools/stations-build.py; sed -n 216p $R/tools/stations-build.py; sed -n 272p $R/tools/stations-build.py | cut -c1-120
echo "## J5 ADD1 の kojo.bigStore の行"
grep -n 'kojo.bigStore` s（K3）' $R/docs/CODEX-TASK-stationmap-sim-2-ADD1.md | cut -c1-60
echo "## J9 計画書の位置の行"
sed -n '6,$p' out5/j9check.txt | grep "位"
echo "## Q9 grep の確かめ（試しの写し）"
echo "旧（'X5' のあとに語の境）: $(grep -c -E "'X5'\b" out4/stations-build-x4.py)  新 引用符: $(grep -c -E "[\"'](P2b|P3|P1|X5)[\"']" out4/stations-build-x4.py)  新 引数: $(grep -c -E -- "--exclude|--replace|--ffall|--xreport" out4/stations-build-x4.py)"
echo "## 再現（out5/repro.txt の『違う』の数）"
grep -c "違う" out5/repro.txt
