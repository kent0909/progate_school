#!/usr/bin/env python3
# 版0.7 の論証の検査役の台本（書き手の table7.js・doctable7.js は呼ばない。out7 の出力の SUMMARY5・SUMMARY7 だけを読む）
# 判定の決まりは PLAN.md 13.1（12.1 のまま）を、この台本で書き直したもの：
#   4本：⑪k≧3・⑪m≧2（上位＝上位30%／黒字＝平均の利益＞0）・H1m：M の上位30%≦9・H2m：F・W とも 85% 未満（値がなければ×）
#   壊れ：同じ地図の K0 の同じ列・同じ並べ方と比べ、③④⑤中央⑥⑦off⑧⑨⑫b が K0 で○なのに×、⑪5（ok5）、⑬（書き手のまま／余白2：最小が K0 の最小−1 より下／⑬'：lift が 0.5〜1.5 を外れる）
#   段の比ごと：(a) seed 6 で4本○かつ壊れなし (b) 5 seed のうち4本○が3以上 (c) 壊れのある seed が2以下かつ seed 6 で壊れなし
#   ⑫a：7.9 の5 seed で K0 が⑫a ○の seed のうち、半分を越えて×なら「壊す」
# 使い方：python3 chk7r.py > chk7r.md
import json, os, sys, statistics as st
from collections import defaultdict, Counter

D7 = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'stationmap-kojo-draft', 'out7')
SP = ['s214', 's45', 's65', 's79']; SPL = {'s214': '2', 's45': '4.5', 's65': '6.5', 's79': '7.9'}
SEEDS = [6, 18, 30, 42, 54]
CHK = ['③', '④', '⑤中央', '⑥', '⑦off', '⑧', '⑨', '⑫b']
MODES = ['as', 'tol2', 'p13']; READS = ['T', 'A', 'B']; WINS = ['top', 'pos']

def tag(txt, t):
    for l in txt.split('\n'):
        if l.startswith(t + ' '):
            return json.loads(l[len(t) + 1:])
    return None

runs = defaultdict(dict)
jobs = [l.split(' ')[0] for l in open(os.path.join(D7, 'jobs7.txt'), encoding='utf8') if l.strip()]
nread = 0; miss = []
for j in jobs:
    p = os.path.join(D7, j + '.txt')
    if not os.path.exists(p): miss.append(j); continue
    t = open(p, encoding='utf8').read()
    s5, s7 = tag(t, 'SUMMARY5'), tag(t, 'SUMMARY7')
    if not s5 or not s7: miss.append(j); continue
    g, s, so = j.rsplit('_', 2)
    runs[g][(s, int(so[2:]))] = {'s5': s5, 's7': s7}
    nread += 1

def mapof(g): return 'T' if g.startswith('T_') or g.startswith('F_T_') else 'O'
def base(g, which, k):
    b = ('T_' if mapof(g) == 'T' else '') + which
    return runs[b].get(k)

def h2ok(h): return h.get('F') is not None and h.get('W') is not None and h['F'] * 100 < 85 and h['W'] * 100 < 85
def ok4(r, R, w, h1=9):
    if not r: return False
    x = r['s7']['read'][R]
    return (x['kTop'] if w == 'top' else x['kPos']) >= 3 and (x['mTop'] if w == 'top' else x['mPos']) >= 2 and x['mTop'] <= h1 and h2ok(x.get('H2raw') or {})
def p13(x): return min(x['c13']) >= 25
def lok(v): return v is not None and 0.5 <= v <= 1.5
def broke(g, k, mode, R, no115=False):
    b = base(g, 'K0', k); r = runs[g].get(k)
    if not b or not r: return None
    bx, rx = b['s7']['read'][R], r['s7']['read'][R]
    L = [c for c in CHK if b['s5']['passB'].get(c) and not r['s5']['passB'].get(c)]
    if bx['ok5'] and not rx['ok5'] and not no115: L.append('⑪5')
    if p13(bx) and not p13(rx):
        if mode == 'as': L.append('⑬')
        if mode == 'tol2' and min(rx['c13']) < min(bx['c13']) - 1: L.append('⑬')
    if mode == 'p13' and lok(bx['lift']) and not lok(rx['lift']): L.append("⑬'")
    return L
def judge(g, mode, R, w, no115=False, h1=9, spans=SP):
    G = runs[g]; sp = []
    for s in spans:
        a = broke(g, (s, 6), mode, R, no115)
        nok = sum(ok4(G.get((s, so)), R, w, h1) for so in SEEDS)
        nbr = sum(1 for so in SEEDS if (broke(g, (s, so), mode, R, no115) or []))
        pa = ok4(G.get((s, 6)), R, w, h1) and a is not None and not a
        if pa and nok >= 3 and nbr <= 2: sp.append(SPL[s])
    S = [so for so in SEEDS if base(g, 'K0', ('s79', so)) and base(g, 'K0', ('s79', so))['s5']['passB'].get('⑫a')]
    c12 = False
    if len(S) > 2 and all(G.get(('s79', so)) for so in SEEDS):
        x = sum(1 for so in S if not G[('s79', so)]['s5']['passB'].get('⑫a'))
        c12 = x > len(S) / 2
    full = len(sp) == len(spans) and not c12
    return ('○' if full else ('△' + ','.join(sp) if sp else '×')), full

groups = [g for g in runs if g not in ('K0', 'T_K0')]
J = {}
for g in groups:
    for R in READS:
        for w in WINS:
            for m in MODES:
                J[(g, R, w, m)] = judge(g, m, R, w)

out = []
P = out.append
P('<!-- 台本 chk7r.py の出力。手で書き換えない -->')
P(f'# chk7r.md（版0.7 の論証の検査役。out7 の {nread} 本を読んだ。読めなかった本数 {len(miss)}）\n')

# 1章：書き手の doctable7.md と、自分の判定の突き合わせ（元・較正の T上位／A上位 の升）
P('## 1. 自分の判定と書き手の表（doctable7.md）の突き合わせ')
dt = open(os.path.join(D7, 'doctable7.md'), encoding='utf8').read().split('\n')
nchk = 0; ndiff = []
for l in dt:
    if not l.startswith('| ') or l.startswith('| 候補') or l.startswith('|---'): continue
    c = [x.strip() for x in l.strip('|').split('|')]
    name = c[0]
    forms = [(name if name in runs else 'V_' + name), ('F_' + name if 'F_' + name in runs else 'F_V_' + name),
             ('T_' + name if 'T_' + name in runs else 'T_V_' + name), ('F_T_' + name if 'F_T_' + name in runs else 'F_T_V_' + name)]
    for fi, g in enumerate(forms):
        cell = c[1 + fi]
        if cell == '—' or g not in runs: continue
        parts = [p.split('/') for p in cell.split('｜')]
        mine = [[J[(g, R, w, m)][0] for m in MODES] for (R, w) in [('T', 'top'), ('T', 'pos'), ('A', 'top'), ('A', 'pos')]]
        for a, b in zip(parts, mine):
            for x, y in zip(a, b):
                nchk += 1
                if x != y: ndiff.append((g, x, y))
P(f'- 升を {nchk} 個比べた。違い {len(ndiff)} 個。' + ('' if not ndiff else '違い：' + '、'.join(f'{g}:{x}→{y}' for g, x, y in ndiff[:20])))

# 2章：通る／18 と、B を除いた通る／12、司令塔の勧め（6-2 較正・6-3 直した地図・6-12 A を主）を全部当てた数え方
def n18(g, reads=READS):
    return sum(J[(g, R, w, m)][1] for R in reads for w in WINS for m in MODES) if g in runs else None
def cand_forms(c):
    f = lambda p: (p + c) if (p + c) in runs else ((p + 'V_' + c) if (p + 'V_' + c) in runs else None)
    return [f(''), f('F_'), f('T_'), f('F_T_')]
CANDS = ['KO2', 'mJ1', 'P3a', 'P3b', 'P4a', 'P4b', 'm1r', 'm2r', 'm1m2r', 'mJo_F', 'mJo_X', 'mJx_P', 'A_m8_mid', 'C1_m8_k06875', 'C1_m8_k08125', 'C2_m8c_k075', 'C2_m8c_k0875',
         'C3_m4r07_m8k05', 'C3_m4r09_m8k075', 'C3_m7e1_m8k05', 'C3_m7e1_m8k075', 'C4_cD_k075', 'C4_floor_m8k075', 'C4d_mA_a08', 'X_m4hi_m8lo', 'X_m8_k0875', 'A_m4_hi', 'X_m4hi_m7hi', 'C3_m4r05_m7e05']
P('\n## 2. 数え方を変えたときの「通る」の数（元較正・元固定・直較正・直固定）')
P('| 候補 | 18（T・A・B） | 12（B を除く：T・A） | 6（A だけ） | 6（T だけ） | 勧めの全部（直較正・A・上位黒字×⑬3）/6 | 同（直較正・A・上位）/3 |')
P('|---|---|---|---|---|---|---|')
def fmtl(L): return '・'.join('—' if x is None else str(x) for x in L)
for c in CANDS:
    F = cand_forms(c)
    r18 = [n18(g) if g else None for g in F]
    r12 = [n18(g, ['T', 'A']) if g else None for g in F]
    rA = [n18(g, ['A']) if g else None for g in F]
    rT = [n18(g, ['T']) if g else None for g in F]
    g = F[2]
    rec6 = sum(J[(g, 'A', w, m)][1] for w in WINS for m in MODES) if g else None
    rec3 = sum(J[(g, 'A', 'top', m)][1] for m in MODES) if g else None
    P(f'| {c} | {fmtl(r18)} | {fmtl(r12)} | {fmtl(rA)} | {fmtl(rT)} | {"—" if rec6 is None else rec6} | {"—" if rec3 is None else rec3} |')

# 3章：B の並べ方の土台。仕組みなしの K0・KO2 でも B で M が上位30%に入る
def medv(L):
    L = [x for x in L if x is not None]
    return (st.median(L), min(L), max(L)) if L else None
P('\n## 3. 並べ方ごとの M の上位30%（20列の中央・最小〜最大）と、H1m（≦9）を越える列の数')
P('| 組 | T | A | B | A で 9 を越える列 | B で 9 を越える列 | B で 2 以上の列 |')
P('|---|---|---|---|---|---|---|')
for g in ['K0', 'KO2', 'T_K0', 'T_KO2', 'mJ1', 'F_mJ1', 'T_mJ1', 'F_T_mJ1', 'P3a', 'T_P3a', 'P4b', 'F_P4b', 'T_P4b', 'mJo_F', 'mJo_X', 'm2r', 'T_m2r', 'V_C2_m8c_k075', 'T_V_C2_m8c_k075', 'V_C4_cD_k075', 'T_V_C4_cD_k075', 'V_A_m8_mid', 'T_V_A_m8_mid']:
    if g not in runs: continue
    v = {R: [runs[g][k]['s7']['read'][R]['mTop'] for k in runs[g]] for R in READS}
    f = lambda L: '%g（%g〜%g）' % medv(L)
    P(f'| {g} | {f(v["T"])} | {f(v["A"])} | {f(v["B"])} | {sum(x > 9 for x in v["A"])}/20 | {sum(x > 9 for x in v["B"])}/20 | {sum(x >= 2 for x in v["B"])}/20 |')

# 4章：H1m の線を動かすと（9→10・11）。直した地図の A で、mJ1・P3a・P4b がどうなるか
P('\n## 4. H1m の線（M の上位30% ≦ 9）を 10・11 にしたときの判定（直較正・A・上位。⑬ 3通り）')
P('| 組 | H1m≦9 | ≦10 | ≦11 |')
P('|---|---|---|---|')
for g in ['T_mJ1', 'F_T_mJ1', 'T_P3a', 'T_P3b', 'T_P4b', 'T_m2r', 'T_V_C2_m8c_k075', 'T_V_C4_cD_k075']:
    if g not in runs: continue
    row = []
    for h in [9, 10, 11]:
        row.append('/'.join(judge(g, m, 'A', 'top', h1=h)[0] for m in MODES))
    P(f'| {g} | ' + ' | '.join(row) + ' |')

# 5章：P3 の内訳（住工混在の町／工場のまま）。工場のままの町が上位30%に入った列の数
P('\n## 5. P3 の内訳：工場のままの町（restN）が上位30%に入った列（20列のうち）と、mJ1 で同じ町（P3 の線の外）が入った列')
for g in ['P3a', 'P3b', 'T_P3a', 'T_P3b', 'F_P3a', 'F_T_P3a']:
    if g not in runs: continue
    for R in ['T', 'A']:
        L = [runs[g][k]['s7']['read'][R]['p3'] for k in runs[g]]
        P(f'- {g} {R}：住工混在の町 n={L[0]["n"]} の上位30% 中央 {st.median([x["top"] for x in L])}、工場のまま n={L[0]["restN"]} の上位30% 中央 {st.median([x["restTop"] for x in L])}、工場のままが1以上の列 {sum(x["restTop"] > 0 for x in L)}/20')
# P3a の11か所＝夜間人口≧4,988。mJ1 で勝つ町が、その11か所の外にあるか
s3 = set()
for k, r in runs['P3a'].items():
    pass
def winners(g, R):
    C = Counter()
    for k, r in runs[g].items():
        for n in r['s7']['read'][R]['mNames']: C[n] += 1
    return C
# P3a の住工混在の町の名：P3a の T の mNames は全部その町のはず。B の名と restTop から割り出せないので、mJ1 と P3a の勝つ名の集合を比べる
for R in ['T', 'A']:
    a, b = winners('mJ1', R), winners('P3a', R)
    only = {n: a[n] for n in a if n not in b}
    P(f'- 元較正 {R}：mJ1 で勝つ名 {len(a)} か所、P3a で勝つ名 {len(b)} か所。mJ1 にだけ出る名：{only if only else "なし"}')
for R in ['T', 'A']:
    a, b = winners('T_mJ1', R), winners('T_P3a', R)
    only = {n: a[n] for n in a if n not in b}
    P(f'- 直較正 {R}：T_mJ1 で勝つ名 {len(a)} か所、T_P3a で勝つ名 {len(b)} か所。T_mJ1 にだけ出る名：{only if only else "なし"}')

# 6章：勝つ名の集まり方（20列のうち入った列の数）。遊ぶ人の問いになるか（毎回同じか）の材料
P('\n## 6. 勝つ M の名の集まり方（T・A。20列のうち上位30%に入った列の数）')
P('| 組 | 並べ方 | 1列以上の名の数 | 20列とも入る名の数 | 10列以上の名の数 | 1〜9列の名の数 | 上の名（列） |')
P('|---|---|---|---|---|---|---|')
for g in ['KO2', 'mJ1', 'T_mJ1', 'P3a', 'T_P3a', 'P4b', 'F_P4b', 'T_P4b', 'mJo_F', 'm2r', 'T_m2r', 'V_C2_m8c_k075', 'T_V_C2_m8c_k075', 'V_C4_cD_k075', 'T_V_C4_cD_k075', 'V_A_m8_mid']:
    if g not in runs: continue
    for R in ['T', 'A']:
        C = winners(g, R)
        top = '・'.join(f'{n} {v}' for n, v in C.most_common(5))
        P(f'| {g} | {R} | {len(C)} | {sum(v == 20 for v in C.values())} | {sum(v >= 10 for v in C.values())} | {sum(1 <= v <= 9 for v in C.values())} | {top} |')

# 7章：⑪5 を壊れから外すと増える数（自分の数え）。どの候補に効くか
P('\n## 7. ⑪5 を壊れから外したときの「通る／18」の増え（元較正。自分の数え）')
P('| 組 | 外さない | 外す | 増え |')
P('|---|---|---|---|')
inc = []
for g in sorted(groups):
    a = sum(J[(g, R, w, m)][1] for R in READS for w in WINS for m in MODES)
    b = sum(judge(g, m, R, w, no115=True)[1] for R in READS for w in WINS for m in MODES)
    if b != a: inc.append((g, a, b))
for g, a, b in inc: P(f'| {g} | {a} | {b} | {b - a} |')
P(f'- 増える組 {len(inc)}、減る組 {sum(1 for g, a, b in inc if b < a)}。')

# 8章：「18の全部で通る組はない」は、T で通り B で通る、を同時に要るから。T・A の12で全部通る組
P('\n## 8. B を除いた12の数え方の全部で通る組（4つの形のどれか）')
full12 = [(g, n18(g, ['T', 'A'])) for g in sorted(groups) if n18(g, ['T', 'A']) == 12]
P('- ' + ('、'.join(g for g, _ in full12) if full12 else 'なし') + f'（{len(full12)} 組）')
fullB = [g for g in sorted(groups) if n18(g, ['B']) == 6]
P(f'- B の6つの全部で通る組：{"、".join(fullB) if fullB else "なし"}')
both = [g for g in sorted(groups) if n18(g, ['T']) >= 1 and n18(g, ['B']) >= 1]
P(f'- T で1つ以上かつ B で1つ以上通る組：{"、".join(both) if both else "なし"}')

# 9章：P4b と mJ1 の比べ（同じ形どうし、18・12・A の6）
P('\n## 9. P4b と mJ1 の比べ（形ごと）')
for c1, c2 in [('mJ1', 'P4b'), ('mJ1', 'P3a'), ('mJ1', 'm2r'), ('mJ1', 'mJo_F')]:
    F1, F2 = cand_forms(c1), cand_forms(c2)
    for lab, rd in [('18', READS), ('12（T・A）', ['T', 'A'])]:
        a = [n18(g, rd) if g else None for g in F1]; b = [n18(g, rd) if g else None for g in F2]
        dom = all(x is None or y is None or y >= x for x, y in zip(a, b))
        P(f'- {c2} 対 {c1}（{lab}）：{fmtl(b)} 対 {fmtl(a)}。{c2} がどの形でも以上：{"はい" if dom else "いいえ"}')

# 10章：mJ1 の元較正で、T 上位の 4.5 で落ちる理由（列ごとの壊れ）
P('\n## 10. mJ1（元較正）の 4.5 の列ごとの壊れ（T・書き手のまま／余白2）')
for so in SEEDS:
    P(f'- s45 seed {so}：4本 T上位 {ok4(runs["mJ1"][("s45", so)], "T", "top")}、壊れ（書き手のまま）{broke("mJ1", ("s45", so), "as", "T")}、（余白2）{broke("mJ1", ("s45", so), "tol2", "T")}')


# 11章：打ち手で救える名（A では10列以上、T では5列以下）。遊ぶ人の工夫が勝ち負けを分ける町の数
out.append('\n## 11. 打ち手で救える M の名（A で10列以上入り、T では5列以下）と、M の上位30% の A−T（中央）')
out.append('| 組 | 救える名の数 | 名（T 列→A 列） | M の上位30% T→A（中央） |')
out.append('|---|---|---|---|')
for g in ['KO2', 'T_KO2', 'mJ1', 'T_mJ1', 'P3a', 'T_P3a', 'P4b', 'T_P4b', 'm2r', 'T_m2r', 'm1r', 'T_m1r', 'mJo_F', 'V_C2_m8c_k075', 'T_V_C2_m8c_k075', 'V_C4_cD_k075', 'T_V_C4_cD_k075', 'V_A_m8_mid', 'T_V_A_m8_mid', 'V_C3_m4r07_m8k05', 'T_V_C3_m4r07_m8k05']:
    if g not in runs: continue
    t, a = winners(g, 'T'), winners(g, 'A')
    sv = [(n, t.get(n, 0), a[n]) for n in a if a[n] >= 10 and t.get(n, 0) <= 5]
    mt = st.median([runs[g][k]['s7']['read']['T']['mTop'] for k in runs[g]]); ma = st.median([runs[g][k]['s7']['read']['A']['mTop'] for k in runs[g]])
    out.append(f'| {g} | {len(sv)} | {"・".join(f"{n} {x}→{y}" for n, x, y in sv) or "—"} | {mt:g}→{ma:g} |')
if __name__ == '__main__':
    print('\n'.join(out))
