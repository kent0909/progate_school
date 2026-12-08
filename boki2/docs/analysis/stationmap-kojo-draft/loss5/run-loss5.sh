#!/bin/sh
# 負けの内訳（loss5.js）を 4つの段の比×5 seed の20列で回す。xargs -P 4。
cd "$(dirname "$0")"
for s in s214 s45 s65 s79; do for so in 6 18 30 42 54; do echo "$s $so"; done; done | xargs -P 4 -n 2 sh -c 'DAYNULL1=1 node loss5.js $0 $1 > L_$0_so$1.txt 2> L_$0_so$1.err'
echo done > run-loss5.done
