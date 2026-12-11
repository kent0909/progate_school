#!/bin/sh
# 版0.6 の試し（設計の担当、12/8）。計画は ../PLAN.md 12章（この台本と out6/ の出力より前にコミットした：5ee0f2a・6729d9c）。正本ではない。
# 1行＝名 SEEDOFF 環境（カンマ区切り）JSON。順は PLAN.md 12.11。止まっても出力のある組は回し直さない（one6.sh）。
set -e
cd "$(dirname "$0")"; O=$(pwd); mkdir -p "$O/cache"
G='"lamMul":1,"entryDelay":2,"calMode":"map","whiteSpace":1'
KO2I='"set":"R1","K1":{"mC":1.93,"c":0.27},"void":{"e":0.5},"big":1.32,"night":0.5'
KO2=",\"kojo\":{$KO2I}"
sp() { case $1 in s214) echo '' ;; s45) echo '"tierSpan":4.5,' ;; s65) echo '"tierSpan":6.5,' ;; s79) echo '"tierSpan":7.9,' ;; esac; }
SPANS="s214 s45 s65 s79"; SEEDS="6 18 30 42 54"
MAP="$O/maps/tokyo23-stfix.js"
J="$O/jobs6.txt"; : > "$J"
# job 名 環境の足し（%s＝段の比、%o＝seed を置き換える） kojo の後ろに足す JSON（,"mix":{…} など）
job() { for s in $SPANS; do for so in $SEEDS; do e=$(echo "DAYNULL1=1${2:+,}$2" | sed "s/%s/$s/g; s/%o/$so/g"); echo "$1_${s}_so$so $so $e {$(sp $s)$G$KO2$3}" >> "$J"; done; done; }
jobk() { for s in $SPANS; do for so in $SEEDS; do e=$(echo "DAYNULL1=1${2:+,}$2" | sed "s/%s/$s/g; s/%o/$so/g"); echo "$1_${s}_so$so $so $e {$(sp $s)$G$3}" >> "$J"; done; done; } # kojo を自分で書く（K0・R1 の引き直し）
mix() { echo ",\"mix\":{$1}"; }
pt() { case "$1.$2" in
  m1.lo) echo '"m1":{"mC":1.0}' ;; m1.mid) echo '"m1":{"mC":1.465}' ;; m1.hi) echo '"m1":{"mC":1.93}' ;;
  m2.lo) echo '"m2":{"b":0.1}' ;; m2.mid) echo '"m2":{"b":0.25}' ;; m2.hi) echo '"m2":{"b":0.4}' ;;
  m3.lo) echo '"m3":{"r":1.2}' ;; m3.mid) echo '"m3":{"r":1.35}' ;; m3.hi) echo '"m3":{"r":1.5}' ;;
  m4.lo) echo '"m4":{"r":0.9}' ;; m4.mid) echo '"m4":{"r":0.7}' ;; m4.hi) echo '"m4":{"r":0.5}' ;;
  m5.lo) echo '"m5":{"s":1.0}' ;; m5.mid) echo '"m5":{"s":0.8}' ;; m5.hi) echo '"m5":{"s":0.6}' ;;
  m6.lo) echo '"m6":{"w":0.33}' ;; m6.mid) echo '"m6":{"w":0.67}' ;; m6.hi) echo '"m6":{"w":1.0}' ;;
  m7.lo) echo '"m7":{"e":1}' ;; m7.mid) echo '"m7":{"e":0.5}' ;; m7.hi) echo '"m7":{"e":0}' ;;
  m8.lo) echo '"m8":{"k":0.5}' ;; m8.mid) echo '"m8":{"k":0.75}' ;; m8.hi) echo '"m8":{"k":1.0}' ;;
  m9.lo) echo '"m9":{"k":0.5}' ;; m9.mid) echo '"m9":{"k":0.75}' ;; m9.hi) echo '"m9":{"k":1.0}' ;;
  m10.lo) echo '"m10":{"ret":[1.2,0.85]}' ;; m10.mid) echo '"m10":{"ret":[1.35,0.775]}' ;; m10.hi) echo '"m10":{"ret":[1.5,0.7]}' ;;
  esac; }
SAVE='SAVE6=%C/cache/S_KO2_%s_so%o.json'
FIX='CALFIX=%C/cache/S_KO2_%s_so%o.json,CACHE=%C/cache/S_KO2_%s_so%o.json'
FIXN='CALFIX=%C/cache/S_KO2_%s_so%o.json'
FIXM='TOKYO23=%C/maps/tokyo23-stfix.js,CALFIX=%C/cache/C5_KO2_%s_so%o.json,CACHE=%C/cache/C5_KO2_%s_so%o.json'
STF='TOKYO23=%C/maps/tokyo23-stfix.js'
# 1. S
job S_KO2 "$SAVE" ''
# 2. C1
for k in 0.5625 0.6875 0.8125 0.9375; do n=$(echo $k | tr -d .); job "C1_m8_k$n" '' "$(mix "\"m8\":{\"k\":$k}")"; done
# 3. C5（直した地図）
jobk C5_K0 "$STF" ''
job C5_KO2 "$STF,SAVE6=%C/cache/C5_KO2_%s_so%o.json" ''
for k in 0.5 0.75 1.0; do n=$(echo $k | tr -d .); job "C5_m8k$n" "$STF" "$(mix "\"m8\":{\"k\":$k}")"; done
job C5_m4r07_m8k075 "$STF" "$(mix '"m4":{"r":0.7},"m8":{"k":0.75}')"
job C5_m4r05_m8k05 "$STF" "$(mix '"m4":{"r":0.5},"m8":{"k":0.5}')"
job C5_m4r07_m7e05 "$STF" "$(mix '"m4":{"r":0.7},"m7":{"e":0.5}')"
job C5_m4r05_m7e0 "$STF" "$(mix '"m4":{"r":0.5},"m7":{"e":0}')"
# 4. C6 固定の形
for p in hi mid lo; do for m in m1 m2 m3 m4 m5 m6 m7 m8 m9 m10; do job "F_A_${m}_${p}" "$FIX" "$(mix "$(pt $m $p)")"; done; done
EFF="m1 m2 m4 m7 m8 m9"
all() { f=$1; x=""; for m in $EFF; do x="$x${x:+,}$(pt $m $f)"; done; echo "$x"; }
job F_B_all_mid "$FIX" "$(mix "$(all mid)")"
job F_B_all_hi "$FIX" "$(mix "$(all hi)")"
for ab in m1m2 m1m4 m1m7 m1m8 m1m9 m2m4 m2m7 m2m8 m2m9 m4m7 m4m8 m4m9 m7m8 m7m9 m8m9; do a=${ab%m*}; b=m${ab##*m}; job "F_B_${ab}_mid" "$FIX" "$(mix "$(pt $a mid),$(pt $b mid)")"; done
job F_X_m8_k0625 "$FIX" "$(mix '"m8":{"k":0.625}')"
job F_X_m8_k0875 "$FIX" "$(mix '"m8":{"k":0.875}')"
job F_X_m4hi_m8lo "$FIX" "$(mix '"m4":{"r":0.5},"m8":{"k":0.5}')"
job F_X_m4hi_m7hi "$FIX" "$(mix '"m4":{"r":0.5},"m7":{"e":0}')"
for k in 0.5625 0.6875 0.8125 0.9375; do n=$(echo $k | tr -d .); job "F_C1_m8_k$n" "$FIX" "$(mix "\"m8\":{\"k\":$k}")"; done
for k in 0.5 0.625 0.75 0.875 1.0; do n=$(echo $k | tr -d .); job "F_C2_m8c_k$n" "$FIX" "$(mix "\"m8c\":{\"k\":$k}")"; done
# C3 の格子（新しい22組。使い回す5組は上の F_B・F_X）
g3() { # $1 名の頭 $2 案a $3 値a の並び $4 案a のキー $5 案b $6 値b $7 キーb
  for x in $3; do for y in $6; do echo "$1 $2 $x $4 $5 $y $7"; done; done; }
C3LIST=$( { g3 m4m8 m4 "0.9 0.7 0.5" r m8 "0.5 0.75 1.0" k; g3 m4m7 m4 "0.9 0.7 0.5" r m7 "1 0.5 0" e; g3 m7m8 m7 "1 0.5 0" e m8 "0.5 0.75 1.0" k; } | grep -v -e "^m4m8 m4 0.7 r m8 0.75 k" -e "^m4m7 m4 0.7 r m7 0.5 e" -e "^m7m8 m7 0.5 e m8 0.75 k" -e "^m4m8 m4 0.5 r m8 0.5 k" -e "^m4m7 m4 0.5 r m7 0 e" )
c3name() { echo "C3_$2$(echo $4 | cut -c1)$(echo $3 | tr -d .)_$5$(echo $7 | cut -c1)$(echo $6 | tr -d .)"; }
echo "$C3LIST" | while read t a x ka b y kb; do job "F_$(c3name $t $a $x $ka $b $y $kb)" "$FIX" "$(mix "\"$a\":{\"$ka\":$x},\"$b\":{\"$kb\":$y}")"; done
# C4（条件つき・打ち手・下限）
c4() { # $1 名 $2 kojo の後ろの JSON（mix・act）
  echo "$1|$2"; }
C4LIST=$(cat <<'X'
C4_cD_k075|,"mix":{"m8":{"k":0.75,"dayMax":0.2709}}
C4_cD_k10|,"mix":{"m8":{"k":1.0,"dayMax":0.2709}}
C4_cW_b025|,"mix":{"m2":{"b":0.25,"wMin":2044}}
C4_cW_b04|,"mix":{"m2":{"b":0.4,"wMin":2044}}
C4_cE_e05|,"mix":{"m7":{"e":0.5,"osmMax":0}}
C4_cE_e0|,"mix":{"m7":{"e":0,"osmMax":0}}
C4_act_KO2|,"act":{"prices":[750,950]}
C4_act_m4r07|,"mix":{"m4":{"r":0.7}},"act":{"prices":[750,950]}
C4_act_m7e05|,"mix":{"m7":{"e":0.5}},"act":{"prices":[750,950]}
C4_act_m8k05|,"mix":{"m8":{"k":0.5}},"act":{"prices":[750,950]}
C4_floor_KO2|,"mix":{"m4f":{}}
C4_floor_m8k075|,"mix":{"m4f":{},"m8":{"k":0.75}}
X
)
echo "$C4LIST" | while IFS='|' read n x; do job "F_$n" "$FIX" "$x"; done
# CACHE なし（M でない所も変わる組）
R1A=",\"kojo\":{$KO2I,\"cut\":{\"dayCut\":0.7}}"; R1B=",\"kojo\":{$KO2I,\"cut\":{\"dayCut\":0.5,\"wCut\":30000}}"
jobk F_C4_R1a_KO2 "$FIXN" "$R1A"; jobk F_C4_R1a_m8k075 "$FIXN" "$R1A,\"mix\":{\"m8\":{\"k\":0.75}}"
jobk F_C4_R1b_KO2 "$FIXN" "$R1B"; jobk F_C4_R1b_m8k075 "$FIXN" "$R1B,\"mix\":{\"m8\":{\"k\":0.75}}"
for sg in 0.15 0.3; do n=$(echo $sg | tr -d .); job "F_C4_play${n}_m8" "$FIXN" ",\"mix\":{\"m8\":{\"k\":0.75}},\"play\":{\"sigma\":$sg}"; job "F_C4_play${n}_m4m8" "$FIXN" ",\"mix\":{\"m4\":{\"r\":0.5},\"m8\":{\"k\":0.5}},\"play\":{\"sigma\":$sg}"; done
# 直した地図の固定の形（C5 の7組）
for k in 0.5 0.75 1.0; do n=$(echo $k | tr -d .); job "F_C5_m8k$n" "$FIXM" "$(mix "\"m8\":{\"k\":$k}")"; done
job F_C5_m4r07_m8k075 "$FIXM" "$(mix '"m4":{"r":0.7},"m8":{"k":0.75}')"
job F_C5_m4r05_m8k05 "$FIXM" "$(mix '"m4":{"r":0.5},"m8":{"k":0.5}')"
job F_C5_m4r07_m7e05 "$FIXM" "$(mix '"m4":{"r":0.7},"m7":{"e":0.5}')"
job F_C5_m4r05_m7e0 "$FIXM" "$(mix '"m4":{"r":0.5},"m7":{"e":0}')"
# 5. C3（版0.5 の形）
echo "$C3LIST" | while read t a x ka b y kb; do job "$(c3name $t $a $x $ka $b $y $kb)" '' "$(mix "\"$a\":{\"$ka\":$x},\"$b\":{\"$kb\":$y}")"; done
# 6. C2
for k in 0.5 0.625 0.75 0.875 1.0; do n=$(echo $k | tr -d .); job "C2_m8c_k$n" '' "$(mix "\"m8c\":{\"k\":$k}")"; done
# 7. C4
echo "$C4LIST" | while IFS='|' read n x; do job "$n" '' "$x"; done
jobk C4_R1a_KO2 '' "$R1A"; jobk C4_R1a_m8k075 '' "$R1A,\"mix\":{\"m8\":{\"k\":0.75}}"
jobk C4_R1b_KO2 '' "$R1B"; jobk C4_R1b_m8k075 '' "$R1B,\"mix\":{\"m8\":{\"k\":0.75}}"
for sg in 0.15 0.3; do n=$(echo $sg | tr -d .); job "C4_play${n}_m8" '' ",\"mix\":{\"m8\":{\"k\":0.75}},\"play\":{\"sigma\":$sg}"; job "C4_play${n}_m4m8" '' ",\"mix\":{\"m4\":{\"r\":0.5},\"m8\":{\"k\":0.5}},\"play\":{\"sigma\":$sg}"; done
sed -i "s#%C#$O#g" "$J"
wc -l < "$J" > "$O/jobs6.count"
[ "${1:-}" = "--jobs-only" ] && exit 0
xargs -d '\n' -P 4 -n 1 sh -c 'set -f; set -- $0; sh "'"$O"'/one6.sh" "$1" "$2" "$3" "$4"' < "$J"
echo "全部終わった $(date -u +%FT%TZ)" > "$O/run6.done"
