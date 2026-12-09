# 回し直す出力を無作為に選ぶ（判定役。乱数の種 20261209）
# 区分：(a) CACHE を使う行 (b) CACHE を使わない行（CALFIX だけ・何もなし） (c) 駅を直した地図（TOKYO23） (d) 全部から2本
# SAVE6 の行（cache を書き換える）と、司令塔が回した3本は外す
import random, sys
DONE = {'C3_m4r09_m7e1_s79_so30', 'F_B_m2m9_mid_s214_so6', 'C4d_mA_a08_s45_so42'}
L = []
for f in sys.argv[1:]:
    for l in open(f, encoding='utf8'):
        l = l.rstrip('\n')
        if not l: continue
        n, so, e, j = l.split(' ', 3)
        if 'SAVE6=' in e or n in DONE: continue
        L.append((n, so, e, j))
rnd = random.Random(20261209)
cat = {
 'a_CACHE': [x for x in L if 'CACHE=' in x[2]],
 'b_noCACHE': [x for x in L if 'CACHE=' not in x[2] and 'TOKYO23=' not in x[2]],
 'c_stfix': [x for x in L if 'TOKYO23=' in x[2]],
}
pick = []
for k in ['a_CACHE', 'b_noCACHE', 'c_stfix']:
    x = rnd.choice(cat[k]); pick.append((k, x))
rest = [x for x in L if x not in [p[1] for p in pick]]
for x in rnd.sample(rest, 3): pick.append(('d_any', x))
for k, x in pick: print(k, x[0], x[1], x[2], x[3], sep='\t')
