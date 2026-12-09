# 判定役：板橋区の町丁目の表（書き手の取り出し itabashi-h21.tsv）から、合計と4つの群の数を自分で数え直す（itabashi-sum.py は使わない）
# 四分位は2通り（統計の exclusive 法と、numpy 既定の線形補間＝inclusive）で出す
import sys, statistics as st
rows = [l.rstrip('\n').split('\t') for l in open(sys.argv[1], encoding='utf8')]
hdr, rows = rows[0], rows[1:]
towns = [r for r in rows if r[0] not in ('総数', '総')]
tot = [r for r in rows if r[0] in ('総数', '総')]
col = {h: i for i, h in enumerate(hdr)}
num = lambda r, k: int(r[col[k]]) if r[col[k]] else 0
print('町丁目の行', len(towns), '・総数の行', [r[:6] for r in tot])
for k in ['tot_n', 'tot_emp', 'mfg_n', 'eat_n', 'take_n']:
    print(f'{k} の町丁目の合計', sum(num(r, k) for r in towns))
R = []
for r in towns:
    e = num(r, 'tot_emp')
    if e < 200: continue
    R.append((r[0], num(r, 'mfg_emp') / e, 1000 * num(r, 'eat_n') / e))
print('従業者200人以上', len(R))
def q(a, m): return st.quantiles(a, n=4, method=m)
for lab, f in [('30%以上', lambda s: s >= .30), ('15〜30%', lambda s: .15 <= s < .30), ('5〜15%', lambda s: .05 <= s < .15), ('5%未満', lambda s: s < .05)]:
    a = sorted(x[2] for x in R if f(x[1]))
    e, i = q(a, 'exclusive'), q(a, 'inclusive')
    print(f'{lab} {len(a)}か所 中央 {st.median(a):.2f}  exclusive {e[0]:.1f}・{e[2]:.1f}  inclusive {i[0]:.1f}・{i[2]:.1f}')
m15 = st.median([x[2] for x in R if .15 <= x[1] < .30]); m5 = st.median([x[2] for x in R if x[1] < .05])
print(f'15〜30% の中央 ÷ 5%未満 の中央 = {m15:.3f}/{m5:.3f} = {m15/m5:.4f}、×0.8 = {0.8*m15/m5:.3f}')
m30 = st.median([x[2] for x in R if x[1] >= .30]); mo = st.median([x[2] for x in R if x[1] < .30])
print(f'30%以上 の中央 {m30:.2f}、30%未満 の中央 {mo:.2f}')
for t in ['舟渡４丁目', '清水町', '新河岸２丁目', '舟渡３丁目', '小豆沢３丁目', '前野町１丁目', '前野町２丁目', '志村２丁目', '宮本町']:
    x = [y for y in R if y[0] == t]; print(t, f'製造 {100*x[0][1]:.0f}% 1,000人あたり {x[0][2]:.1f}' if x else 'なし')
