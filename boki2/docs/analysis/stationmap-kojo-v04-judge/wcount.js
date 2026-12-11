// 湾岸の線 W0〜W3 の「両方○／どちらか×／判定なし」を、PLAN.md 10.2 の表の式で自分で数える（wline4.js は使わない）
const fs = require('fs'), path = require('path'); const D = path.join(__dirname, '..');
const dirs = { out3: 'stationmap-kojo-draft/out3', 'v03検査役 out': 'stationmap-kojo-v03-reasoning/out', out4: 'stationmap-kojo-draft/out4' };
const W = {
  W0: (w, n, h) => [w >= Math.max(2, Math.ceil(0.1 * n)), w <= Math.floor(n / 2)],
  W1: (w, n, h) => n <= 3 ? null : [w >= Math.max(2, Math.ceil(0.1 * n)), w <= Math.floor(n / 2)],
  W2: (w, n, h) => n <= 1 ? null : [w >= 1, w <= Math.floor(n / 2)],
  W3: (w, n, h) => n === 0 ? null : [h >= 10, h <= 50] };
for (const [lab, d] of Object.entries(dirs)) {
  let files = fs.readdirSync(path.join(D, d)).filter(f => f.endsWith('.txt'));
  if (lab === 'out4') files = files.filter(f => /^(P|Q|R|S|T|T0|U|V)_/.test(f));
  const c = {}; let n = 0, w0mis = 0;
  for (const f of files) { const t = fs.readFileSync(path.join(D, d, f), 'utf8'); const m = t.match(/^SUMMARY3 (.*)$/m); if (!m) continue; const s = JSON.parse(m[1]); n++;
    for (const [k, fn] of Object.entries(W)) { const r = fn(s.wTop, s.wN, s.hitW); c[k] = c[k] || [0, 0, 0]; if (r === null) c[k][2]++; else if (r[0] && r[1]) c[k][0]++; else c[k][1]++; }
    const r0 = W.W0(s.wTop, s.wN); if (r0[0] !== s.wpass['⑪w'] || r0[1] !== s.wpass.H1w) w0mis++; }
  console.log(`| ${lab}（${n}列） | ` + ['W0', 'W1', 'W2', 'W3'].map(k => c[k].join('／')).join(' | ') + ` | W0 と wpass の食い違い ${w0mis} |`);
}
