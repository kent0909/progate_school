#!/bin/sh
# 判定役：X5o_P2a の地図を mk-maps4.sh と同じ手順で作業の場所（$1）に作り直し、out4/maps/X5o_P2a.js と cmp する
set -e
D=$(cd "$(dirname "$0")" && pwd); O=$(cd "$D/../stationmap-kojo-draft/out4" && pwd); B=$(cd "$D/../../.." && pwd); W=${1:?outdir}; mkdir -p "$W"; n=X5o_P2a
cd "$O"
python3 stations-build-x4.py --exclude X5o --replace P2a --out "$W/$n.pass1.js" --xreport "$W/$n.pass1.json" > "$W/$n.pass1.log"
FOOTFALL_JSON="$W/$n.ff.json" python3 -I "$B/docs/analysis/footfall23-count.py" "$B/research/raw/web/footfall23" "$W/$n.pass1.js" > /dev/null
python3 stations-build-x4.py --exclude X5o --replace P2a --ffall "$W/$n.ff.json" --out "$W/$n.js" --xreport "$W/$n.json" > "$W/$n.log"
if cmp -s "$W/$n.js" "$O/maps/$n.js"; then echo "$n.js バイト一致 $(wc -c < "$W/$n.js")"; else echo "$n.js 違う"; fi
