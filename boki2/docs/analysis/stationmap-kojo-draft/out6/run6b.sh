#!/bin/sh
# 版0.6 の試し その2（PLAN.md 12.8 の c4-data。12.8 をコミットしたあとに作った）。run6.sh と同じ形。run6.sh の xargs が終わってから回す。
set -e
cd "$(dirname "$0")"; O=$(pwd)
G='"lamMul":1,"entryDelay":2,"calMode":"map","whiteSpace":1'
KO2=',"kojo":{"set":"R1","K1":{"mC":1.93,"c":0.27},"void":{"e":0.5},"big":1.32,"night":0.5}'
sp() { case $1 in s214) echo '' ;; s45) echo '"tierSpan":4.5,' ;; s65) echo '"tierSpan":6.5,' ;; s79) echo '"tierSpan":7.9,' ;; esac; }
SPANS="s214 s45 s65 s79"; SEEDS="6 18 30 42 54"
J="$O/jobs6b.txt"; : > "$J"
job() { for s in $SPANS; do for so in $SEEDS; do e=$(echo "DAYNULL1=1${2:+,}$2" | sed "s/%s/$s/g; s/%o/$so/g"); echo "$1_${s}_so$so $so $e {$(sp $s)$G$KO2$3}" >> "$J"; done; done; }
FIX='CALFIX=%C/cache/S_KO2_%s_so%o.json,CACHE=%C/cache/S_KO2_%s_so%o.json'
for a in 0.5 0.7 0.8; do n=$(echo $a | tr -d .); m=",\"mix\":{\"mA\":{\"a\":$a}}"; job "C4d_mA_a$n" '' "$m"; job "F_C4d_mA_a$n" "$FIX" "$m"; done
sed -i "s|%C|$O|g" "$J"
wc -l < "$J" > "$O/jobs6b.count"
[ "$1" = "--list" ] && exit 0
while pgrep -f "sh ./run6.sh|sh run6.sh|run6.sh$" > /dev/null; do sleep 60; done
xargs -d '\n' -P 4 -n 1 sh -c 'set -f; set -- $0; sh "'"$O"'/one6.sh" "$1" "$2" "$3" "$4"' < "$J"
echo done > "$O/run6b.done"
