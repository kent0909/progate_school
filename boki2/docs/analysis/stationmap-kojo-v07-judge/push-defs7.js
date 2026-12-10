// 押し出し T の定義の候補を並べる（設計書の数がどの定義で出るかを見る）。判定役の台本。
const J = require('./judge7.js');
const { R, med, cols, KO2of } = J;
const AT = ['shogyo', 'shoten', 'jutaku', 'office', 'hanka'];
const defs = {
  sum: (d) => d.reduce((a, b) => a + b, 0),
  negOnly: (d) => d.reduce((a, b) => a + Math.min(0, b), 0),
};
const gs = process.argv.slice(2);
for (const g of gs) {
  const out = [];
  for (const [nm, f] of Object.entries(defs)) {
    const v = cols().map((k) => f(AT.map((a) => R[g][k].rd.T.c11[a] - R[KO2of(g)][k].rd.T.c11[a])));
    out.push(`${nm} 中央 ${med(v)}（${Math.min(...v)}〜${Math.max(...v)}）`);
  }
  // 属性ごとの中央の和
  const s2 = AT.map((a) => med(cols().map((k) => R[g][k].rd.T.c11[a] - R[KO2of(g)][k].rd.T.c11[a])));
  out.push(`属性ごとの中央の和 ${s2.reduce((a, b) => a + b, 0)}（${AT.map((a, i) => a + ' ' + s2[i]).join('・')}）`);
  console.log(`${g}：${out.join(' ／ ')}`);
}
