# 板橋区 平成21年経済センサス基礎調査 第3表（町丁目別・産業中分類）から、町丁目ごとの
# 総数・製造業・飲食店・持ち帰り配達 の事業所数と従業者数を取り出す。
# 入力：pdftotext -layout の出力。出力：TSV。合計が区の総数と合うかを最後に確かめる。
import sys, re
txt = open(sys.argv[1], encoding='utf8').read()
pages = txt.split('\f')
NUM = re.compile(r'(?:\d{1,3}(?:,\d{3})*|‐|－|-|…|χ|x|X)')
def toks(s):
    return [t for t in re.findall(r'\d{1,3}(?:,\d{3})+|\d+|‐|－|χ|x|X|…', s)]
def val(t):
    return 0 if t in ('‐','－','…') else (None if t in ('χ','x','X') else int(t.replace(',','')))
want = {'総数':'tot','製造業':'mfg','飲食店':'eat','持ち帰り・配達飲食サービス業':'take','卸売業，小売業':'retail'}
rows = {}   # town -> key -> (n, emp)
order = []
blocks = []
for p in pages:
    if '事業所数従業者数' not in p.replace(' ', ''): continue
    if re.search(r'経営組織|開設時期|個\s*人', p): continue
    L = p.split('\n')
    hi = [i for i,l in enumerate(L) if l.replace(' ','').startswith('事業所数従業者数')]
    if not hi: continue
    h = hi[0]
    # 町名の行：h の直前の行から探す（「総数」を含む左頁は 総数 を除く）
    nm = None
    for j in range(h-1, max(-1,h-4), -1):
        s = L[j].strip()
        if re.search(r'[丁町目地]', s) and not s.startswith('産'):
            nm = s; break
    if nm is None: continue
    nm2 = re.sub(r'^\s*総\s+数', '', nm)
    hasTot = nm2 != nm
    from collections import Counter
    cnt = Counter(len(toks(l)) for l in L[h+1:] if len(toks(l)) >= 2)
    if not cnt: continue
    ncol = cnt.most_common(1)[0][0] // 2 - (1 if hasTot else 0)
    parts = [re.sub(r'\s', '', x) for x in re.split(r'\s{2,}', nm2) if x.strip()]
    m = []
    for x in parts:
        if m and len(m[-1]) == 1: m[-1] += x
        else: m.append(x)
    parts = m
    if len(parts) != ncol:
        parts2 = []
        for x in parts: parts2 += re.findall(r'.+?(?:丁目|町(?![０-９0-9]))|.+$', x)
        parts = parts2
    if len(parts) != ncol:
        sys.stderr.write('name mismatch %s ncol=%d\n' % (parts, ncol)); continue
    names = parts
    data = []
    for l in L[h+1:]:
        lab = re.sub(r'[\s\d,‐－χ…]', '', l)
        tk = toks(l)
        if len(tk) >= 2*len(names) and len(tk) <= 2*len(names)+2:
            data.append((lab, tk[-2*len(names):]))
    blocks.append((names, hasTot, data))
# 左頁（ラベルあり）の並びを、つづく右頁（ラベルなし）に当てる
lastLabels = None
for names, hasTot, data in blocks:
    labs = [d[0] for d in data]
    if any(labs): lastLabels = labs
    use = labs if any(labs) else lastLabels
    if use is None or len(use) != len(data):
        # ラベルの数が合わない頁は飛ばし、報告する
        sys.stderr.write('skip page towns=%s nrow=%d nlab=%s\n' % (names[:2], len(data), None if use is None else len(use)))
        continue
    for lab, (_, tk) in zip(use, data):
        key = want.get(lab)
        if not key: continue
        for k, nmx in enumerate(names):
            if nmx not in rows: rows[nmx] = {}; order.append(nmx)
            rows[nmx][key] = (val(tk[2*k]), val(tk[2*k+1]))
print('town\t' + '\t'.join(f'{k}_n\t{k}_emp' for k in want.values()))
for t in order:
    r = rows[t]
    print(t + '\t' + '\t'.join('\t'.join('' if r.get(k) is None else str(x) for x in (r.get(k) or ('',''))) for k in want.values()))
tot = {k: sum((rows[t].get(k) or (0,0))[0] or 0 for t in order) for k in want.values()}
sys.stderr.write('towns=%d sums=%s (区の総数: tot 21062, mfg 2528, eat 2600, take 200)\n' % (len(order), tot))
