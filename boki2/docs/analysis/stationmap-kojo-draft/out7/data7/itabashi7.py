# 決定㉓：板橋区の町丁目（平成21年経済センサス、out6/data6/itabashi-h21.tsv）を元の表に戻って数え直す。
# 実数（飲食店の事業所の数）を主に、区分の切り方を3通り（版0.6 の4区分・中央で2つ・5等分）で、四分位を全部並べる。順位の相関（Spearman）も出す。
# 物差しの注意：1,000人あたりは「その町で働く人」あたりで、客（住む人・通る人）あたりではない。どの数も人通りの倍率には直さない。
import sys, statistics as st
src = sys.argv[1] if len(sys.argv) > 1 else '../../out6/data6/itabashi-h21.tsv'
rows = [l.rstrip('\n').split('\t') for l in open(src, encoding='utf8')][1:]
A, drop = [], []
for r in rows:
    if r[0] in ('総数', '総'): continue
    v = [int(x) if x else 0 for x in r[1:]]
    tot_n, tot_e, mfg_n, mfg_e, eat_n, eat_e = v[:6]
    if tot_e < 200: drop.append(r[0]); continue
    A.append(dict(t=r[0], tn=tot_n, te=tot_e, ms=mfg_e / tot_e, mn=mfg_n / tot_n, eat=eat_n, eate=eat_e, per=1000 * eat_n / tot_e, sh=eat_n / tot_n))
def q(a):
    if len(a) < 4: return f'{min(a):.1f}・{st.median(a):.1f}・{max(a):.1f}（4未満なので最小・中央・最大）'
    x = st.quantiles(a, n=4); return f'{x[0]:.1f}・{st.median(a):.1f}・{x[2]:.1f}'
def table(title, groups):
    print(f'\n### {title}\n')
    print('| 区分 | 町丁目 | 飲食店の数（実数）25%・中央・75% | 飲食店で働く人（実数）中央 | 事業所の数 中央 | 働く人1,000人あたり 25%・中央・75% | 事業所のうち飲食店の割合 中央 |')
    print('|---|---|---|---|---|---|---|')
    for lab, g in groups:
        if not g: print(f'| {lab} | 0 | | | | | |'); continue
        print(f"| {lab} | {len(g)} | {q([x['eat'] for x in g])} | {st.median([x['eate'] for x in g]):.0f} | {st.median([x['tn'] for x in g]):.0f} | {q([x['per'] for x in g])} | {100*st.median([x['sh'] for x in g]):.1f}% |")
print(f'元の表：{src}。町丁目 {len(rows)} 行から「総数」と働く人 200人未満の {len(drop)} を除いた {len(A)}（版0.6 と同じ除き方）。除いたもの：{"・".join(drop)}')
table('版0.6 の4区分（働く人に占める製造業の割合）', [('30%以上', [x for x in A if x['ms'] >= .3]), ('15〜30%', [x for x in A if .15 <= x['ms'] < .3]), ('5〜15%', [x for x in A if .05 <= x['ms'] < .15]), ('5%未満', [x for x in A if x['ms'] < .05]), ('全部', A)])
m = st.median([x['ms'] for x in A])
table(f'中央（製造業の割合 {100*m:.1f}%）で2つ', [('中央以上', [x for x in A if x['ms'] >= m]), ('中央未満', [x for x in A if x['ms'] < m])])
S = sorted(A, key=lambda x: x['ms']); n = len(S); k = [S[i * n // 5:(i + 1) * n // 5] for i in range(5)]
table('5等分（製造業の割合の低い順）', [(f'{i+1}（{100*g[0]["ms"]:.0f}〜{100*g[-1]["ms"]:.0f}%）', g) for i, g in enumerate(k)])
table('事業所の数に占める製造業の割合（働く人でなく事業所で数える）の4区分', [('30%以上', [x for x in A if x['mn'] >= .3]), ('15〜30%', [x for x in A if .15 <= x['mn'] < .3]), ('5〜15%', [x for x in A if .05 <= x['mn'] < .15]), ('5%未満', [x for x in A if x['mn'] < .05])])
def rank(a):
    s = sorted(range(len(a)), key=lambda i: a[i]); r = [0] * len(a); i = 0
    while i < len(a):
        j = i
        while j + 1 < len(a) and a[s[j + 1]] == a[s[i]]: j += 1
        for t in range(i, j + 1): r[s[t]] = (i + j) / 2
        i = j + 1
    return r
def sp(x, y):
    rx, ry = rank(x), rank(y); mx, my = st.mean(rx), st.mean(ry)
    c = sum((a - mx) * (b - my) for a, b in zip(rx, ry)); return c / (sum((a - mx) ** 2 for a in rx) * sum((b - my) ** 2 for b in ry)) ** .5
# 住む人（夜の人）あたり：板橋区の町丁目別人口 平成21年7月1日（経済センサス基礎調査の調査日と同じ日）
import unicodedata, os
pop = {}
pf = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'itabashi-jinko-h210701.tsv')
for l in open(pf, encoding='utf8'):
    if l.startswith('#') or l.startswith('town'): continue
    t, v = l.rstrip('\n').split('\t'); pop[unicodedata.normalize('NFKC', t)] = int(v)
miss = []
for x in A:
    k = unicodedata.normalize('NFKC', x['t']); x['pop'] = pop.get(k)
    if x['pop'] is None: miss.append(x['t'])
    else: x['perp'] = 1000 * x['eat'] / x['pop'] if x['pop'] else None; x['perpw'] = 1000 * x['eat'] / (x['pop'] + x['te'])
B = [x for x in A if x.get('pop')]
print(f'\n### 住む人あたり・住む人＋働く人あたり（人口の表と名が合った {len(B)}／{len(A)}。合わない：{"・".join(miss) or "なし"}）\n')
print('| 区分 | 町丁目 | 住む人 中央 | 住む人1,000人あたり 25%・中央・75% | （住む人＋働く人）1,000人あたり 25%・中央・75% |')
print('|---|---|---|---|---|')
for lab, g in [('30%以上', [x for x in B if x['ms'] >= .3]), ('15〜30%', [x for x in B if .15 <= x['ms'] < .3]), ('5〜15%', [x for x in B if .05 <= x['ms'] < .15]), ('5%未満', [x for x in B if x['ms'] < .05]), ('全部', B)]:
    print(f"| {lab} | {len(g)} | {st.median([x['pop'] for x in g]):.0f} | {q([x['perp'] for x in g if x['perp'] is not None])} | {q([x['perpw'] for x in g])} |")
ms = [x['ms'] for x in A]
print('\n### 順位の相関（Spearman。製造業の割合〔働く人〕と）\n')
for lab, key in [('飲食店の数（実数）', 'eat'), ('飲食店で働く人（実数）', 'eate'), ('働く人1,000人あたり', 'per'), ('事業所のうち飲食店の割合', 'sh'), ('事業所の数（町の大きさ）', 'tn')]:
    print(f'- {lab}：{sp(ms, [x[key] for x in A]):+.2f}（町丁目 {len(A)}）')
for lab, key in [('住む人1,000人あたり', 'perp'), ('（住む人＋働く人）1,000人あたり', 'perpw')]:
    C = [x for x in B if x.get(key) is not None]; print(f'- {lab}：{sp([x["ms"] for x in C], [x[key] for x in C]):+.2f}（町丁目 {len(C)}）')
print('\n製造業の割合 30%以上の町丁目（割合・飲食店の数・事業所の数）：' + '・'.join(f"{x['t']}（{100*x['ms']:.0f}%・{x['eat']}・{x['tn']}）" for x in sorted(A, key=lambda x: -x['ms']) if x['ms'] >= .3))
