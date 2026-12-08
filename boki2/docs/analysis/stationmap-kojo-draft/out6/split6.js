// J1 の分け（PLAN.md 12.7・12.10）：押し出し・湾岸の上位30%・M の上位30%・壊れを、「較正の動きの分」と「仕組みそのものの分」に分ける。
// 同じ組の2つの形を列ごとに対にする：較正（地図全体の較正で P_ref を合わせ直す。版0.5 と同じ）と、固定（P_ref を同じ列の KO2 の値に固定。名の頭 F_）。
//   仕組みそのものの分＝固定 − KO2（同じ列）／較正の動きの分＝較正 − 固定
// 入力：out6/*.txt・out5/{A,B}_*.txt・../stationmap-kojo-v05-reasoning/out/X_*.txt、基準 out6/S_KO2_*（元の地図）・out6/C5_KO2_*（直した地図）
// 使い方：node out6/split6.js > out6/split6.md
const fs = require('fs');
const path = require('path');
const D6 = __dirname, DR = path.join(D6, '..');
const D5 = path.join(DR, 'out5'), DX = path.join(DR, '..', 'stationmap-kojo-v05-reasoning', 'out');
const ATTR = ['shogyo', 'shoten', 'jutaku', 'office', 'hanka'];
const rd = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null);
const tag = (txt, t) => { if (!txt) return null; const l = txt.split('\n').find((x) => x.startsWith(t + ' ')); return l ? JSON.parse(l.slice(t.length + 1)) : null; };
const num = (c) => Object.fromEntries(Object.entries(c || {}).map(([k, v]) => [k, +String(v).split('/')[0]]));
const rec = (t) => { const s5 = tag(t, 'SUMMARY5'); if (!s5) return null; const s1 = tag(t, 'SUMMARY') || {}; return { c11: num(s5.c11 || s1.c11), wTop: s5.wTop, mTop: s5.mTop, Pref: s5.Pref, topLine: s5.topLine }; };
const med = (a) => { const b = a.filter((v) => v != null).sort((x, y) => x - y); if (!b.length) return null; const m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
const f2 = (x) => (x == null ? '—' : (Number.isInteger(x) ? String(x) : x.toFixed(2)));
const rng = (a) => { const b = a.filter((v) => v != null); return b.length ? `${f2(med(b))}（${f2(Math.min(...b))}〜${f2(Math.max(...b))}）` : '—'; };
const runs = {};
const load = (dir, re) => { if (!fs.existsSync(dir)) return; for (const f of fs.readdirSync(dir)) { const m = f.match(/^(.+)_(s\d+_so\d+)\.txt$/); if (!m || !re.test(m[1])) continue; const r = rec(rd(path.join(dir, f))); if (r) (runs[m[1]] = runs[m[1]] || {})[m[2]] = r; } };
load(D5, /^[AB]_/); load(DX, /^X_/); load(D6, /./);
const push = (r, b) => ATTR.reduce((t, a) => t + Math.min(0, (r.c11[a] || 0) - (b.c11[a] || 0)), 0);
const out = []; const P = (x) => out.push(x);
P('# J1 の分け：較正の動きの分と、仕組みそのものの分（台本 `out6/split6.js`。PLAN.md 12.7）');
P('');
P(`- 作った時刻：${new Date().toISOString()}`);
P('- 列ごとに：KO2＝同じ地図・段の比・seed の KO2（元の地図は out6/S_KO2、直した地図は out6/C5_KO2）。固定＝名の頭 F_ の組。較正＝F_ を外した名の組（out5・検査役・out6）。20列の中央（最小〜最大）。');
P('- 押し出し＝工場でない5属性の上位30%の数の、KO2 との差の負の部分の和。湾岸・M＝上位30%の数の差。P_ref の比＝較正の P_ref ÷ KO2 の P_ref。');
P('- 湾岸の行（R1a・R1b・play）は M の組そのものが KO2 と違う（R1 の線・遊ぶたびの揺れ）。固定の形も CACHE を使っていない。');
P('');
P('| 組（固定） | 対の較正の組 | 列 | P_ref の比（較正÷KO2） | 押し出し：仕組み（固定−KO2） | 押し出し：較正の動き（較正−固定） | 湾岸：仕組み | 湾岸：較正の動き | M：仕組み | M：較正の動き |');
P('|---|---|---|---|---|---|---|---|---|---|');
for (const fg of Object.keys(runs).filter((g) => /^F_/.test(g)).sort()) {
  const cg = fg.slice(2); const C = runs[cg] || {}; const F = runs[fg]; const map = /^C5_/.test(cg) ? 'C5_KO2' : 'S_KO2';
  const v = { pr: [], pF: [], pC: [], wF: [], wC: [], mF: [], mC: [] }; let n = 0;
  for (const [k, fr] of Object.entries(F)) { const b = (runs[map] || {})[k]; if (!b) continue; n++; const cr = C[k];
    v.pF.push(push(fr, b)); v.wF.push(fr.wTop - b.wTop); v.mF.push(fr.mTop - b.mTop);
    if (cr) { v.pr.push(cr.Pref / b.Pref); v.pC.push(push(cr, b) - push(fr, b)); v.wC.push(cr.wTop - fr.wTop); v.mC.push(cr.mTop - fr.mTop); } }
  P(`| ${fg} | ${Object.keys(C).length ? cg + `（${Object.keys(C).length}列）` : 'なし'} | ${n} | ${rng(v.pr)} | ${rng(v.pF)} | ${rng(v.pC)} | ${rng(v.wF)} | ${rng(v.wC)} | ${rng(v.mF)} | ${rng(v.mC)} |`);
}
process.stdout.write(out.join('\n') + '\n');
