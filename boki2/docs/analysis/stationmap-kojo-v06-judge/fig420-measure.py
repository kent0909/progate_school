# 判定役：論文の図4−20（PDF 137枚目、本の134ページ）の横棒の長さを画素で測る（目読みの確かめ）。
# 使い方：pdftoppm -f 137 -l 137 -r 400 -png <論文の PDF> <出力の頭> したあと python3 -I fig420-measure.py <png>
# 0% と 100% の目盛りの線（灰色の縦線）を見つけ、横棒の色ごとに右の端を測って百分率にする
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB'); W, H = im.size
x0, x1, y0, y1 = 900, 2360, 1740, 2470   # 図4−20 の枠（400dpi）
px = im.load()
def isgrid(c): return abs(c[0]-c[1]) < 12 and abs(c[1]-c[2]) < 12 and 60 < c[0] < 170
cols = []
for x in range(x0, x1):
    n = sum(1 for y in range(y0, y1) if isgrid(px[x, y]))
    if n > (y1 - y0) * 0.5: cols.append(x)
# 縦線をまとめる
grp = []
for x in cols:
    if grp and x - grp[-1][-1] <= 2: grp[-1].append(x)
    else: grp.append([x])
lines = [sum(g)/len(g) for g in grp]
print('縦線（画素）', [round(v) for v in lines])
def colname(c):
    r, g, b = c
    if max(c) - min(c) < 40: return None
    if b > 180 and r < 120 and g > 150 and g < 210 and b > g: return 'blue'  # 中川東
    if r > 200 and g < 120 and b < 120: return 'red'
    if g > 180 and r > 150 and b < 120: return 'green'
    if r > 120 and b > 160 and g < 140: return 'purple'
    if g > 190 and b > 200 and r < 130: return 'cyan'
    if b > 180 and r < 120: return 'blue'
    return None
# 外枠（左右の端）と凡例を除く：目盛りの縦線は 0%・20%・…・100% の6本（左から2本目〜7本目）
zero = lines[1]; hundred = lines[6]
print('0% の線', round(zero), '100% の線', round(hundred))
# 横棒：行ごとに色と右の端
rows = []
for y in range(y0, y1):
    seen = {}
    for x in range(int(zero) - 3, int(hundred) + 10):
        n = colname(px[x, y])
        if n: seen[n] = x
    if seen: rows.append((y, seen))
# 同じ色の続く行をまとめる
bars = []
for y, seen in rows:
    for n, xr in seen.items():
        if bars and bars[-1][0] == n and y - bars[-1][2] <= 2: bars[-1][2] = y; bars[-1][3] = max(bars[-1][3], xr)
        else: bars.append([n, y, y, xr])
bars = [b for b in bars if b[2] - b[1] >= 4]
for n, ya, yb, xr in bars:
    print(f'{n:7s} y {ya}-{yb}  右の端 {xr}  → {100*(xr-zero)/(hundred-zero):.1f}%')
