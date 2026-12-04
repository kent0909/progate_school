// ⑪k の線：台本の式 max(2,⌈0.1n⌉) と PLAN 3.1 の「3以上」で合否が変わる列を、out3・out4 の全部の出力から自分で数える
const fs = require('fs'), path = require('path');
const D = path.join(__dirname, '../stationmap-kojo-draft');
for (const dir of ['out3', 'out4']) {
  const files = fs.readdirSync(path.join(D, dir)).filter(f => f.endsWith('.txt'));
  let n = 0, diff = [], nLE20 = 0, byN = {};
  for (const f of files) {
    const t = fs.readFileSync(path.join(D, dir, f), 'utf8'); const m = t.match(/^SUMMARY3 (.*)$/m); if (!m) continue;
    const s3 = JSON.parse(m[1]); const sm = JSON.parse(t.match(/^SUMMARY (.*)$/m)[1]); n++;
    const kN = s3.kojoN, kTop = s3.kTop; byN[kN] = (byN[kN] || 0) + 1; if (kN <= 20) nLE20++;
    const script = sm.kojo.kpass['⑪k'], formula = kTop >= Math.max(2, Math.ceil(0.1 * kN)), l3 = kTop >= 3;
    if (script !== formula) console.log('式と出力が違う', dir, f);
    if (script !== l3) diff.push(`${f.replace('.txt', '')}(${kTop}/${kN})`);
  }
  console.log(dir, 'SUMMARY3 のある列', n, '工場の数ごと', JSON.stringify(byN), '工場20以下の列', nLE20);
  console.log(' 線2と線3で合否が変わる列', diff.length + ':', diff.join(' '));
}
