# 版0.7（決定㉖・PLAN.md 13.2）：out6/mk-stfix.py の写し（元は書き換えない）。足したのは、元の記録の駅が地図にない49か所の当て方（字の違い→name、aliases）と、その49か所の1行ずつの表だけ。
# 元の頭書き：版0.6（決定⑲・PLAN.md 12.5）：全981か所で、割り当てた駅を「元の記録（地価公示 L01-26・地価調査 L02-26）の最寄り駅」に直した試し用の地図を作る。
# js/data/tokyo23.js と tools/stations-build.py は書き換えない（読むだけ）。元の記録の読み方は ../out4/nearest4.py と同じ。
#   same（同じ駅）……そのまま
#   diff_in（違う駅で、その駅が地図の452駅にある）……駅を元の記録の駅に、歩きを元の記録の歩きに
#   diff_out（違う駅で、地図にない）……直せないのでそのまま（数を出す）
# 同じ名の駅が地図に2つ以上あるときは、候補地の x・y にいちばん近いものを選ぶ（数を出す）。
# 使い方：python3 -I mk-stfix.py <出力の地図.js> > stfix.md
import json, os, sys, zipfile, collections, math
import unicodedata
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
def norm(n):
  n = unicodedata.normalize('NFKC', n).replace('ケ', 'ヶ').replace('ヵ', 'ヶ')
  for p in ['都営', '地下鉄', '西武', '京成', '東武']:
    if n.startswith(p) and len(n) >= len(p) + 2: n = n[len(p):]
  return n
NAME = collections.defaultdict(list); ALIAS = collections.defaultdict(list)
for st0 in T['stations']:
  NAME[norm(st0['name'])].append(st0)
  for a in (st0.get('aliases') or []): ALIAS[norm(a)].append(st0)
rows49 = []
cls = collections.Counter(); bytype = collections.defaultdict(collections.Counter); multi = 0; changed = []
for s in T['sites']:
  r = REC.get(s['l01'])
  if r is None: cls['nofound'] += 1; bytype[s['type']]['nofound'] += 1; continue
  near, walk = r; asg = ST[s['st']]['name']
  if near == asg: cls['same'] += 1; bytype[s['type']]['same'] += 1; continue
  if near not in BYNAME:
    cls['diff_out'] += 1; bytype[s['type']]['diff_out'] += 1; old = ST[s['st']]
    c = NAME.get(norm(near)); rule = '字の違い→駅名' if c else None
    if not c: c = ALIAS.get(norm(near)); rule = 'aliases（その駅が束ねる乗り換えの駅）' if c else None
    if not c: rows49.append((s['id'], s['town'], s['type'], old['name'], old['tier'], s['walk'], near, walk, '根拠なし', '', '', '', f'「{near}」は地図の452駅の名にも aliases にもない（字の違いをそろえても）')); cls['f49_none'] += 1; continue
    st = min(c, key=lambda q: math.hypot(q['x'] - s['x'], q['y'] - s['y']))
    kind = 'same' if st['id'] == s['st'] else 'move'; cls['f49_' + kind] += 1; bytype[s['type']]['f49_' + kind] += 1
    rows49.append((s['id'], s['town'], s['type'], old['name'], old['tier'], s['walk'], near, walk, rule, st['name'], st['tier'], walk, '駅は同じ・歩きだけ' if kind == 'same' else '駅を変えた'))
    if kind == 'move': changed.append((s['id'], s['town'], s['type'], old['name'], old['tier'], s['walk'], st['name'], st['tier'], walk))
    s['st'] = st['id']; s['walk'] = walk
    continue
  cands = BYNAME[near]
  if len(cands) > 1: multi += 1
  st = min(cands, key=lambda c: math.hypot(c['x'] - s['x'], c['y'] - s['y']))
  old = ST[s['st']]
  changed.append((s['id'], s['town'], s['type'], old['name'], old['tier'], s['walk'], st['name'], st['tier'], walk))
  s['st'] = st['id']; s['walk'] = walk
  cls['diff_in'] += 1; bytype[s['type']]['diff_in'] += 1
out = sys.argv[1]
with open(out, 'w', encoding='utf8') as fh:
  fh.write('// 版0.7 の試しの地図（out7/mk-stfix7.py）。js/data/tokyo23.js の写しで、元の記録の最寄り駅が地図にある候補地の駅と歩きを、元の記録に直した。ゲームには使わない。\n(function (g) {\n  const SIM = (g.SIMDATA = g.SIMDATA || {});\n  SIM.tokyo23 = ' + json.dumps(T, ensure_ascii=False, separators=(',', ':')) + ';\n})(typeof window !== \'undefined\' ? window : globalThis);\n')
P = print
P('# 駅を元の記録の最寄り駅に直した地図・49か所込み（out7/mk-stfix7.py が作る。決定㉖・PLAN.md 13.2）\n')
P(f"- 候補地 {len(T['sites'])}・同じ {cls['same']}・直した（違う駅で地図にある）{cls['diff_in']}・直せない（地図にない駅）{cls['diff_out']}・元の記録がない {cls['nofound']}")
P(f'- 同じ名の駅が2つ以上で、近いほうを選んだ所：{multi}')
up = sum(1 for c in changed if c[7] > c[4]); dn = sum(1 for c in changed if c[7] < c[4])
P(f'- 直した {len(changed)} か所のうち、駅の段が上がる {up}・下がる {dn}・同じ {len(changed) - up - dn}')
P(f"- 歩きが 1,000m を越える所：直す前 {sum(1 for v in W0.values() if v > 1000)}・直したあと {sum(1 for s in T['sites'] if s['walk'] > 1000)}（工場 {sum(1 for s in T['sites'] if s['type'] == 'kojo' and W0[s['id']] > 1000)} → {sum(1 for s in T['sites'] if s['type'] == 'kojo' and s['walk'] > 1000)}）\n")
P('## 属性ごと\n'); P('| 属性 | 同じ | 直した | 直せない | 記録なし |'); P('|---|---|---|---|---|')
for t in ['hanka', 'shogyo', 'office', 'shoten', 'jutaku', 'kojo']:
  c = bytype[t]; P(f"| {t} | {c['same']} | {c['diff_in']} | {c['diff_out']} | {c['nofound']} |")
P(f"- 49か所の当て方：駅は同じで歩きだけ直した {cls['f49_same']}・駅を変えた {cls['f49_move']}・根拠なし（直さない）{cls['f49_none']}\n")
P('## 49か所（元の記録の駅が地図の452駅の名にない所）の1行ずつ\n'); P('| id | 町 | 属性 | 今の駅（段）・歩き | 元の記録の駅・歩き | 当てた規則 | 直した駅（段）・歩き | 何をしたか・根拠がない理由 |'); P('|---|---|---|---|---|---|---|---|')
for r in rows49: P(f'| {r[0]} | {r[1]} | {r[2]} | {r[3]}（{r[4]}）{r[5]}m | {r[6]} {r[7]}m | {r[8]} | ' + (f'{r[9]}（{r[10]}）{r[11]}m' if r[9] else '—') + f' | {r[12]} |')
P('\n## 工場（kojo）で直した所\n'); P('| id | 町 | 前の駅（段）・歩き | 直した駅（段）・歩き |'); P('|---|---|---|---|')
for c in changed:
  if c[2] == 'kojo': P(f'| {c[0]} | {c[1]} | {c[3]}（{c[4]}）{c[5]}m | {c[6]}（{c[7]}）{c[8]}m |')
P('\n## 全部の直した所（id・町・属性・前→後）\n')
P('；'.join(f'{c[0]} {c[1]}［{c[2]}］{c[3]}{c[4]}/{c[5]}→{c[6]}{c[7]}/{c[8]}' for c in changed))
