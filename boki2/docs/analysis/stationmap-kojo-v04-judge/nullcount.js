// 受け入れ5（J-F4 の直し）を自分で数える：地図ごとに、元の tokyo23.js と比べて「中身の変わった id・新しい id」のうち day が null の候補地
const fs = require('fs'), path = require('path');
const load = f => { const t = fs.readFileSync(f, 'utf8'); const i = t.indexOf('SIM.tokyo23 = ') + 14; let d = 0, j = i; for (; j < t.length; j++) { if (t[j] === '{') d++; else if (t[j] === '}' && !--d) break; } return JSON.parse(t.slice(i, j + 1)); };
const B = path.join(__dirname, '../../..'); const O = load(path.join(B, 'js/data/tokyo23.js')); const om = new Map(O.sites.map(s => [s.id, JSON.stringify(s)]));
const D = path.join(__dirname, '../stationmap-kojo-draft');
const maps = [...fs.readdirSync(path.join(D, 'out3/maps')).filter(f => /_P2a\.js$/.test(f)).map(f => 'out3/maps/' + f), ...fs.readdirSync(path.join(D, 'out4/maps')).filter(f => /_P2a\.js$/.test(f)).map(f => 'out4/maps/' + f)];
console.log('元の day null', O.sites.filter(s => s.day == null).map(s => s.id + ' ' + s.town).join('・'));
for (const m of maps) { const T = load(path.join(D, m)); const nn = T.sites.filter(s => s.day == null);
  const added = nn.filter(s => om.get(s.id) !== JSON.stringify(s));
  console.log(`| ${m} | day null 全部 ${nn.length} | 入れ替えで入った null ${added.length} ${added.map(s => s.id + ' ' + s.town + '（' + s.type + '）').join('・')} | 版1 の式（全部−4）${nn.length - 4} |`); }
