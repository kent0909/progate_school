# 版0.6（決定⑲・PLAN.md 12.5）：全981か所で、割り当てた駅を「元の記録（地価公示 L01-26・地価調査 L02-26）の最寄り駅」に直した試し用の地図を作る。
# js/data/tokyo23.js と tools/stations-build.py は書き換えない（読むだけ）。元の記録の読み方は ../out4/nearest4.py と同じ。
#   same（同じ駅）……そのまま
#   diff_in（違う駅で、その駅が地図の452駅にある）……駅を元の記録の駅に、歩きを元の記録の歩きに
#   diff_out（違う駅で、地図にない）……直せないのでそのまま（数を出す）
# 同じ名の駅が地図に2つ以上あるときは、候補地の x・y にいちばん近いものを選ぶ（数を出す）。
# 使い方：python3 -I mk-stfix.py <出力の地図.js> > stfix.md
import json, os, sys, zipfile, collections, math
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
src = open(os.path.join(ROOT, 'js', 'data', 'tokyo23.js'), encoding='utf8').read()
T, _ = json.JSONDecoder().raw_decode(src[src.index('SIM.tokyo23 = ') + 14:])
ST = {s['id']: s for s in T['stations']}
BYNAME = collections.defaultdict(list)
for s in T['stations']: BYNAME[s['name']].append(s)
W0 = {s['id']: s['walk'] for s in T['sites']}
cls = collections.Counter(); bytype = collections.defaultdict(collections.Counter); multi = 0; changed = []
for s in T['sites']:
  r = REC.get(s['l01'])
  if r is None: cls['nofound'] += 1; bytype[s['type']]['nofound'] += 1; continue
  near, walk = r; asg = ST[s['st']]['name']
  if near == asg: cls['same'] += 1; bytype[s['type']]['same'] += 1; continue
  if near not in BYNAME: cls['diff_out'] += 1; bytype[s['type']]['diff_out'] += 1; continue
  cands = BYNAME[near]
  if len(cands) > 1: multi += 1
  st = min(cands, key=lambda c: math.hypot(c['x'] - s['x'], c['y'] - s['y']))
  old = ST[s['st']]
  changed.append((s['id'], s['town'], s['type'], old['name'], old['tier'], s['walk'], st['name'], st['tier'], walk))
  s['st'] = st['id']; s['walk'] = walk
  cls['diff_in'] += 1; bytype[s['type']]['diff_in'] += 1
out = sys.argv[1]
with open(out, 'w', encoding='utf8') as fh:
  fh.write('// 版0.6 の試しの地図（mk-stfix.py）。js/data/tokyo23.js の写しで、元の記録の最寄り駅が地図にある候補地の駅と歩きを、元の記録に直した。ゲームには使わない。\n(function (g) {\n  const SIM = (g.SIMDATA = g.SIMDATA || {});\n  SIM.tokyo23 = ' + json.dumps(T, ensure_ascii=False, separators=(',', ':')) + ';\n})(typeof window !== \'undefined\' ? window : globalThis);\n')
P = print
P('# 駅を元の記録の最寄り駅に直した地図（mk-stfix.py が作る。決定⑲・PLAN.md 12.5）\n')
P(f"- 候補地 {len(T['sites'])}・同じ {cls['same']}・直した（違う駅で地図にある）{cls['diff_in']}・直せない（地図にない駅）{cls['diff_out']}・元の記録がない {cls['nofound']}")
P(f'- 同じ名の駅が2つ以上で、近いほうを選んだ所：{multi}')
up = sum(1 for c in changed if c[7] > c[4]); dn = sum(1 for c in changed if c[7] < c[4])
P(f'- 直した {len(changed)} か所のうち、駅の段が上がる {up}・下がる {dn}・同じ {len(changed) - up - dn}')
P(f"- 歩きが 1,000m を越える所：直す前 {sum(1 for v in W0.values() if v > 1000)}・直したあと {sum(1 for s in T['sites'] if s['walk'] > 1000)}（工場 {sum(1 for s in T['sites'] if s['type'] == 'kojo' and W0[s['id']] > 1000)} → {sum(1 for s in T['sites'] if s['type'] == 'kojo' and s['walk'] > 1000)}）\n")
P('## 属性ごと\n'); P('| 属性 | 同じ | 直した | 直せない | 記録なし |'); P('|---|---|---|---|---|')
for t in ['hanka', 'shogyo', 'office', 'shoten', 'jutaku', 'kojo']:
  c = bytype[t]; P(f"| {t} | {c['same']} | {c['diff_in']} | {c['diff_out']} | {c['nofound']} |")
P('\n## 工場（kojo）で直した所\n'); P('| id | 町 | 前の駅（段）・歩き | 直した駅（段）・歩き |'); P('|---|---|---|---|')
for c in changed:
  if c[2] == 'kojo': P(f'| {c[0]} | {c[1]} | {c[3]}（{c[4]}）{c[5]}m | {c[6]}（{c[7]}）{c[8]}m |')
P('\n## 全部の直した所（id・町・属性・前→後）\n')
P('；'.join(f'{c[0]} {c[1]}［{c[2]}］{c[3]}{c[4]}/{c[5]}→{c[6]}{c[7]}/{c[8]}' for c in changed))
