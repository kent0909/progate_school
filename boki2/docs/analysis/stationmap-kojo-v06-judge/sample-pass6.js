// pass6.md の75行から無作為に15行（乱数の種 20261209、線形合同法で並べ替え）を選び、各列を自分の数え（recount6.js）と突き合わせる
const fs = require('fs'); const path = require('path');
const save = process.stdout.write.bind(process.stdout); process.stdout.write = () => true;
const R = require('./recount6.js'); process.stdout.write = save;
const rows = fs.readFileSync(path.join(__dirname, '../stationmap-kojo-draft/out6/pass6.md'), 'utf8').split('\n').filter((l) => /^\| [A-Z]/.test(l)).map((l) => l.split('|').map((s) => s.trim()));
let x = 20261209; const rnd = () => { x = (1103515245 * x + 12345) % 2147483648; return x / 2147483648; };
const idx = rows.map((_, i) => i); for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
const pick = idx.slice(0, 15).sort((a, b) => a - b);
const med = (a) => { const b = [...a].sort((p, q) => p - q); const m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
const NONK = ['shogyo', 'shoten', 'jutaku', 'office', 'hanka'];
let bad = 0;
console.log(`pass6.md の行 ${rows.length}。選んだ行の番号（1から）：${pick.map((i) => i + 1).join('・')}`);
console.log('| # | 組 | 4本 pass6／自分 | ⑬3通り pass6／自分 | 暗記(i) pass6／自分 | 無作為 pass6／自分 | 押し出し pass6／自分 | 一致 |'); console.log('|---|---|---|---|---|---|---|---|');
for (const i of pick) { const c = rows[i]; const g = c[1];
  const cnt = (k) => Object.values(R.runs[g]).filter((r) => R.my4(r)[k]).length;
  const f4 = [cnt('⑪k'), cnt('⑪m'), cnt('H1m'), cnt('H2m')].join('・');
  const v = R.V[g]; const v3 = [v.as, v.tol2, v.p13].join(' ');
  const m = R.MEMO[g]; const mh = m.map((y) => y.hit + '%').join('・');
  const hm = m.map((y) => y.hm).map((h) => (Number.isInteger(h) ? h : h.toFixed(2)) + '%').join('・');
  const pu = Object.entries(R.runs[g]).map(([k, r]) => { const kb = R.mapOf(g) === 'stfix' ? R.base.KO2s[k] : R.isFix(g) ? R.base.SKO2[k] : R.base.KO2o[k]; return NONK.reduce((t, a) => t + Math.min(0, (r.c11[a] || 0) - (kb.c11[a] || 0)), 0); });
  const pm = med(pu); const pus = `${Number.isInteger(pm) ? pm : pm.toFixed(2)}・${Math.min(...pu)}〜${Math.max(...pu)}`;
  // 無作為（hitM 中央）は書き手の表が10以上を整数に丸めて書く（30.5→31）。数で比べ、差0.5以下を一致とする
  const hmOk = c[10].split('・').map((t) => parseFloat(t)).every((t, j) => Math.abs(t - m[j].hm) <= 0.5);
  const ok = c[4] === f4 && [c[5], c[6], c[7]].join(' ') === v3 && c[9] === mh && hmOk && c[11] === pus;
  if (!ok) bad++;
  console.log(`| ${i + 1} | ${g} | ${c[4]}／${f4} | ${[c[5], c[6], c[7]].join(' ')}／${v3} | ${c[9]}／${mh} | ${c[10]}／${hm} | ${c[11]}／${pus} | ${ok ? '○' : '×'} |`); }
console.log(`\n食い違った行：${bad}/15`);
