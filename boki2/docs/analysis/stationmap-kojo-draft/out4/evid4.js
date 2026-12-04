// 版0.4（直しの担当、12/4）：設計の案の章「検査役の筋から採ったもの（版0.4）」の43行を道具で確かめる。
// (1) 「検査書の原文」の列の `judge:行「語句」`・`reasoning:行「語句」` が、検査書のその行に本当にあるか
// (2) 「自分の台本の出力」の列の `out4/…:「語句」`（または out3/…）が、そのファイルにあるか
// (3) 「直した所」の列の「行 N（印 〔J-F1〕）」の N を、設計書の中でその印が最初に出る行（表の外）の番号と照らす（--fix のとき書き換える。N が ? なら記入）
// 使い方：node evid4.js [--fix]  （設計書は ../../../DESIGN-STATIONMAP-KOJO.md）
const fs = require('fs'), path = require('path');
const D = path.join(__dirname, '../../../DESIGN-STATIONMAP-KOJO.md');
const A = { judge: path.join(__dirname, '../../../audit/STATIONMAP-KOJO-v03-judge.md'), reasoning: path.join(__dirname, '../../../audit/STATIONMAP-KOJO-v03-reasoning.md') };
const AL = Object.fromEntries(Object.entries(A).map(([k, f]) => [k, fs.readFileSync(f, 'utf8').split('\n')]));
let s = fs.readFileSync(D, 'utf8'); const L = s.split('\n');
const h = L.findIndex((l) => /^## 検査役の筋から採ったもの（版0\.4）/.test(l)); if (h < 0) { console.log('章がない'); process.exit(1); }
let e = L.findIndex((l, i) => i > h && /^## /.test(l)); if (e < 0) e = L.length;
const rows = L.slice(h, e).filter((l) => /^\| (J|R)-[FQ]\d+/.test(l));
console.log(`行の数：${rows.length}`);
let bad = 0; const ids = [];
for (const r of rows) { const c = r.split(/(?<!\\)\|/).map((x) => x.trim().replace(/\\\|/g, '|')); const id = c[1]; ids.push(id.replace(/（.*$/, ''));
  for (const m of c[3].matchAll(/(judge|reasoning):(\d+)「([^」]+)」/g)) { const line = AL[m[1]][+m[2] - 1] || ''; const q = m[3].replace(/…/g, ''); const parts = q.split(/\s*…\s*/); if (!m[3].split('…').every((p) => line.includes(p.trim()))) { bad++; console.log(`✗ ${id}：${m[1]}:${m[2]} に「${m[3]}」がない`); } }
  if (!/(judge|reasoning):\d+「/.test(c[3])) { bad++; console.log(`✗ ${id}：原文の語句（ファイル:行「語句」）がない`); }
  for (const m of c[4].matchAll(/(out[34]\/[\w.\-]+|out\/[\w.\-]+|PLAN(?:-after)?\.md):「([^」]+)」/g)) { const f = m[1].startsWith('PLAN') ? path.join(__dirname, '..', m[1]) : m[1].startsWith('out/') ? path.join(__dirname, '../../stationmap-kojo-v03-reasoning', m[1]) : path.join(__dirname, '..', m[1]); const t = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : ''; if (!t.includes(m[2])) { bad++; console.log(`✗ ${id}：${m[1]} に「${m[2]}」がない`); } }
  if (!/:「/.test(c[4])) { bad++; console.log(`✗ ${id}：自分の台本の出力の語句がない`); }
  if (/^採らない/.test(c[2]) && !/(学習効果|面白さ|正しさ|規約)/.test(r)) { bad++; console.log(`✗ ${id}：採らない理由が4つのどれでもない`); } }
const want = [...Array(13)].map((_, i) => `J-F${i + 1}`).concat([...Array(23)].map((_, i) => `R-F${i + 1}`), [...Array(7)].map((_, i) => `R-Q${i + 1}`));
const miss = want.filter((x) => !ids.includes(x)), extra = ids.filter((x) => !want.includes(x));
console.log(`欠けた番号：${miss.join('・') || 'なし'}／余計な番号：${extra.join('・') || 'なし'}`);
// (3) 直した所の行番号
const lineOf = (mark) => { for (let i = 0; i < L.length; i++) if ((i < h || i >= e) && L[i].includes(mark)) return i + 1; return null; };
let nfix = 0, nstale = 0; s = s.replace(/行 (\d+|\?)（印 (〔[^〕]+〕)）/g, (all, old, mk) => { const n = lineOf(mk); if (n == null) { bad++; console.log(`✗ 印 ${mk} が本文にない`); return all; } nfix++; if (String(n) !== old) nstale++; return `行 ${n}（印 ${mk}）`; });
if (nstale && !process.argv.includes('--fix')) { bad++; console.log(`✗ 行番号が古い・未記入：${nstale}（--fix で直す）`); }
console.log(`直した所の行番号を入れた数：${nfix}`);
if (process.argv.includes('--fix')) fs.writeFileSync(D, s);
console.log(bad ? `✗ ${bad} 件` : '✓ 全部の行を確かめた'); process.exit(bad ? 1 : 0);
