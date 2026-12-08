// 版0.5 体験の検討の数（H1m・H2m の値・seed での名の入れ替わり・M の黒字の数）。
// 使い方：node out5/exp5.js > out5/exp5.md （SUMMARY5 の行だけを読む）
const fs = require('fs'), path = require('path');
const D = __dirname;
const SP = ['s214', 's45', 's65', 's79'], SN = { s214: '2.14', s45: '4.5', s65: '6.5', s79: '7.9' };
const SO = [6, 18, 30, 42, 54];
const L = f => { const p = path.join(D, f); if (!fs.existsSync(p)) return null; const l = fs.readFileSync(p, 'utf8').split('\n').find(x => x.startsWith('SUMMARY5 ')); return l ? JSON.parse(l.slice(9)) : null; };
const med = a => { const s = [...a].sort((x, y) => x - y); const n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null; };
const groups = [];
for (const f of fs.readdirSync(D)) { const m = f.match(/^([AB]_.+)_s(214|45|65|79)_so\d+\.txt$/); if (m && !groups.includes(m[1])) groups.push(m[1]); }
groups.sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
const out = [];
out.push('# 体験の検討（版0.5）の数（台本 `out5/exp5.js`。SUMMARY5 の行だけから）', '');
out.push('- H1m の余り＝⌊M÷2⌋（9）−M の上位30%の数（平均の順位）。負なら H1m ×。H2m＝規則の当たり÷本当の上から2か所の当たり（%）、F＝人通りの倍率の順、W＝働き手の順。null は判定なし。');
out.push('- 名の入れ替わり＝同じ段の比の5 seed で、M の上位30%の名の「どれかの seed に出た名の数（和）」と「5 seed の全部に出た名の数（共通）」。和＝共通なら seed を変えても同じ名（暗記できる）。', '');
out.push('| 組 | 段の比 | 回した seed | M の上位30%の数（5 seed） | H1m の余り（最小） | H2m F の % （5 seed） | H2m W の %（5 seed） | 名の和・共通 | 共通の名 | M の黒字の数（中央） |');
out.push('|---|---|---|---|---|---|---|---|---|---|');
for (const g of groups) for (const s of SP) {
  const r = SO.map(so => L(`${g}_${s}_so${so}.txt`)).filter(Boolean);
  if (!r.length) continue;
  const sets = r.map(x => new Set(x.mNames));
  const uni = new Set(r.flatMap(x => x.mNames));
  const com = [...uni].filter(n => sets.every(t => t.has(n)));
  const h1 = Math.min(...r.map(x => Math.floor(x.mN / 2) - x.mTop));
  const f = r.map(x => x.H2m ? x.H2m.F : null), w = r.map(x => x.H2m ? x.H2m.W : null);
  out.push(`| ${g} | ${SN[s]} | ${r.length} | ${r.map(x => x.mTop).join('・')} | ${h1} | ${f.map(v => v == null ? 'なし' : v).join('・')} | ${w.map(v => v == null ? 'なし' : v).join('・')} | ${uni.size}・${com.length} | ${com.join('・') || '（なし）'} | ${med(r.map(x => x.mPos))} |`);
}
console.log(out.join('\n'));
