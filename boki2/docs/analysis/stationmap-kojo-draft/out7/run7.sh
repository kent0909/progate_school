#!/bin/sh
# 版0.7 の試し（版0.7 の設計の担当、12/9）。計画は ../PLAN.md 13章（コミット e563092。この台本と out7/ の出力より前）。正本ではない。
# 1行＝名 SEEDOFF 環境 JSON（jobs7.txt は mkjobs7.js が書く。順は PLAN.md 13.4）。止まっても出力のある組は回し直さない（one7.sh）。
# out6/run6.sh の写し。変えた所：jobs の作り方を mkjobs7.js（node）に移した・one7.sh を呼ぶ。xargs の並びと -P 4 は同じ。
set -e
cd "$(dirname "$0")"; O=$(pwd)
[ -s jobs7.txt ] || node mkjobs7.js
[ -s maps/tokyo23-stfix7.js ] || python3 mk-stfix7.py
xargs -d '\n' -P 4 -n 1 sh -c 'set -f; set -- $0; sh "'"$O"'/one7.sh" "$1" "$2" "$3" "$4"' < jobs7.txt
