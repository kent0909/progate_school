# walk_d10d11.py — P6 の論証の検査役の数え。決定㉛（D10）と㉜（D11）を、stfix7 の材料で数える。
# 元の記録の読み方・直し方は ../stationmap-kojo-draft/out7/mk-stfix7.py と同じ（写し。元は書き換えない・地図も書かない）。
# 数えること：(1) 直した地図で歩きが 1,000m を越える14か所の中身（どの直しの区分か・元の記録の歩き・属性）
#             (2) 直した地図で「カードの歩き（地図の walk）」と「元の記録の歩き」が違う候補地の数（区分ごと）
# 使い方：python3 -I walk_d10d11.py > walk_d10d11.md
import json, os, zipfile, collections, math, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..', '..')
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
def norm(n):
  n = unicodedata.normalize('NFKC', n).replace('ケ', 'ヶ').replace('ヵ', 'ヶ')
  for p in ['都営', '地下鉄', '西武', '京成', '東武']:
    if n.startswith(p) and len(n) >= len(p) + 2: n = n[len(p):]
  return n
NAME = collections.defaultdict(list); ALIAS = collections.defaultdict(list)
for st0 in T['stations']:
  NAME[norm(st0['name'])].append(st0)
  for a in (st0.get('aliases') or []): ALIAS[norm(a)].append(st0)
rows = []  # (site, 区分, 元の駅, 元の歩き, 直した後の walk, 前の walk)
for s in T['sites']:
  r = REC.get(s['l01']); w0 = s['walk']
  if r is None: rows.append((s, 'nofound', None, None, w0, w0)); continue
  near, walk = r; asg = ST[s['st']]['name']
  if near == asg: rows.append((s, 'same', near, walk, w0, w0)); continue
  if near not in BYNAME:
    c = NAME.get(norm(near)) or ALIAS.get(norm(near))
    if not c: rows.append((s, 'f49_none', near, walk, w0, w0)); continue
    st = min(c, key=lambda q: math.hypot(q['x'] - s['x'], q['y'] - s['y']))
    rows.append((s, 'f49_same' if st['id'] == s['st'] else 'f49_move', near, walk, walk, w0)); continue
  rows.append((s, 'diff_in', near, walk, walk, w0))
P = print
P('# walk_d10d11（P6 の論証の検査役の台本 walk_d10d11.py の出力）\n')
P(f'- 候補地 {len(rows)}・区分：' + '・'.join(f'{k} {v}' for k, v in collections.Counter(r[1] for r in rows).items()))
over = [r for r in rows if r[4] > 1000]
P(f'- 直した地図で歩き（カード）が 1,000m を越える所：{len(over)}（工場 {sum(1 for r in over if r[0]["type"] == "kojo")}）。直す前：{sum(1 for r in rows if r[5] > 1000)}\n')
P('## (1) 直した地図で 1,000m を越える所の1行ずつ\n')
P('| id | 町 | 属性 | 区分 | 地図の駅 | 元の記録の駅 | 元の記録の歩き | カードの歩き（直した後） | 直す前の歩き | 元の記録の歩きも 1,000m 越えか |')
P('|---|---|---|---|---|---|---|---|---|---|')
for r in sorted(over, key=lambda r: r[0]['type']):
  s = r[0]; P(f"| {s['id']} | {s['town']} | {s['type']} | {r[1]} | {ST[s['st']]['name'] if r[1] in ('same','f49_none') else '（直した駅）'} | {r[2]} | {r[3]} | {r[4]} | {r[5]} | {'はい' if (r[3] or 0) > 1000 else 'いいえ'} |")
P('')
P(f"- 区分の内訳：" + '・'.join(f'{k} {v}' for k, v in collections.Counter(r[1] for r in over).items()))
P(f"- 属性の内訳：" + '・'.join(f'{k} {v}' for k, v in collections.Counter(r[0]['type'] for r in over).items()))
P(f"- うち元の記録の歩きも 1,000m を越える：{sum(1 for r in over if (r[3] or 0) > 1000)}・元の記録では 1,000m 以下（カードだけ越える）：{sum(1 for r in over if r[3] is not None and r[3] <= 1000)}")
wang = [r for r in over if r[0].get('area') == 'wangan']
P(f"- 湾岸の印（area wangan）のある所：{len(wang)}（地図データに area がない場合は0）\n")
P('## (2) 直した地図でカードの歩きと元の記録の歩きが違う所（D11）\n')
diff = [r for r in rows if r[3] is not None and r[4] != r[3]]
P(f'- 違う所：{len(diff)}（工場 {sum(1 for r in diff if r[0]["type"] == "kojo")}）。区分の内訳：' + '・'.join(f'{k} {v}' for k, v in collections.Counter(r[1] for r in diff).items()))
d = [abs(r[4] - r[3]) for r in diff]
if d:
  d.sort(); P(f'- 差の大きさ：中央 {d[len(d)//2]}m・最大 {d[-1]}m・100m を越える {sum(1 for x in d if x > 100)}・300m を越える {sum(1 for x in d if x > 300)}')
P(f"- 直す前の地図で違う所（参考）：{sum(1 for r in rows if r[3] is not None and r[5] != r[3])}")
P('\n### 違う所のうち工場と、差が 300m を越える所\n')
P('| id | 町 | 属性 | 区分 | 元の記録の駅・歩き | カードの歩き |'); P('|---|---|---|---|---|---|')
for r in diff:
  if r[0]['type'] == 'kojo' or abs(r[4] - r[3]) > 300:
    s = r[0]; P(f"| {s['id']} | {s['town']} | {s['type']} | {r[1]} | {r[2]} {r[3]}m | {r[4]}m |")
