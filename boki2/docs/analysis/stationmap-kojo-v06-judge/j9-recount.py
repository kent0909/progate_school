# 判定役：丸めた H2m がちょうど85の6列を、SUMMARY6 の mDetail から丸める前の値で数え直す（j9raw.js は使わない）
# H2m（PLAN 11.1）＝規則（F の大きい順・W の大きい順）で世界ごとに M の上2か所を選び上位30%に入った数の和 ÷ その世界の利益の上2か所が上位30%に入った数の和
import json, sys, os
D = sys.argv[1]
cols = [('C2_m8c_k0875','s214',18),('C3_m7e1_m8k075','s214',6),('C5_m8k075','s214',18),('F_C2_m8c_k0875','s214',18),('F_C3_m7e1_m8k075','s214',6),('F_C5_m8k075','s214',18)]
for g, s, so in cols:
    L = open(os.path.join(D, f'{g}_{s}_so{so}.txt'), encoding='utf8').read().split('\n')
    md = json.loads(next(l for l in L if l.startswith('SUMMARY6 '))[9:])['mDetail']
    s5 = json.loads(next(l for l in L if l.startswith('SUMMARY5 '))[9:])
    K = len(md[0]['w']); res = {}
    for key in ['F', 'W']:
        num = den = 0; ties = 0
        for k in range(K):
            byop = sorted(range(len(md)), key=lambda i: -md[i]['w'][k][4])
            if md[byop[1]]['w'][k][4] == md[byop[2]]['w'][k][4]: ties += 1
            den += sum(md[i]['w'][k][0] for i in byop[:2])
            byv = sorted(range(len(md)), key=lambda i: -md[i][key])
            num += sum(md[i]['w'][k][0] for i in byv[:2])
        res[key] = (num, den, ties)
    print(f"{g} {s} seed {so}: F {res['F'][0]}/{res['F'][1]}={100*res['F'][0]/res['F'][1]:.2f}%  W {res['W'][0]}/{res['W'][1]}  台本の丸め F {s5['H2m']['F']} W {s5['H2m']['W']}  2位と3位の利益が同じ世界 {res['F'][2]}")
