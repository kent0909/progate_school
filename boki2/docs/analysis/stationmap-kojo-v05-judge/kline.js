// 判定役 v05：out3・out4 の全出力の SUMMARY3（kojoN・kTop）で、⑪k を max(2,⌈0.1n⌉) と 3 で数えたときに合否が変わる列を数え直す（書き手の kline5.js を使わない）。
// 使い方：node kline.js > kline.md
const fs = require('fs'), path = require('path'); const B = path.join(__dirname, '../stationmap-kojo-draft');
let n = 0; const diff = [];
for (const d of ['out3', 'out4']) for (const f of fs.readdirSync(path.join(B, d)).filter((x) => x.endsWith('.txt')).sort()) {
  const l = fs.readFileSync(path.join(B, d, f), 'utf8').split('\n').find((x) => x.startsWith('SUMMARY3 ')); if (!l) continue; n++;
  const s = JSON.parse(l.slice(9)); const a = s.kTop >= Math.max(2, Math.ceil(0.1 * s.kojoN)), b = s.kTop >= 3; if (a !== b) diff.push(`${d}/${f} 工場${s.kojoN} 上位${s.kTop} 式${a ? '○' : '×'} 線3${b ? '○' : '×'}`); }
console.log(`SUMMARY3 のある出力 ${n}・合否が変わる列 ${diff.length}`); diff.forEach((x) => console.log('- ' + x));
