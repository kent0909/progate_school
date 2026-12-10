// 版0.7 の判定役の台本 11：暗記 (ii-1)「見込みの客/日（dem）の大きい順に M から2か所」を SUMMARY6 の mDetail から数える（PLAN 12.9）。
// mDetail の w の並びは [その世界で上位30%か, 開店前のライバル, dem, 家賃, 利益] と読んだ（上位30%の旗と利益の順で確かめる）。
// 使い方：node memo2j.js mJ1 T_mJ1 > memo2j.md
const fs = require('fs'); const path = require('path');
const D = path.join(__dirname, '../stationmap-kojo-draft/out7');
const SP = ['s214', 's45', 's65', 's79']; const P = (s) => console.log(s);
const md = (g, s, so) => { const l = fs.readFileSync(path.join(D, `${g}_${s}_so${so}.txt`), 'utf8').split('\n').find((x) => x.startsWith('SUMMARY6 ')); return JSON.parse(l.slice(9)).mDetail; };
P('<!-- 判定役の台本 memo2j.js の出力 -->');
for (const g of process.argv.slice(2)) {
  const out = [];
  for (const s of SP) {
    let hit = 0, n = 0, chk = 0, chkN = 0;
    for (const so of ['18', '30', '42', '54']) {
      const m = md(g, s, so);
      for (let k = 0; k < m[0].w.length; k++) {
        const pick = [...m].sort((a, b) => b.w[k][2] - a.w[k][2]).slice(0, 2);
        hit += pick.filter((x) => x.w[k][0] === 1).length; n += 2;
        // 確かめ：上位30%の旗の立つ店の利益は、旗のない店の利益より大きいか
        const on = m.filter((x) => x.w[k][0] === 1).map((x) => x.w[k][4]), off = m.filter((x) => x.w[k][0] !== 1).map((x) => x.w[k][4]);
        if (on.length && off.length) { chkN++; if (Math.min(...on) > Math.max(...off)) chk++; }
      }
    }
    out.push(`${Math.round((100 * hit) / n)}%（旗と利益の順の確かめ ${chk}/${chkN}）`);
  }
  P(`- ${g}：dem の大きい順の2か所の当たり（seed 18〜54）：${out.join('・')}`);
}
