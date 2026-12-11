# q2ita.py — K34：板橋区の表（out6/data6/itabashi-h21.tsv）の比を、丸めない中央で数える。python3 -I q2ita.py > q2ita.md
import statistics as st, os
src = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'stationmap-kojo-draft', 'out6', 'data6', 'itabashi-h21.tsv')
rows = [l.rstrip('\n').split('\t') for l in open(src, encoding='utf8')][1:]
A = []
for r in rows:
    if r[0] in ('総数', '総'): continue
    v = [int(x) if x else 0 for x in r[1:]]
    tn, te, mn, me, en = v[0], v[1], v[2], v[3], v[4]
    if te < 200: continue
    A.append(dict(ms=me / te, eat=en, per=1000 * en / te, sh=en / tn))
hi = [x for x in A if .15 <= x['ms'] < .3]; lo = [x for x in A if x['ms'] < .05]
print('# q2ita（判定役。K34）')
print(f'- 町丁目 {len(A)}・15〜30% {len(hi)}・5%未満 {len(lo)}')
for k, lab in [('eat', '実数'), ('per', '働く人1,000人あたり'), ('sh', '事業所に占める飲食店')]:
    a, b = st.median([x[k] for x in hi]), st.median([x[k] for x in lo])
    print(f'- {lab}：{a:.5f} ÷ {b:.5f} ＝ {a/b:.3f}')
