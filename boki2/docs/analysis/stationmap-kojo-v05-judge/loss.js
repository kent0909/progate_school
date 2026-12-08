// 判定役 v05：負けの内訳（loss5/L_*.txt の LOSS5 行）を、書き手の loss5-table.js を使わずに数え直す。使い方：node loss.js > loss.md
const fs = require('fs'), path = require('path'); const D = path.join(__dirname, '../stationmap-kojo-draft/loss5');
const cols = []; for (const sp of ['s214', 's45', 's65', 's79']) for (const so of [6, 18, 30, 42, 54]) { const l = fs.readFileSync(path.join(D, `L_${sp}_so${so}.txt`), 'utf8').split('\n').find((x) => x.startsWith('LOSS5 ')); cols.push(JSON.parse(l.slice(6))); }
const md = (a) => { const b = a.slice().sort((x, y) => x - y), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; };
const K = ['noComp', 'noK3', 'rentFl', 'noCap', 'noSplit', 'asJut'], S = ['jF', 'jPref', 'jMix', 'jRet'];
console.log(`列 ${cols.length}`);
console.log('| 町 | 型 | 差 | 競合 | K3 | 家賃 | 上限 | 分け | 札 | 札の最大 | 要る倍率 | 最大の項 | W | 夜間人口 |'); console.log('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
const rows = [];
for (const t of cols[0].sites.map((s) => s.town)) { const ss = cols.map((c) => c.sites.find((x) => x.town === t));
  const d = Object.fromEntries([...K, ...S].map((k) => [k, md(ss.map((s) => s.d[k]))])); const gap = md(ss.map((s) => s.line - s.op));
  const need = md(ss.map((s) => (s.need === '>8' ? 9 : s.need))); const big = K.slice().sort((a, b) => d[b] - d[a])[0]; const sb = S.slice().sort((a, b) => d[b] - d[a])[0];
  rows.push({ t, d, gap, need, big, sb, kind: ss[0].kind, W: ss[0].W, R: ss[0].R });
  console.log(`| ${t} | ${ss[0].kind} | ${gap} | ${d.noComp} | ${d.noK3} | ${d.rentFl} | ${d.noCap} | ${d.noSplit} | ${d.asJut} | ${sb} ${d[sb]} | ${need > 8 ? '>8' : need} | ${big} | ${ss[0].W} | ${ss[0].R} |`); }
const c = (f) => rows.filter(f).length;
console.log(`\n最大の項：札 ${c((r) => r.big === 'asJut')}・競合 ${c((r) => r.big === 'noComp')}・ほか ${c((r) => !['asJut', 'noComp'].includes(r.big))}`);
console.log(`札＞ほか5つの和（K3・分けは負を0に）${c((r) => r.d.asJut > r.d.noComp + Math.max(0, r.d.noK3) + r.d.rentFl + r.d.noCap + Math.max(0, r.d.noSplit))}・（負もそのまま足す）${c((r) => r.d.asJut > r.d.noComp + r.d.noK3 + r.d.rentFl + r.d.noCap + r.d.noSplit)}`);
console.log(`札の最大が人通り ${c((r) => r.sb === 'jF')}`);
console.log(`K3 正 ${c((r) => r.d.noK3 > 0)}（正の幅 ${Math.min(...rows.filter((r) => r.d.noK3 > 0).map((r) => r.d.noK3))}〜${Math.max(...rows.map((r) => r.d.noK3))}）`);
console.log(`上限≧10 ${c((r) => r.d.noCap >= 10)}：${rows.filter((r) => r.d.noCap >= 10).map((r) => r.t).join('・')}`);
console.log(`競合≧50 ${c((r) => r.d.noComp >= 50)}・家賃≧30 ${c((r) => r.d.rentFl >= 30)}・家賃の幅 ${Math.min(...rows.map((r) => r.d.rentFl))}〜${Math.max(...rows.map((r) => r.d.rentFl))}`);
console.log(`要る倍率 ≦1.5 ${c((r) => r.need <= 1.5)}・〜2 ${c((r) => r.need > 1.5 && r.need <= 2)}・〜3 ${c((r) => r.need > 2 && r.need <= 3)}・>3 ${c((r) => r.need > 3)}・≦2 ${c((r) => r.need <= 2)}`);
console.log(`差の幅 ${Math.min(...rows.map((r) => r.gap))}〜${Math.max(...rows.map((r) => r.gap))}・札の幅（住工混在） ${Math.min(...rows.filter((r) => r.kind === 'mix').map((r) => r.d.asJut))}〜${Math.max(...rows.filter((r) => r.kind === 'mix').map((r) => r.d.asJut))}`);
console.log(`住工混在の夜間人口の幅 ${Math.min(...rows.filter((r) => r.kind === 'mix').map((r) => r.R))}〜${Math.max(...rows.filter((r) => r.kind === 'mix').map((r) => r.R))}・W の幅 ${Math.min(...rows.filter((r) => r.kind === 'mix').map((r) => r.W))}〜${Math.max(...rows.filter((r) => r.kind === 'mix').map((r) => r.W))}`);
