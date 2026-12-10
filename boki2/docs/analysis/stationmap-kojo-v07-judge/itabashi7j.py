# 版0.7 の判定役の台本 9：板橋区の表の数え直し（設計書 0v7.2.1）を、元の Excel（住民基本台帳 H21.7.1）から自分で数える。
# 書き手の itabashi7.py・itabashi-jinko-h210701.tsv は使わない（元の xls を soffice で CSV にしたものを読む）。
# 使い方：
#   soffice --headless --convert-to csv:"Text - txt - csv (StarCalc)":44,34,76,1,,0,false,true,false,false,false,-1 <xls>  → j.csv
#   python3 -I itabashi7j.py <j.csv> <out6/data6/itabashi-h21.tsv> > itabashi7j.txt
import csv, sys, unicodedata, statistics

KAN = {'一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10}
def kan(s):
    if s == '十': return 10
    if s.startswith('十'): return 10 + KAN[s[1]]
    if s.endswith('十'): return KAN[s[0]] * 10
    if '十' in s: a, b = s.split('十'); return KAN[a] * 10 + KAN[b]
    return KAN[s]
def norm(t):
    t = unicodedata.normalize('NFKC', t.strip()).replace('＊', '').replace('*', '').strip()
    if t.endswith('丁目'):
        head = t[:-2]
        i = len(head)
        while i > 0 and head[i - 1] in '一二三四五六七八九十': i -= 1
        if i < len(head): t = head[:i] + str(kan(head[i:])) + '丁目'
    return t
def num(x):
    x = x.replace(',', '').strip()
    return int(x) if x.isdigit() else None

pop = {}
with open(sys.argv[1], encoding='utf-8') as f:
    for row in csv.reader(f):
        for j in range(0, len(row) - 4):
            name = row[j].strip()
            if name and name not in ('町丁目名', '板橋区', '総計') and num(row[j + 4] or '') is not None and not name.endswith('計'):
                if num(row[j + 1] or '') is not None:
                    pop[norm(name)] = num(row[j + 4])
cen = []
with open(sys.argv[2], encoding='utf-8') as f:
    rd = csv.DictReader(f, delimiter='\t')
    for r in rd:
        cen.append({k: (v if k == 'town' else int(v or 0)) for k, v in r.items()})  # 空の升は0（秘匿など）
print(f'- 人口の表の町丁目 {len(pop)}・センサスの町丁目 {len(cen)}')
use = [r for r in cen if r['tot_emp'] >= 200]
print(f'- 働く人 200人以上 {len(use)}（除いた {len(cen) - len(use)}）')
miss = [r['town'] for r in use if norm(r['town']) not in pop]
print(f'- 人口の表に名がない町丁目 {len(miss)}：{"・".join(miss)}')
rows = []
for r in use:
    p = pop.get(norm(r['town']))
    if p is None: continue
    rows.append(dict(town=r['town'], share=r['mfg_emp'] / r['tot_emp'], eat=r['eat_n'], per_emp=1000 * r['eat_n'] / r['tot_emp'],
                     per_pop=(1000 * r['eat_n'] / p) if p > 0 else None, per_both=1000 * r['eat_n'] / (p + r['tot_emp']), est=r['eat_n'] / r['tot_n']))
def band(s):
    return '30%以上' if s >= 0.30 else '15〜30%' if s >= 0.15 else '5〜15%' if s >= 0.05 else '5%未満'
print('\n| 製造業の割合 | 町丁目 | 実数 中央 | 働く人1,000人あたり 中央 | 住む人1,000人あたり 中央 | 事業所に占める飲食店 中央 |')
print('|---|---|---|---|---|---|')
B = {}
for b in ['30%以上', '15〜30%', '5〜15%', '5%未満']:
    x = [r for r in rows if band(r['share']) == b]; B[b] = x
    pp = [r['per_pop'] for r in x if r['per_pop'] is not None]
    print(f"| {b} | {len(x)} | {statistics.median([r['eat'] for r in x]):.1f} | {statistics.median([r['per_emp'] for r in x]):.1f} | {statistics.median(pp):.1f} | {100 * statistics.median([r['est'] for r in x]):.1f}% |")
def ratio(key):
    a = statistics.median([r[key] for r in B['15〜30%'] if r[key] is not None]); b = statistics.median([r[key] for r in B['5%未満'] if r[key] is not None]); return a / b
print(f"\n- 15〜30% ÷ 5%未満：実数 {ratio('eat'):.2f}・働く人あたり {ratio('per_emp'):.2f}・住む人あたり {ratio('per_pop'):.2f}・住む人＋働く人あたり {ratio('per_both'):.2f}・事業所に占める {ratio('est'):.2f}")
def rank(v):
    s = sorted(range(len(v)), key=lambda i: v[i]); r = [0] * len(v); i = 0
    while i < len(s):
        j = i
        while j + 1 < len(s) and v[s[j + 1]] == v[s[i]]: j += 1
        for k in range(i, j + 1): r[s[k]] = (i + j) / 2 + 1
        i = j + 1
    return r
def spear(a, b):
    ra, rb = rank(a), rank(b); n = len(a); ma, mb = sum(ra) / n, sum(rb) / n
    c = sum((x - ma) * (y - mb) for x, y in zip(ra, rb)); da = sum((x - ma) ** 2 for x in ra) ** .5; db = sum((y - mb) ** 2 for y in rb) ** .5
    return c / da / db
rr = [r for r in rows if r['per_pop'] is not None]
print(f"- 順位の相関（n {len(rr)}）：実数 {spear([r['share'] for r in rr], [r['eat'] for r in rr]):.2f}・働く人あたり {spear([r['share'] for r in rr], [r['per_emp'] for r in rr]):.2f}・住む人あたり {spear([r['share'] for r in rr], [r['per_pop'] for r in rr]):.2f}・住む人＋働く人あたり {spear([r['share'] for r in rr], [r['per_both'] for r in rr]):.2f}・事業所に占める {spear([r['share'] for r in rr], [r['est'] for r in rr]):.2f}")
s = sorted(rows, key=lambda r: r['share']); n = len(s)
print('- 5等分（製造業の割合の低い順）：')
for q in range(5):
    x = s[q * n // 5:(q + 1) * n // 5]
    print(f"  - {q + 1}：{len(x)}町丁目・割合 {100 * x[0]['share']:.0f}〜{100 * x[-1]['share']:.0f}%・実数の中央 {statistics.median([r['eat'] for r in x]):.1f}")
