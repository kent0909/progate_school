// M（湾岸でない工場）のうち、割り当てた駅と元の記録の最寄り駅が違う所（out4/nearest4.md 3章の diff_in）だけ、
// 駅を元の記録の駅に、歩きを元の記録の歩きに置き換えた地図を作る（B 章の「データの見直し」の試し）。元の tokyo23.js は書き換えない。
// 使い方：node mk-mrec.js > out/tokyo23-Mrec.js
const path = require('path');
global.window = global; require(path.join(__dirname, '../../../js/data/tokyo23.js'));
const T = JSON.parse(JSON.stringify(window.SIMDATA.tokyo23));
const REC = { // id: [元の記録の駅, 元の記録の歩き]（nearest4.md 3章の表のまま）
  's007-4': ['浅草橋', 290], 's015-5': ['京成関屋', 810], 's054-3': ['三河島', 470], 's150-2': ['日暮里', 700],
  's431-1': ['町屋', 900], 's438-1': ['穴守稲荷', 1400], 's447-1': ['町屋', 530], 's449-1': ['王子', 1100], 's450-1': ['町屋', 470] };
const log = [];
for (const [id, [nm, w]] of Object.entries(REC)) {
  const s = T.sites.find((x) => x.id === id); const st = T.stations.filter((x) => x.name === nm);
  if (!s || st.length !== 1) throw new Error(`${id} ${nm} ${st.length}`);
  const old = T.stations.find((x) => x.id === s.st);
  log.push(`${id} ${s.town}: ${old.name}(段${old.tier}) ${s.walk}m → ${nm}(段${st[0].tier}) ${w}m`);
  s.st = st[0].id; s.walk = w;
}
process.stderr.write(log.join('\n') + '\n');
process.stdout.write('// 論証の検査（版0.5）の試しの地図。js/data/tokyo23.js の写しで、M の9か所の駅と歩きだけを元の記録に置き換えた（mk-mrec.js）。ゲームには使わない。\n(function (g) {\n  const SIM = (g.SIMDATA = g.SIMDATA || {});\n  SIM.tokyo23 = ' + JSON.stringify(T) + ';\n})(typeof window !== \'undefined\' ? window : globalThis);\n');
