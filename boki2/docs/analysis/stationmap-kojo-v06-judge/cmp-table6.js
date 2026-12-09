// 自分の数え（recount6.js）と、書き手の table6.md 2章・pass6.md の行を突き合わせる（書き手の表は読むだけ）
const fs = require('fs'); const path = require('path');
const save = process.stdout.write.bind(process.stdout); process.stdout.write = () => true;
const R = require('./recount6.js'); process.stdout.write = save;
const T = fs.readFileSync(path.join(__dirname, '../stationmap-kojo-draft/out6/table6.md'), 'utf8').split('\n');
const i2 = T.findIndex((l) => l.startsWith('## 2.')), i3 = T.findIndex((l) => l.startsWith('## 3.'));
const rows = T.slice(i2, i3).filter((l) => /^\| [A-Z]/.test(l)).map((l) => l.split('|').map((s) => s.trim()));
let diff = 0; const D = [];
for (const c of rows) { const g = c[1]; const v = R.V[g]; if (!v) { D.push(`${g} 自分の表にない`); diff++; continue; }
  const cnt = (k) => Object.values(R.runs[g]).filter((r) => R.my4(r)[k]).length;
  const mine = [cnt('⑪k'), cnt('⑪m'), cnt('H1m'), cnt('H2m'), v.as, v.tol2, v.p13].map(String);
  const theirs = [c[5], c[6], c[7], c[8], c[9], c[10], c[11]];
  if (mine.join('|') !== theirs.join('|')) { diff++; D.push(`${g}: 自分 ${mine.join(' ')} ／ table6 ${theirs.join(' ')}`); } }
console.log(`table6.md 2章の行 ${rows.length}、自分の数えと違う行 ${diff}`); D.forEach((x) => console.log('- ' + x));
// pass6.md
const Pm = fs.readFileSync(path.join(__dirname, '../stationmap-kojo-draft/out6/pass6.md'), 'utf8').split('\n').filter((l) => /^\| [A-Z]/.test(l)).map((l) => l.split('|').map((s) => s.trim()));
const mine = R.grps.filter((g) => Object.values(R.V[g]).includes('通る'));
const theirs = Pm.map((c) => c[1]);
console.log(`pass6.md の行 ${Pm.length}、自分の通る行 ${mine.length}。片方だけ：${[...mine.filter((g) => !theirs.includes(g)), ...theirs.filter((g) => !mine.includes(g))].join('・') || 'なし'}`);
console.log(`pass6.md の「強さの値に資料があるか」が「なし」で始まる行：${Pm.filter((c) => c[8].startsWith('なし')).length}/${Pm.length}`);
