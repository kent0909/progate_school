# 板橋区の町丁目（平成21年）を、従業者に占める製造業の割合で分け、飲食店の事業所数を比べる。
import sys, statistics as st
rows = [l.rstrip('\n').split('\t') for l in open(sys.argv[1], encoding='utf8')][1:]
R = []
for r in rows:
    if r[0] in ('総数', '総'): continue
    v = [int(x) if x else 0 for x in r[1:]]
    tot_n, tot_e, mfg_n, mfg_e, eat_n, eat_e, tk_n, tk_e, rt_n, rt_e = v
    if tot_e < 200: continue
    R.append((r[0], tot_e, mfg_e / tot_e, eat_n, 1000 * eat_n / tot_e, eat_n / tot_n))
def show(lab, a):
    if not a: print(lab, 0); return
    p = [x[4] for x in a]; s = [x[5] for x in a]; e = [x[3] for x in a]
    q = st.quantiles(p, n=4) if len(p) >= 4 else [min(p), st.median(p), max(p)]
    print(f'| {lab} | {len(a)} | {st.median([x[1] for x in a]):.0f} | {st.median(e):.0f} | {q[0]:.1f}・{st.median(p):.1f}・{q[2]:.1f} | {100*st.median(s):.1f}% |')
print('| 製造業の従業者の割合 | 町丁目 | 従業者 中央 | 飲食店 中央 | 従業者1,000人あたりの飲食店 25%・中央・75% | 事業所のうち飲食店の割合 中央 |')
print('|---|---|---|---|---|---|')
show('30%以上', [x for x in R if x[2] >= .30])
show('15〜30%', [x for x in R if .15 <= x[2] < .30])
show('5〜15%', [x for x in R if .05 <= x[2] < .15])
show('5%未満', [x for x in R if x[2] < .05])
show('全部', R)
print('\n製造業の割合 30% 以上の町丁目：' + '・'.join(f'{x[0]}（{100*x[2]:.0f}%・{x[4]:.1f}）' for x in sorted(R, key=lambda x: -x[2]) if x[2] >= .30))
