# 判定役：今の地図（js/data/tokyo23.js）と、書き手の直した地図（out6/maps/tokyo23-stfix.js）を候補地ごとに比べる（mk-stfix.py は使わない）
# 使い方：python3 -I stfix-diff.py <repo の boki2> > stfix-diff.txt
import json, sys, os
B = sys.argv[1]
def load(p):
    s = open(p, encoding='utf8').read(); i = s.index('SIM.tokyo23 = ') + len('SIM.tokyo23 = ')
    return json.JSONDecoder().raw_decode(s[i:])[0]
a = load(os.path.join(B, 'js/data/tokyo23.js'))
b = load(os.path.join(B, 'docs/analysis/stationmap-kojo-draft/out6/maps/tokyo23-stfix.js'))
ta = {s['id']: s['tier'] for s in a['stations']}; tb = {s['id']: s['tier'] for s in b['stations']}
print('駅の表：今', len(a['stations']), '直した', len(b['stations']), '駅の表が同じ', a['stations'] == b['stations'])
sa = {s['id']: s for s in a['sites']}; sb = {s['id']: s for s in b['sites']}
print('候補地：今', len(sa), '直した', len(sb), 'id が同じ', set(sa) == set(sb))
ch = [i for i in sa if sa[i]['st'] != sb[i]['st'] or sa[i]['walk'] != sb[i]['walk']]
chst = [i for i in sa if sa[i]['st'] != sb[i]['st']]
print('駅か歩きが違う', len(ch), '・駅が違う', len(chst))
up = sum(1 for i in chst if tb[sb[i]['st']] > ta[sa[i]['st']]); dn = sum(1 for i in chst if tb[sb[i]['st']] < ta[sa[i]['st']])
print('駅の段：上がる', up, '下がる', dn, '同じ', len(chst) - up - dn)
print('歩き 1,000m 超：今', sum(1 for s in a['sites'] if s['walk'] > 1000), '直した', sum(1 for s in b['sites'] if s['walk'] > 1000))
print('工場で歩き 1,000m 超：今', sum(1 for s in a['sites'] if s['walk'] > 1000 and s['type'] == 'kojo'), '直した', sum(1 for s in b['sites'] if s['walk'] > 1000 and s['type'] == 'kojo'))
print('工場で駅が違う', sum(1 for i in chst if sa[i]['type'] == 'kojo'))
other = [i for i in sa if {k: v for k, v in sa[i].items() if k not in ('st', 'walk')} != {k: v for k, v in sb[i].items() if k not in ('st', 'walk')}]
print('駅と歩きのほかの値が違う候補地', len(other), other[:5])
