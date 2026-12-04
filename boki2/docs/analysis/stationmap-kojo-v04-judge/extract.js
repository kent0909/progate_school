// 判定役の取り出し：out4/*.txt の SUMMARY・SUMMARY3・SUMMARY4 を自分で読み、列ごとの数を all.json に。table4.js は使わない
const fs = require('fs'), path = require('path');
const O = path.join(__dirname, '../stationmap-kojo-draft/out4');
const rows = {};
for (const f of fs.readdirSync(O).filter(f => /^[A-Z][A-Za-z0-9]*_.*\.txt$/.test(f))) {
  const t = fs.readFileSync(path.join(O, f), 'utf8').split('\n'); const r = { name: f.replace(/\.txt$/, '') };
  for (const l of t) {
    if (l.startsWith('SUMMARY3 ')) r.s3 = JSON.parse(l.slice(9));
    else if (l.startsWith('SUMMARY4 ')) r.s4 = JSON.parse(l.slice(9));
    else if (l.startsWith('SUMMARY ')) r.s = JSON.parse(l.slice(8));
  }
  rows[r.name] = r;
}
fs.writeFileSync('/tmp/claude-0/s/942484862789/scratchpad/all.json', JSON.stringify(rows));
const n = Object.keys(rows).length, no4 = Object.values(rows).filter(r => !r.s4).map(r => r.name);
console.log('列', n, 'SUMMARY4 のない列', no4.length, no4.join(' '));
