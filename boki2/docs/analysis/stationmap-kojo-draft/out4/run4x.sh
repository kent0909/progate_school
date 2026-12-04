#!/bin/sh
# 版0.4 の足し（PLAN-after.md 10.B。190本のあとに回す。合否に使わない）
set -e
cd "$(dirname "$0")"; O=$(pwd)
while [ ! -f "$O/run4.done" ]; do sleep 60; done
G='"lamMul":1,"entryDelay":2,"calMode":"map","whiteSpace":1'
KO2=',"kojo":{"set":"R1","K1":{"mC":1.93,"c":0.27},"void":{"e":0.5},"big":1.32,"night":0.5}'
sp() { case $1 in s214) echo '' ;; s45) echo '"tierSpan":4.5,' ;; s65) echo '"tierSpan":6.5,' ;; s79) echo '"tierSpan":7.9,' ;; esac; }
J="$O/jobs4x.txt"; : > "$J"
for s in s214 s45 s65 s79; do
  pf=$(grep -h "^SUMMARY {" "$O/P_K0_${s}_so6.txt" | head -1 | node -e 'let t="";process.stdin.on("data",d=>t+=d).on("end",()=>console.log(JSON.parse(t.slice(8)).Pref))')
  echo "X1_KO2_$s allk4.js DAYNULL1=1,SAVE=$O/X1_KO2_$s.draws.json {$(sp $s)$G$KO2}" >> "$J"
  echo "X2_KO2_pref_$s allk4z.js DAYNULL1=1,PREFFIX=$pf {$(sp $s)$G$KO2}" >> "$J"; done
xargs -d '\n' -P 4 -n 1 sh -c 'set -f; set -- $0; [ -s "'"$O"'/$1.txt" ] && exit 0; E=$(echo "$3" | tr "," " "); env SEEDOFF=6 $E node $2 12 "$4" > "'"$O"'/$1.tmp" 2>"'"$O"'/$1.err" && mv "'"$O"'/$1.tmp" "'"$O"'/$1.txt"' < "$J"
for s in s214 s45 s65 s79; do node ../../stationmap-kojo-v03-reasoning/thr.js "$O/X1_KO2_$s.draws.json"; done > "$O/thr4.txt"
echo "足しも終わった $(date -u +%FT%TZ)" > "$O/run4x.done"
