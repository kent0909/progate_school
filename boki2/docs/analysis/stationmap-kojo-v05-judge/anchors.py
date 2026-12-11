# 判定役 v05：web:kojo5 の6本のノートの anchors と、設計書が [[…|「語句」]] で引いた語句が、PDF から抜いた文字（pdftext.sh の出力）にあるか。
# 使い方：python3 -I anchors.py <pdftext.sh の出力のディレクトリ>
import sys, os, re, json, hashlib
T = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__))
N = os.path.join(here, '../../../research/notes/web/kojo5'); R = os.path.join(here, '../../../research/raw/web/kojo5')
DES = os.path.join(here, '../../DESIGN-STATIONMAP-KOJO.md')
norm = lambda s: re.sub(r'\s+', '', s)
cites = re.findall(r'\[\[web:kojo5:([\w-]+)\|「([^」]+)」\]\]', open(DES, encoding='utf-8').read())
for f in sorted(os.listdir(N)):
    doc = f[:-3]; t = open(os.path.join(N, f), encoding='utf-8').read(); fm = t.split('---')[1]
    anc = json.loads(re.search(r'anchors: (\[.*\])', fm).group(1)); sha = re.search(r'sha256: (\w+)', fm).group(1)
    raw = norm(open(os.path.join(T, doc + '.txt'), encoding='utf-8').read())
    real = hashlib.sha256(open(os.path.join(R, doc + '.pdf'), 'rb').read()).hexdigest()
    print(f'## {doc}  sha256 一致: {sha == real}  read: {re.search(r"read: (\w+)", fm).group(1)}')
    for a in anc: print(f'- anchor「{a}」: {"ある" if norm(a) in raw else "ない"}')
    for d, q in cites:
        if d == doc: print(f'- 設計書の引用「{q}」: {"ある" if norm(q) in raw else "ない"}')
