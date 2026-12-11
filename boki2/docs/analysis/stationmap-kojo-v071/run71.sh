#!/bin/sh
# run71.sh — PLAN.md 14章の420本（jobs71.txt は mkjobs71.js が書く）。out7/run7.sh の写しで、one71.sh を呼ぶ。止まっても出力のある組は回し直さない。
set -e
cd "$(dirname "$0")"; D=$(pwd)
mkdir -p out71
[ -s jobs71.txt ] || node mkjobs71.js
xargs -d '\n' -P 4 -n 1 sh -c 'set -f; set -- $0; sh "'"$D"'/one71.sh" "$1" "$2" "$3" "$4"' < jobs71.txt
