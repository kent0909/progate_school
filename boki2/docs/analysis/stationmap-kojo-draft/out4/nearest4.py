# 版0.4（直しの担当、12/4。PLAN.md 10.1）：候補地 981 か所の全部で、割り当てた駅と、元の記録（地価公示 L01-26・地価調査 L02-26）の最寄り駅を比べる。
# データの作りの問題として報告するだけ（決定1：直さない）。使い方：python3 -I nearest4.py > nearest4.md
import json, os, sys, zipfile, statistics, collections
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..', '..', '..')
RAW = os.path.join(ROOT, 'research', 'raw', 'geo', 'geodata')
def zj(prefix, inner):
  for f in os.listdir(RAW):
    if f.startswith(prefix):
      z = zipfile.ZipFile(os.path.join(RAW, f)); n = sorted([n for n in z.namelist() if n.endswith(inner)], key=lambda n: 'Shift' in n)[0]
      return json.loads(z.read(n).decode('utf-8'))['features']
REC = {}
for f in zj('L01-26-13', 'L01-26_13.geojson'):
  p = f['properties']; REC[f"公示 {p['L01_001']}-{p['L01_002']}-{p['L01_003']}"] = (p['L01_048'], p['L01_050'])
for f in zj('L02-26-13', 'L02-26_13.geojson'):
  p = f['properties']; w = {0: 30, 1: 80}.get(p['L02_046'], p['L02_046']); REC[f"調査 {p['L02_020']}-{p['L02_001']}-{p['L02_002']}"] = (p['L02_045'], w)
def load(fn):
  t = open(fn, encoding='utf8').read(); d, _ = json.JSONDecoder().raw_decode(t[t.index('SIM.tokyo23 = ') + 14:]); return d
T = load(os.path.join(ROOT, 'js', 'data', 'tokyo23.js'))
ST = {s['id']: s for s in T['stations']}; NAMES = {s['name'] for s in T['stations']}
rows = []
for s in T['sites']:
  r = REC.get(s['l01'])
  if r is None: rows.append((s, None, None, 'nofound')); continue
  near, walk = r; asg = ST[s['st']]['name']
  cls = 'same' if near == asg else ('diff_in' if near in NAMES else 'diff_out')
  rows.append((s, near, walk, cls))
P = print
P('# 割り当てた駅と元の記録の最寄り駅（nearest4.py が作る。PLAN.md 10.1。データの作りの問題として報告するだけ）\n')
P(f'- 候補地 {len(T["sites"])}・元の記録が見つかった {sum(1 for r in rows if r[3] != "nofound")}・見つからない {sum(1 for r in rows if r[3] == "nofound")}')
c = collections.Counter(r[3] for r in rows)
P(f'- 最寄り駅が割り当てた駅と同じ {c["same"]}・違うが地図（452駅）にある {c["diff_in"]}・違って地図にない {c["diff_out"]}\n')
P('## 1. 属性ごと\n'); P('| 属性 | 候補地 | 同じ | 違う・地図にある | 違う・地図にない | 見つからない |'); P('|---|---|---|---|---|---|')
for t in ['hanka', 'shogyo', 'office', 'shoten', 'jutaku', 'kojo']:
  a = [r for r in rows if r[0]['type'] == t]; cc = collections.Counter(r[3] for r in a)
  P(f'| {t} | {len(a)} | {cc["same"]} | {cc["diff_in"]} | {cc["diff_out"]} | {cc["nofound"]} |')
d = [r for r in rows if r[3] in ('diff_in', 'diff_out') and r[2] is not None]
diff = sorted(r[0]['walk'] - r[2] for r in d)
q = lambda a, p: a[int(p * (len(a) - 1))]
P(f'\n## 2. 違う所の歩きの差（今の walk − 元の記録の歩き、m。{len(diff)} か所）\n')
P(f'- 10%点 {q(diff, 0.1)}・50%点 {q(diff, 0.5)}・90%点 {q(diff, 0.9)}・最小 {diff[0]}・最大 {diff[-1]}・今の walk のほうが長い {sum(1 for x in diff if x > 0)}・短い {sum(1 for x in diff if x < 0)}・同じ {sum(1 for x in diff if x == 0)}')
cross_up = [r for r in rows if r[2] is not None and r[0]['walk'] > 1000 and r[2] <= 1000]
cross_dn = [r for r in rows if r[2] is not None and r[0]['walk'] <= 1000 and r[2] > 1000]
P(f'- 1,000m を境に入れ替わる：今の walk は 1,000m 超で元の記録は 1,000m 以下 {len(cross_up)} か所（' + '・'.join(f"{r[0]['id']} {r[0]['town']}（{r[0]['type']}、今 {r[0]['walk']}・元 {r[1]} {r[2]}）" for r in cross_up) + '）')
P(f'- 逆（今の walk は 1,000m 以下で元の記録は 1,000m 超）{len(cross_dn)} か所（' + '・'.join(f"{r[0]['id']} {r[0]['town']}（{r[0]['type']}、今 {r[0]['walk']}・元 {r[1]} {r[2]}）" for r in cross_dn) + '）')
P('\n## 3. 工場の25か所（全部の行）\n'); P('| id | 町 | 割り当てた駅 | 今の walk | 元の記録の最寄り駅 | 元の記録の歩き | 分け | X5（今の walk>1000） | X5o（10.1 の歩き>1000） |'); P('|---|---|---|---|---|---|---|---|---|')
for r in rows:
  s = r[0]
  if s['type'] != 'kojo': continue
  wo = r[2] if r[3] in ('same', 'diff_in') else s['walk']
  P(f"| {s['id']} | {s['town']} | {ST[s['st']]['name']} | {s['walk']} | {r[1]} | {r[2]} | {r[3]} | {'出せない' if s['walk'] > 1000 else '出せる'} | {'出せない' if wo > 1000 else '出せる'} |")
P('\n## 4. 違う所の全部（id・町・属性・割り当てた駅・今の walk・元の最寄り駅・元の歩き）\n')
for r in rows:
  if r[3] in ('diff_in', 'diff_out', 'nofound'): P(f"- {r[0]['id']} {r[0]['town']}（{r[0]['type']}）{ST[r[0]['st']]['name']} {r[0]['walk']}m → 元 {r[1]} {r[2]}m（{r[3]}）")
# 規則の表（rules4.js）が読む：候補地ごとの元の記録の最寄り駅と歩き、10.1 の歩き（walkO）
json.dump({r[0]['id']: {'near': r[1], 'walkRec': r[2], 'cls': r[3], 'walkO': (r[2] if r[3] in ('same', 'diff_in') else r[0]['walk'])} for r in rows}, open(os.path.join(HERE, 'site-rec.json'), 'w', encoding='utf8'), ensure_ascii=False)
