# 落ちる段の比の中身（列ごと：4本の各線と壊れ）。chk7r.py の判定をそのまま使う
# 使い方：python3 diag7r.py <組> <並べ方 T|A|B> <読み top|pos> > 出力
import sys, runpy
L = runpy.run_path('chk7r.py', run_name='lib')
g, R, w = sys.argv[1], sys.argv[2], sys.argv[3]
runs, broke, SP, SEEDS = L['runs'], L['broke'], L['SP'], L['SEEDS']
print(f'# {g} {R} {w}')
for s in SP:
    for so in SEEDS:
        x = runs[g][(s, so)]['s7']['read'][R]
        h = x.get('H2raw') or {}
        k = x['kTop'] if w == 'top' else x['kPos']; m = x['mTop'] if w == 'top' else x['mPos']
        print(f"{s} seed{so}: ⑪k {k}{'○' if k>=3 else '×'} ⑪m {m}{'○' if m>=2 else '×'} H1m {x['mTop']}{'○' if x['mTop']<=9 else '×'} H2m F{h.get('F')} W{h.get('W')}{'○' if L['h2ok'](h) else '×'} 壊れ as{broke(g,(s,so),'as',R)} tol2{broke(g,(s,so),'tol2',R)} p13{broke(g,(s,so),'p13',R)}")
