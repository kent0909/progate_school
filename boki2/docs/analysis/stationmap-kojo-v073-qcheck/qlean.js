// qlean.js — 問いの下書きの「誘導」を、語でなく置き方と重さで数える。
// 使い方：node qlean.js > qlean.md
// 見るもの：(1) 道ごとに名が出る回数と、どの段（背景・B2 の段・道の表・小問）に出るか
//           (2) 道の表の良い面・悪い面の、文の数と、強い言い方（形容・強め）の語
//           (3) 「だけ」「唯一」「いちばん」の付く主語
//           (4) J7 の読み（判定役の別の読み）の数を、どの道に書いたか（facts73.md には全部の道にある）
'use strict';
const fs = require('fs');
const path = require('path');
const D = path.join(__dirname, '..', '..');
const all = fs.readFileSync(path.join(D, 'DESIGN-STATIONMAP-KOJO.md'), 'utf8').split('\n');
const s = all.findIndex(l => l.startsWith('### 0v73.1'));
const e = all.findIndex((l, i) => i > s && l.startsWith('#### 根拠の表'));
const Q = [];
for (let i = s; i < e; i++) if (all[i].startsWith('>')) Q.push({ n: i + 1, t: all[i].replace(/^>\s?/, '').replace(/〔根拠:[^〕]*〕/g, '') });
const out = []; const p = x => out.push(x);
p('# qlean（問いの下書きの置き方と重さ。`node qlean.js`）');
// 段の区切り
const secOf = n => n <= 35 ? '背景' : n <= 42 ? 'B2 の段' : n <= 57 ? '道の表' : '小問';
const ROADS = ['A', 'B', 'B2', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];
// (1) 名の出る回数（道の表の自分の行の頭の升は数えない）
p('');
p('## 1 道の名が出る回数と段（自分の行の「道」の升は除く）');
p('| 道 | 背景 | B2 の段 | 道の表（ほかの行・自分の行の中身） | 小問 | 計 |');
p('|---|---|---|---|---|---|');
for (const r of ROADS) {
  const re = new RegExp(`(^|[^A-Za-z_0-9])${r}(?![A-Za-z_0-9])`, 'g');
  const c = { '背景': 0, 'B2 の段': 0, '道の表': 0, '小問': 0 };
  for (const q of Q) {
    let t = q.t;
    if (t.startsWith('|')) { const cells = t.split('|').slice(1, -1); t = cells.slice(1).join('|'); }
    const m = t.match(re); if (m) c[secOf(q.n)] += m.length;
  }
  const tot = Object.values(c).reduce((a, b) => a + b, 0);
  if (r === 'A' || r === 'I') { p(`| ${r} | —（並べ方の記号 ${r} と同じ字なので数えない） | — | — | — | — |`); continue; }
  p(`| ${r} | ${c['背景']} | ${c['B2 の段']} | ${c['道の表']} | ${c['小問']} | ${tot} |`);
}
// (2) 道の表：良い面・悪い面の強い言い方
p('');
p('## 2 道の表の良い面・悪い面にある強い言い方（形容・強め・限定）');
const STRONG = ['いちばん', '唯一', 'だけ', '1つも', 'どれと組んでも', 'いつも', 'ちょうど', '分かっていません', '置いた数', '記事の数', 'まだ', '確かめていません', '止まります', '多い', '大きい', '新しい項', '新しく置きません', '勝ちすぎ', '恐れ'];
const roadT = Q.filter(q => q.n >= 44 && q.n <= 55 && q.t.startsWith('|') && !/^\|---/.test(q.t));
const H = roadT[0].t.split('|').slice(1, -1).map(x => x.trim());
const iG = H.indexOf('良い面'), iB = H.findIndex(h => h.startsWith('悪い面'));
p('| 道 | 良い面の強い言い方 | 悪い面の強い言い方 | 良い面の文 | 悪い面の文 |');
p('|---|---|---|---|---|');
for (const r of roadT.slice(1)) {
  const c = r.t.split('|').slice(1, -1).map(x => x.trim());
  const f = x => STRONG.map(w => [w, (x.match(new RegExp(w, 'g')) || []).length]).filter(([, k]) => k).map(([w, k]) => `${w}×${k}`).join('・') || '—';
  p(`| ${c[0].split('.')[0]} | ${f(c[iG])} | ${f(c[iB])} | ${(c[iG].match(/。/g) || []).length} | ${(c[iB].match(/。/g) || []).length} |`);
}
// (3) 「だけ」「唯一」「いちばん」の文（表の外も）
p('');
p('## 3 「だけ」「唯一」「いちばん」の付く所（行・段・前後20字）');
for (const q of Q) {
  const t = q.t.replace(/\*\*/g, '');
  const re = /唯一|いちばん|の1つだけ|1つだけ|B2 だけ/g; let m;
  while ((m = re.exec(t))) p(`- ${q.n}（${secOf(q.n)}）「${t.slice(Math.max(0, m.index - 20), m.index + 12)}」`);
}
// (4) J7 の読みを書いた道と、facts73.md の J7 の数
p('');
p('## 4 判定役の別の読み（J7）の数を書いた道 と facts73.md の J7 の数（直した地図）');
const F = fs.readFileSync(path.join(D, 'analysis', 'stationmap-kojo-v073', 'facts73.md'), 'utf8').split('\n');
const pick = (lab) => { const l = F.find(x => x.startsWith(`- 直した地図・${lab}`)); const m = l && l.match(/T (\d)\/6（[^）]*）｜A (\d)\/6[^｜]*｜I \d\/6｜J7 の読み T (\d)\/6・A (\d)\/6/); return m ? `T ${m[1]}/6→${m[3]}/6・A ${m[2]}/6→${m[4]}/6` : '?'; };
const map = { B: 'B（mJ1）', B2: 'B2（mJx_P）', 'C 昼の外食': 'C（m1r）', 'C 弁当・出前': 'C（m2r）', D: 'D（P4b）', E: 'E（P3a）', H: 'H（V_A_m8_mid）' };
const rowText = r => (roadT.find(x => x.t.split('|')[1].trim().startsWith(r + '.')) || { t: '' }).t;
p('| 道 | facts73 の直した地図（書き手のまま→J7） | 道の行に J7 の数があるか | 背景・B2 の段にあるか |');
p('|---|---|---|---|');
for (const [k, lab] of Object.entries(map)) {
  const r = k.split(' ')[0];
  const inRow = /読み方を別に|別の読み/.test(rowText(r));
  const inBg = Q.filter(q => q.n <= 42 && /読み方を別に|別の読み/.test(q.t) && new RegExp(`(^|[^A-Za-z])${r}(?![A-Za-z0-9])`).test(q.t)).length > 0;
  p(`| ${k} | ${pick(lab)} | ${inRow ? 'ある' : 'ない'} | ${inBg ? 'ある' : 'ない'} |`);
}
// (5) いつも勝つ町・救える町（工夫で勝ち負けが変わる町）を書いた道
p('');
p('## 5 「いつも勝つ町」「工夫で勝ち負けが変わる町」を書いた道（facts72.md 8章の数と並べる）');
const F2 = fs.readFileSync(path.join(D, 'analysis', 'stationmap-kojo-v072', 'facts72.md'), 'utf8').split('\n');
const g8 = set => { const l = F2.find(x => x.startsWith(`- ${set}：いつも`)); const m = l && l.match(/いつも (\d+)（[^）]*）・救える (\d+)/); return m ? `いつも ${m[1]}・救える ${m[2]}` : '—'; };
const m8 = { B: 'T_mJ1', B2: 'T_mJx_P', C: 'T_m1r', D: 'T_P4b', E: 'T_P3a', H: 'T_V_A_m8_mid', 'H（V_C3）': 'T_V_C3_m4r07_m8k05' };
p('| 道 | facts72 8章（直した地図） | 行に「いつも勝つ」 | 行に「勝ち負けが変わる」 |');
p('|---|---|---|---|');
for (const [k, set] of Object.entries(m8)) {
  const r = k.split('（')[0]; const t = rowText(r);
  p(`| ${k} | ${g8(set)} | ${/いつも勝つ/.test(t) ? 'ある' : 'ない'} | ${/勝ち負けが変わる/.test(t) ? 'ある' : 'ない'} |`);
}
console.log(out.join('\n'));
