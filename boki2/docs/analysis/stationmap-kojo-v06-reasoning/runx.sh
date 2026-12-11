#!/bin/sh
# 論証の検査役の追加の試し（版0.6 の検査、12/9）。組は jobsx.txt（mkjobs.sh が作る）。draft/out6/run6.sh と同じ xargs の形で -P 3。止まっても出力のある組は回さない（onex.sh）。
O=$(cd "$(dirname "$0")" && pwd); mkdir -p "$O/out"
xargs -d '\n' -P 3 -n 1 sh -c 'set -f; set -- $0; sh "'"$O"'/onex.sh" "$1" "$2" "$3" "$4"' < "$O/jobsx.txt"
