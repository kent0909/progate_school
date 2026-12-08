// 決定10：⑪k の線を「3以上」で数え直す（out3・out4 の SUMMARY3 の kTop・kojoN から。台本の式 max(2,⌈0.1n⌉) との違いの列を全部出す）
// 使い方：node out5/kline5.js > out5/kline5.md
const fs = require('fs'); const path = require('path');
const D = path.join(__dirname, '..');
const rows = []; let n = 0;
for (const dir of ['out3', 'out4']) {
  for (const f of fs.readdirSync(path.join(D, dir)).filter((x) => x.endsWith('.txt')).sort()) {
    const l = fs.readFileSync(path.join(D, dir, f), 'utf8').split('\n').find((x) => x.startsWith('SUMMARY3 '));
    if (!l) continue; n++;
    const s = JSON.parse(l.slice(9));
    if (s.kojoN == null || s.kTop == null) continue;
    const old = s.kTop >= Math.max(2, Math.ceil(0.1 * s.kojoN)); const neu = s.kTop >= 3;
    if (old !== neu) rows.push(`| ${dir}/${f} | ${s.kojoN} | ${s.kTop} | ${old ? '○' : '×'} | ${neu ? '○' : '×'} |`);
  }
}
console.log('# ⑪k を線3で数え直したとき、台本の式（max(2,⌈0.1×工場の数⌉)）と合否が違う列（決定10）');
console.log('');
console.log(`- 読んだ SUMMARY3 の行：${n}（out3・out4 の .txt）。違う列：${rows.length}`);
console.log('');
console.log('| ファイル | 工場の数 | 工場の上位30% | 式の線 | 線3 |');
console.log('|---|---|---|---|---|');
for (const r of rows) console.log(r);
