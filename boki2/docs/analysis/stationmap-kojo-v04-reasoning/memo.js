// 論証の検査役（版0.4 の検査）：受け入れ1 (i)「暗記の形は工場だけか、地図全体の性質か」。
// くじごとの JSON（allk4.js の SAVE）を段の比ごとに5つの seed（6・18・30・42・54＝60の世界）まとめて読み、属性（種類）ごとに：
//  ・種類の中でいちばん当たる候補地（60の世界のうち、その世界の上位30%に入った割合）とその当たり
//  ・seed 6 の平均の利益で種類の1位を決め、残りの48の世界（seed 18〜54）でその候補地が上位30%に入った割合（覚えて使う当たり）
//  ・seed ごとの種類の1位（平均の利益）の名が5つの seed で何種類か
//  ・種類の中を無作為に選んだ当たり（湾岸の hitW と同じ量）・当たり 90% 以上の候補地の数
// 湾岸は kojo のうち R1 の7か所（名で引く）、残りの工場は kojo のほかの18か所。
// 使い方：node memo.js <段の比の名> <seed 6 の draws> <seed 18 の draws> ... > memo-<段の比>.md
const fs = require('fs');
const [span, ...files] = process.argv.slice(2);
const WAN = new Set(['新木場4丁目', '有明3丁目', '辰巳3丁目', '港南5丁目', '平和島3丁目', '新砂1丁目', '東雲2丁目']);
const typeOf = (o) => (o.type === 'kojo' ? (WAN.has(o.town) ? 'wangan' : 'kojo-rest') : o.type);
const NAMES = { hanka: '繁華街', shogyo: '店とオフィス', office: 'オフィス', shoten: '商店街', jutaku: '住宅地', wangan: '湾岸', 'kojo-rest': '残りの工場' };
const seeds = files.map((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
const N = seeds[0].length, NTOP = Math.round(0.3 * N); // 294
const ids = seeds[0].map((o) => o.id); const site = Object.fromEntries(seeds[0].map((o) => [o.id, o]));
const hit = {}, hitOut = {}, meanBy = []; for (const id of ids) { hit[id] = 0; hitOut[id] = 0; }
let worlds = 0, worldsOut = 0;
seeds.forEach((sd, si) => { const K = sd[0].draws.length; const m = {}; for (const o of sd) m[o.id] = o.draws.reduce((a, d) => a + d.op, 0) / K; meanBy.push(m);
  for (let k = 0; k < K; k++) { const w = sd.map((o) => [o.id, o.draws[k].op]).sort((a, b) => b[1] - a[1]).slice(0, NTOP); worlds++; if (si > 0) worldsOut++;
    for (const [id] of w) { hit[id]++; if (si > 0) hitOut[id]++; } } });
const types = ['hanka', 'shogyo', 'office', 'shoten', 'jutaku', 'wangan', 'kojo-rest'];
const P = console.log;
P(`## 段の比 ${span}（KO2、seed ${files.length}つ・${worlds}の世界。上位30%＝${NTOP}位まで）\n`);
P('| 種類 | 候補地 | 種類の中でいちばん当たる候補地（60の世界の当たり） | 当たり90%以上の候補地 | seed 6 の種類の1位を覚えて、残り48の世界で使った当たり | seed ごとの種類の1位の名（5つの seed で何種類か） | 種類の中を無作為に選んだ当たり |');
P('|---|---|---|---|---|---|---|');
const rowsOut = {};
for (const t of types) { const a = ids.filter((id) => typeOf(site[id]) === t); if (!a.length) continue;
  const best = a.slice().sort((x, y) => hit[y] - hit[x])[0];
  const n90 = a.filter((id) => hit[id] / worlds >= 0.9).length;
  const b6 = a.slice().sort((x, y) => meanBy[0][y] - meanBy[0][x])[0];
  const firsts = meanBy.map((m) => a.slice().sort((x, y) => m[y] - m[x])[0]); const uniq = [...new Set(firsts)];
  const rnd = a.reduce((s, id) => s + hit[id], 0) / (a.length * worlds);
  const lab = (id) => `${site[id].town}（${site[id].name}）`;
  rowsOut[t] = { best: hit[best] / worlds, out: worldsOut ? hitOut[b6] / worldsOut : null, uniq: uniq.length, n90, rnd };
  P(`| ${NAMES[t]} | ${a.length} | ${lab(best)} ${(100 * hit[best] / worlds).toFixed(0)}% | ${n90} | ${lab(b6)} ${worldsOut ? (100 * hitOut[b6] / worldsOut).toFixed(0) + '%' : '—'} | ${uniq.length}（${uniq.map(lab).join('・')}） | ${(100 * rnd).toFixed(0)}% |`); }
const all90 = ids.filter((id) => hit[id] / worlds >= 0.9); const cnt = {}; for (const id of all90) cnt[typeOf(site[id])] = (cnt[typeOf(site[id])] || 0) + 1;
P(`\n- 地図全体で当たり90%以上の候補地：${all90.length}（${Object.entries(cnt).map(([k, v]) => `${NAMES[k]} ${v}`).join('・')}）。当たり100%：${ids.filter((id) => hit[id] === worlds).length}`);
// 全体の平均の利益の順位が seed でどれだけ動くか：seed 6 の上位30%と、ほかの seed の上位30%の重なり
const topOf = (m) => new Set(Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, NTOP).map((x) => x[0]));
const t0 = topOf(meanBy[0]); P(`- seed 6 の平均の利益の上位30%（${NTOP}）が、ほかの seed の上位30%と重なる数：${meanBy.slice(1).map((m) => [...topOf(m)].filter((x) => t0.has(x)).length).join('・')}`);
const t10 = Object.entries(meanBy[0]).sort((a, b) => b[1] - a[1]).slice(0, 10).map((x) => x[0]);
P(`- seed 6 の平均の利益の上位10（種類）：${t10.map((id) => `${site[id].town}（${NAMES[typeOf(site[id])]}）${(100 * hit[id] / worlds).toFixed(0)}%`).join('・')}`);
fs.writeFileSync(`memo-${span}.json`, JSON.stringify(rowsOut));
