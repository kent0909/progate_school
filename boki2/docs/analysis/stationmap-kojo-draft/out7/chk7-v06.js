// 版0.6 の数の確かめ直し（判定 K17・K19・K26・K33・K34・K68）。検査役の extra-checks.js・recount6.js は読まず、out5・out6 の出力と out6/table6.md から自分で数える。
// 使い方：node out7/chk7-v06.js > out7/chk7-v06.txt（draft の下で）
const fs = require('fs'); const path = require('path');
const DR = path.join(__dirname, '..'); const D5 = path.join(DR, 'out5'), D6 = path.join(DR, 'out6');
const SP = ['s214', 's45', 's65', 's79']; const SO = [6, 18, 30, 42, 54];
const tag = (f, t) => { if (!fs.existsSync(f)) return null; const l = fs.readFileSync(f, 'utf8').split('\n').find((x) => x.startsWith(t + ' ')); return l ? JSON.parse(l.slice(t.length + 1)) : null; };
const find = (g, s, so) => { for (const d of [D6, D5]) { const f = path.join(d, `${g}_${s}_so${so}.txt`); if (fs.existsSync(f)) return f; } return null; };
const out = [];
// K19：湾岸の上位30%が S_KO2 と違う列（較正の形と固定の形）
for (const g of ['B_all_hi', 'F_B_all_hi', 'B_all_mid', 'F_B_all_mid']) {
  const d = []; for (const s of SP) for (const so of SO) { const a = tag(find(g, s, so), 'SUMMARY5'), b = tag(find('S_KO2', s, so), 'SUMMARY5'); if (!a || !b) { d.push(`${s}_${so}(出力なし)`); continue; } if (a.wTop !== b.wTop) d.push(`${s}_${so}(${b.wTop}→${a.wTop})`); }
  out.push(`K19 ${g}：湾岸の上位30%（wTop）が S_KO2 と違う列 ${d.length}：${d.join(' ') || 'なし'}`);
}
// K26・K33・K34：table6.md 7章（暗記 (i)）の行を数える
const t6 = fs.readFileSync(path.join(D6, 'table6.md'), 'utf8').split('\n');
const a7 = t6.findIndex((l) => l.startsWith('## 7.')), a8 = t6.findIndex((l) => l.startsWith('## 8.'));
const rows = t6.slice(a7, a8).filter((l) => /^\| [^-組]/.test(l)).map((l) => l.split('|').map((c) => c.trim())).map((c) => ({ g: c[1], s: c[2], two: c[3], hit: parseFloat(c[4]) }));
const both = rows.filter((r) => r.two.includes('町屋1丁目') && r.two.includes('南千住7丁目'));
out.push(`K26 table6.md 7章の行 ${rows.length}（${a7 + 1}〜${a8} 行）。覚えた2か所が町屋1丁目と南千住7丁目の行 ${both.length}`);
const rg = (re) => { const h = rows.filter((r) => re.test(r.g)).map((r) => r.hit).filter((x) => !Number.isNaN(x)); return h.length ? `${Math.min(...h)}〜${Math.max(...h)}%（${h.length}行）` : '行なし'; };
out.push(`K33 m8 k0.75〜0.875 較正（A_m8_mid・C1_m8_k08125・X_m8_k0875）：${rg(/^(A_m8_mid|C1_m8_k08125|X_m8_k0875)$/)}／固定の形も入れる：${rg(/^F?_?(A_m8_mid|C1_m8_k08125|X_m8_k0875)$/)}／m8c 0.875 も入れる：${rg(/^F?_?(A_m8_mid|C1_m8_k08125|X_m8_k0875|C2_m8c_k0875)$/)}／k 1.0（A_m8_hi）：${rg(/^F?_?A_m8_hi$/)}`);
out.push(`K34 C3_m4r05_m7e05（較正・固定）：${rg(/^F?_?C3_m4r05_m7e05$/)}／C3_m4r05_m7e1：${rg(/^F?_?C3_m4r05_m7e1$/)}`);
const c5 = fs.readdirSync(D6).filter((f) => /^C5_.*_so6\.txt$/.test(f) && f.includes('s214')).map((f) => f.replace(/_s214_so6\.txt$/, ''));
out.push(`K34 直した地図で回した組（out6 の C5_）：${c5.join('・')}。C5_m4r05_m7e05 の出力：${fs.existsSync(path.join(D6, 'C5_m4r05_m7e05_s214_so6.txt')) ? 'ある' : 'ない'}`);
// K17：打ち手の組の M の上位30%（SUMMARY6 の act.mTopAct）が2以上の列と、SUMMARY5 の ⑪m
for (const g of ['C4_act_KO2', 'C4_act_m4r07', 'C4_act_m7e05', 'C4_act_m8k05']) {
  const v = [], p = []; for (const s of SP) for (const so of SO) { const f = find(g, s, so); const s6 = tag(f, 'SUMMARY6'), s5 = tag(f, 'SUMMARY5'); const a = s6 && s6.act ? s6.act.mTopAct : null; const m = a == null ? null : Array.isArray(a) ? a.length : a; v.push(m == null ? '—' : m); p.push(s5 && s5.pass5 ? s5.pass5['⑪m'] : null); }
  out.push(`K17 ${g}：打ち手で数えた M の上位30%（act.mTopAct）が2以上の列 ${v.filter((x) => x >= 2).length}/20（${v.join(',')}）／SUMMARY5 の ⑪m ○ ${p.filter(Boolean).length}/20`);
}
// K68：X_Mrec の組が out6 にあるか（元の地図に数えたか）
const xm = fs.readdirSync(D6).concat(fs.existsSync(path.join(DR, '..', 'stationmap-kojo-v05-reasoning', 'out')) ? fs.readdirSync(path.join(DR, '..', 'stationmap-kojo-v05-reasoning', 'out')) : []).filter((f) => /^X_Mrec/.test(f)).map((f) => f.replace(/_s\d+_so\d+\.txt$/, ''));
out.push(`K68 X_Mrec の組（M の9か所の駅を戻した別の地図）：${[...new Set(xm)].join('・') || 'なし'}`);
console.log(out.join('\n'));
