#!/bin/sh
# jobsx.txt を作る。共通の置き値は draft/out6/run6.sh の KO2 と同じ（G・KO2I）。固定の形（F_）は draft/out6/cache の S_KO2 の P_ref と保存を読む（run6.sh の C6 と同じ）。
D=$(cd "$(dirname "$0")" && pwd); C=$(cd "$D/../stationmap-kojo-draft/out6/cache" && pwd)
G='"lamMul":1,"entryDelay":2,"calMode":"map","whiteSpace":1'
KO2I='"set":"R1","K1":{"mC":1.93,"c":0.27},"void":{"e":0.5},"big":1.32,"night":0.5'
sp() { case $1 in s214) echo '' ;; s45) echo '"tierSpan":4.5,' ;; s65) echo '"tierSpan":6.5,' ;; s79) echo '"tierSpan":7.9,' ;; esac; }
J="$D/jobsx.txt"; : > "$J"
job() { for s in s214 s45 s65 s79; do for so in 6 18 30 42 54; do
  echo "R_$1_${s}_so$so $so DAYNULL1=1 {$(sp $s)$G,\"kojo\":{$KO2I},\"mix\":{$2}}" >> "$J"
  echo "F_R_$1_${s}_so$so $so DAYNULL1=1,CALFIX=$C/S_KO2_${s}_so$so.json,CACHE=$C/S_KO2_${s}_so$so.json {$(sp $s)$G,\"kojo\":{$KO2I},\"mix\":{$2}}" >> "$J"
done; done; }
job mJ1 '"mJ":{"w":1}'
job m1r '"m1":{"mC":1.13}'
job m2r '"m2":{"b":0.3}'
job m1m2r '"m1":{"mC":1.13},"m2":{"b":0.3}'
