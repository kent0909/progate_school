#!/bin/sh
# 版0.4（直しの担当、12/4。PLAN.md 10.3）：X5o・Uo の地図（P2a）を作る。取り直した raw で作り直せるかを、規則なし（元の tokyo23.js）と X5・L の P2a（out3/maps/）とのバイト一致で先に確かめる。
set -e
cd "$(dirname "$0")"; B=$(cd ../../../.. && pwd); M=$(pwd)/maps; O3=$(cd ../out3/maps && pwd); mkdir -p "$M"
python3 stations-build-x4.py --out "$M/none.js" > "$M/none.log"
if cmp "$M/none.js" "$B/js/data/tokyo23.js"; then echo "none：元の tokyo23.js とバイト一致" > "$M/check.txt"; else echo "none：元の tokyo23.js と違う" > "$M/check.txt"; exit 1; fi
mk() { r=$1; p=$2; n=${r}_$p
  python3 stations-build-x4.py --exclude $r --replace $p --out "$M/$n.pass1.js" --xreport "$M/$n.pass1.json" > "$M/$n.pass1.log"
  FOOTFALL_JSON="$M/$n.ff.json" python3 -I "$B/docs/analysis/footfall23-count.py" "$B/research/raw/web/footfall23" "$M/$n.pass1.js" > /dev/null
  python3 stations-build-x4.py --exclude $r --replace $p --ffall "$M/$n.ff.json" --out "$M/$n.js" --xreport "$M/$n.json" > "$M/$n.log"
  rm -f "$M/$n.pass1.js"; }
for r in X5 L; do mk $r P2a; if cmp "$M/${r}_P2a.js" "$O3/${r}_P2a.js"; then echo "${r}_P2a：out3/maps とバイト一致" >> "$M/check.txt"; else echo "${r}_P2a：out3/maps と違う" >> "$M/check.txt"; exit 1; fi; done
for r in X5o Uo; do mk $r P2a; done
rm -f "$M/X5_P2a"* "$M/L_P2a"*  # 確かめのための作り直しは残さない（out3/maps にある）
cat "$M/check.txt"
