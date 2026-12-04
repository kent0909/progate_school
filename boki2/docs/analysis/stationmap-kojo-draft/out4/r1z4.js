// 版0.4（直しの担当、12/4）：湾岸の印の式 R1z（type kojo・day≧0.8 か null・zone≠商業）と R1（kojodata3.js、メッシュの従業者1万未満）が、元の地図と out4/maps・out3/maps の全部の地図で同じ集まりかを出す。依頼書 data-kojo 1.3・受け入れ8 の照らす相手。
// 使い方：node r1z4.js > r1z4.md
const fs = require('fs'), path = require('path'); const root = path.resolve(__dirname, '../../../..');
const load = (f) => { const t = fs.readFileSync(f, 'utf8'); return JSON.parse(t.slice(t.indexOf('SIM.tokyo23 = ') + 14, t.lastIndexOf(';\n})('))); };
const KD = require('../kojodata3.js');
const maps = [['元（tokyo23.js）', path.join(root, 'js/data/tokyo23.js')]];
for (const d of [path.join(__dirname, 'maps'), path.join(__dirname, '../out3/maps')]) for (const f of fs.readdirSync(d).filter((f) => /^[A-Za-z0-9]+_P\w+\.js$/.test(f)).sort()) maps.push([path.basename(path.dirname(d)) === 'out4' || d.includes('out4') ? 'out4/' + f : 'out3/' + f, path.join(d, f)]);
console.log('# R1z と R1 の照らし合わせ（r1z4.js）\n\n| 地図 | R1 | R1z | 同じか | R1 だけ | R1z だけ | R1z の zone |\n|---|---|---|---|---|---|---|');
let bad = 0;
for (const [nm, f] of maps) { const T = load(f); const KM = KD.load(T); const R1 = KD.typeSets(T, KM).R1;
  const z = T.sites.filter((s) => s.type === 'kojo' && (s.day == null || s.day >= 0.8) && s.zone !== '商業');
  const Z = new Set(z.map((s) => s.id)); const a = [...R1].filter((x) => !Z.has(x)), b = [...Z].filter((x) => !R1.has(x)); if (a.length || b.length) bad++;
  const tn = (id) => (T.sites.find((s) => s.id === id) || {}).town;
  console.log(`| ${nm} | ${R1.size} | ${Z.size} | ${a.length || b.length ? '違う' : '同じ'} | ${a.map(tn).join('・') || '—'} | ${b.map(tn).join('・') || '—'} | ${[...new Set(z.map((s) => s.zone))].join('・')} |`); }
console.log(`\n- 違う地図の数：${bad}／${maps.length}`);
