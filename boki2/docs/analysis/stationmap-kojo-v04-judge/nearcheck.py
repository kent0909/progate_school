# 判定役：nearest4.md を地価の元の記録（raw の L01-26・L02-26）に当たって確かめる。nearest4.py は使わない。
# 無作為の20か所（random.Random(20261204) で981から）と X5o の5か所の全部。総数（同じ・違う地図にある・地図にない）も数え直す。
import json, os, re, zipfile, random, collections
H = os.path.dirname(os.path.abspath(__file__)); B = os.path.join(H, '..', '..', '..')
RAW = os.path.join(B, 'research', 'raw', 'geo', 'geodata')
def feats(fn, suf):
    z = zipfile.ZipFile(os.path.join(RAW, fn)); n = [x for x in z.namelist() if x.endswith(suf) and 'Shift' not in x][0]
    return json.loads(z.read(n).decode('utf-8'))['features']
rec = {}
for f in feats('L01-26-13.xlsx', '.geojson'):
    p = f['properties']; rec['公示 %s-%s-%s' % (p['L01_001'], p['L01_002'], p['L01_003'])] = ('L01', p['L01_048'], p['L01_050'])
for f in feats('L02-26-13.xlsx', '.geojson'):
    p = f['properties']; rec['調査 %s-%s-%s' % (p['L02_020'], p['L02_001'], p['L02_002'])] = ('L02', p['L02_045'], p['L02_046'])
t = open(os.path.join(B, 'js', 'data', 'tokyo23.js'), encoding='utf8').read()
T, _ = json.JSONDecoder().raw_decode(t[t.index('SIM.tokyo23 = ') + 14:])
st = {s['id']: s['name'] for s in T['stations']}; names = set(st.values())
md = open(os.path.join(H, '..', 'stationmap-kojo-draft', 'out4', 'nearest4.md'), encoding='utf8').read()
def cls(s):
    r = rec.get(s['l01']);
    if not r: return 'nofound', None, None, None
    a = st[s['st']]; return ('same' if r[1] == a else 'diff_in' if r[1] in names else 'diff_out'), r[0], r[1], r[2]
c = collections.Counter(cls(s)[0] for s in T['sites']); print('全部', len(T['sites']), dict(c))
rnd = random.Random(20261204); pick = rnd.sample(T['sites'], 20)
x5o = [s for s in T['sites'] if s['town'] in ('新木場4丁目', '臨海町3丁目', '港南5丁目', '東糀谷6丁目', '堀船2丁目') and s['type'] == 'kojo']
print('| 選び | id | 町 | 属性 | 地価の番号 | 割り当てた駅 | 地図の walk | 元の記録の最寄り駅（raw） | 元の記録の歩き（raw、L02 は 0→30・1→80 にする前の値） | 自分の分け | nearest4.md の行 | 合う |')
print('|---|---|---|---|---|---|---|---|---|---|---|---|')
for tag, arr in (('無作為', pick), ('X5o', x5o)):
    for s in arr:
        k, src, near, w = cls(s); w2 = {0: 30, 1: 80}.get(w, w) if src == 'L02' else w
        m = re.search(r'^- %s %s（[a-z]+）(\S+) (\d+)m → 元 (\S+) (\S+)m（(\w+)）$' % (re.escape(s['id']), re.escape(s['town'])), md, re.M)
        if k == 'same': ok = m is None; line = '（4章に無い＝同じ）' if m is None else m.group(0)
        else: ok = bool(m) and m.group(3) == near and m.group(4) == str(w2) and m.group(5) == k and m.group(2) == str(s['walk']); line = m.group(0)[2:] if m else '見つからない'
        print(f"| {tag} | {s['id']} | {s['town']} | {s['type']} | {s['l01']} | {st[s['st']]} | {s['walk']} | {near} | {w} | {k} | {line} | {'○' if ok else '×'} |")
# 足し：違う所（319）から無作為に20（random.Random(1204)。k=10 のときの10個はこの20の頭の10と同じ）と東雲2丁目
diff = [s for s in T['sites'] if cls(s)[0] in ('diff_in', 'diff_out')]; print('\n違う所', len(diff))
for s in random.Random(1204).sample(diff, 20) + [s for s in T['sites'] if s['id'] == 's142-2']:
    k, src, near, w = cls(s); w2 = {0: 30, 1: 80}.get(w, w) if src == 'L02' else w
    m = re.search(r'^- %s %s（[a-z]+）(\S+) (\d+)m → 元 (\S+) (\S+)m（(\w+)）$' % (re.escape(s['id']), re.escape(s['town'])), md, re.M)
    ok = bool(m) and m.group(3) == near and m.group(4) == str(w2) and m.group(5) == k and m.group(2) == str(s['walk'])
    print(f"| 違う所から | {s['id']} | {s['town']} | {s['type']} | {s['l01']} | {st[s['st']]} | {s['walk']} | {near} | {w} | {k} | {m.group(0)[2:] if m else '見つからない'} | {'○' if ok else '×'} |")
