// 版0.4（直しの担当、12/4）：判定 J-F4 の直し。入れ替えた地図ごとに「入れ替えで入った候補地（中身の変わった id・新しい id）のうち day が null の数」を、引き算でなく直に数える。依頼書 data-kojo 受け入れ5 の照らす相手。
// 使い方：node nullday4.js > nullday4.md
const fs = require('fs'), path = require('path'); const root = path.resolve(__dirname, '../../../..');
const load = (f) => { const t = fs.readFileSync(f, 'utf8'); return JSON.parse(t.slice(t.indexOf('SIM.tokyo23 = ') + 14, t.lastIndexOf(';\n})('))); };
const T0 = load(path.join(root, 'js/data/tokyo23.js')); const by0 = Object.fromEntries(T0.sites.map((s) => [s.id, s]));
console.log('# 入れ替えで入った候補地の day が null の数（nullday4.js。引き算でなく直に数えた）\n');
console.log(`- 元の地図で day が null：${T0.sites.filter((s) => s.day == null).map((s) => `${s.id} ${s.town}（${s.type}）`).join('・')}\n`);
console.log('| 地図 | 地図の day が null の全部 | うち元からの id（中身が同じ） | うち入れ替えで入った（中身の変わった id・新しい id） | 入れ替えで入った null の候補地 | 版0.3 の式（全部−4） |\n|---|---|---|---|---|---|');
const maps = [];
for (const d of [path.join(__dirname, '../out3/maps'), path.join(__dirname, 'maps')]) for (const f of fs.readdirSync(d).filter((f) => /^[A-Za-z0-9]+_P\w+\.js$/.test(f)).sort()) maps.push([(d.includes('out4') ? 'out4/' : 'out3/') + f.replace('.js', ''), path.join(d, f)]);
for (const [nm, f] of maps) { const T = load(f); const nul = T.sites.filter((s) => s.day == null);
  const same = nul.filter((s) => by0[s.id] && JSON.stringify(by0[s.id]) === JSON.stringify(s)); const neu = nul.filter((s) => !same.includes(s));
  console.log(`| ${nm} | ${nul.length} | ${same.length} | ${neu.length} | ${neu.map((s) => `${s.id} ${s.town}（${s.type}）`).join('・') || '—'} | ${nul.length - 4} |`); }
