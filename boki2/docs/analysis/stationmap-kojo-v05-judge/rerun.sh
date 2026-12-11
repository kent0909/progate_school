#!/bin/sh
# 判定役 v05：picks.txt の出力を run5.sh・run5b.sh と同じ呼び方で回し直し、元の出力とバイトで比べる。
# 使い方：sh rerun.sh  → rerun/<名>.txt と rerun.log
cd "$(dirname "$0")"; H=$(pwd); O="$H/../stationmap-kojo-draft/out5"; mkdir -p "$H/rerun"
: > "$H/rerun.log"
cat "$O/jobs5.txt" "$O/jobs5b.txt" | grep -F -f "$H/picks.txt" -w > "$H/rerun.jobs"
xargs -d '\n' -P 4 -n 1 sh -c 'set -f; set -- $0; E=$(echo "$3" | tr "," " "); cd "'"$O"'"; t0=$(date +%s); env SEEDOFF=$2 $E node allk5.js 12 "$4" > "'"$H"'/rerun/$1.txt" 2>/dev/null; t1=$(date +%s); if cmp -s "'"$H"'/rerun/$1.txt" "'"$O"'/$1.txt"; then r="同じ（バイト一致）"; else r="違う"; fi; echo "$1 $r $(sha256sum < "'"$H"'/rerun/$1.txt" | cut -c1-16) $((t1-t0))秒" >> "'"$H"'/rerun.log"' < "$H/rerun.jobs"
echo "終わり $(date -u +%FT%TZ)" >> "$H/rerun.log"
