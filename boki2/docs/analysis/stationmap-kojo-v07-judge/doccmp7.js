// 版0.7 の判定役の台本 3：設計書 0v7.5 の候補の比べの表を、自分の数え（judge7.js の当てはめ）と升ごとに突き合わせる。
// 設計書は読むだけ（書き換えない）。書き手の doctable7.md は読まない。
// 使い方：node doccmp7.js [乱数の種] > doccmp7.md
const fs = require('fs');
const path = require('path');
const J = require('./judge7.js');
const { R, SP, SPL, SO, cell, n18, med, cols, KO2of } = J;
const DOC = path.join(__dirname, '../../DESIGN-STATIONMAP-KOJO.md');
const lines = fs.readFileSync(DOC, 'utf8').split('\n');
const P = (s) => console.log(s);
const seed = Number(process.argv[2] || 20261210);

// 表の行（0v7.5。見出しの行の次から、空行まで）
const h = lines.findIndex((l) => l.startsWith('| 候補 | 元の地図・較正の形'));
const rows = [];
for (let i = h + 2; i < lines.length && lines[i].startsWith('|'); i++) rows.push({ ln: i + 1, c: lines[i].split('|').slice(1, -1).map((x) => x.trim()) });

const NAMES = { shogyo: '商業', shoten: '商店街', jutaku: '住宅地', office: '事務所', hanka: '繁華街' };
const V6 = new Set();
for (const g of Object.keys(R)) if (g.startsWith('V_')) V6.add(g.slice(2));
const forms = (c) => {
  const b = V6.has(c) ? 'V_' + c : c;
  return { oc: b, of: 'F_' + b, tc: 'T_' + b, tf: 'F_T_' + b };
};
const ex = (g) => !!R[g];
const quad = (g) => (ex(g) ? ['T', 'A'].flatMap((o) => ['top', 'pos'].map((r) => cell(g, o, r))).join('｜') : '—');
const bTop = (g) => (ex(g) ? cell(g, 'B', 'top') : '—');
const fmt = (x) => (Number.isInteger(x) ? String(x) : x.toFixed(2));

function pushT(g) {
  const k = KO2of(g);
  const tot = [], per = { shogyo: [], shoten: [], jutaku: [], office: [], hanka: [] };
  for (const key of cols()) {
    const a = R[g][key].rd.T.c11, b = R[k][key].rd.T.c11;
    let s = 0; for (const at of Object.keys(per)) { per[at].push(a[at] - b[at]); s += a[at] - b[at]; }
    tot.push(s);
  }
  const pm = Object.entries(per).map(([a, v]) => [a, med(v)]);
  const worst = pm.reduce((x, y) => (y[1] < x[1] ? y : x));
  // もう1つの定義：列ごとに「減った属性の減りだけ」を足す（増えた属性で差し引かない）
  const neg = cols().map((key) => Object.keys(per).reduce((s, at) => s + Math.min(0, R[g][key].rd.T.c11[at] - R[k][key].rd.T.c11[at]), 0));
  return { t: med(tot), neg: med(neg), worst: `${NAMES[worst[0]]} ${fmt(worst[1])}`, all: pm };
}

// 暗記 (i)：PLAN 12.9・13.1
function memoM(g, s) {
  const r6 = R[g][`${s}_6`];
  const order = r6.mSites.map((x) => x[0]);
  const pick = [...order].sort((a, b) => (r6.perM[b] - r6.perM[a]) || (order.indexOf(a) - order.indexOf(b))).slice(0, 2);
  const hs = ['18', '30', '42', '54'].map((so) => { const p = R[g][`${s}_${so}`].perM; return (p[pick[0]] + p[pick[1]]) / 24; });
  return { hit: (100 * hs.reduce((a, b) => a + b, 0)) / 4, pick };
}
const DIG = (ch) => parseInt(ch, 36);
function memoAttr(g, s, letter) {
  const r6 = R[g][`${s}_6`];
  const idx = []; for (let i = 0; i < r6.grp.length; i++) if (r6.grp[i] === letter) idx.push(i);
  const pick = [...idx].sort((a, b) => (DIG(r6.top30[b]) - DIG(r6.top30[a])) || (a - b)).slice(0, 2);
  const hs = ['18', '30', '42', '54'].map((so) => { const t = R[g][`${s}_${so}`].top30; return (DIG(t[pick[0]]) + DIG(t[pick[1]])) / 24; });
  return (100 * hs.reduce((a, b) => a + b, 0)) / 4;
}
const BASEL = ['w', 'o', 's', 't', 'j', 'h'];
function memoDiff(g) {
  const k = KO2of(g);
  return SP.map((s) => { const b = med(BASEL.map((L) => memoAttr(k, s, L))); return Math.round(memoM(g, s).hit - b); });
}

// 自分の行を作る
function mine(c) {
  const f = forms(c);
  const kc = c === 'KO2';
  const oc = kc ? 'KO2' : f.oc, of = kc ? 'F_KO2' : f.of, tc = kc ? 'T_KO2' : f.tc, tf = kc ? 'F_T_KO2' : f.tf;
  const nn = (g) => (ex(g) ? n18(g) : '—');
  const pt = pushT(oc);
  return [
    c, quad(oc), quad(of), quad(tc), quad(tf),
    [oc, of, tc, tf].map(bTop).join('｜'),
    [oc, of, tc, tf].map(nn).join('・'),
    String(n18(oc, { no5: true })),
    memoDiff(oc).join('・'),
    fmt(pt.t), pt.worst,
  ];
}
const COLN = ['候補', '元較正', '元固定', '直較正', '直固定', 'B上位', '通る/18', '⑪5外し', '暗記', '押し出しT', '減る属性'];
let nCell = 0, nSame = 0; const diffs = []; const perRow = [];
for (const row of rows) {
  const c = row.c[0];
  const m = mine(c);
  let same = 0, tot = 0; const d = [];
  for (let i = 1; i < 11; i++) {
    tot++; nCell++;
    const docv = row.c[i];
    let eq = docv === m[i];
    if (!eq && i === 8) { const a = docv.split('・').map(Number), b = m[i].split('・').map(Number); eq = a.length === 4 && a.every((x, j) => Math.abs(x - b[j]) <= 1); if (eq) d.push(`${COLN[i]}≈（±1）doc ${docv} / 自分 ${m[i]}`); }
    if (!eq && i === 9) { const ng = fmt(pushT(V6.has(c) ? 'V_' + c : c).neg); if (ng === docv) d.push(`（押し出しT は「減りだけ」の定義なら doc と同じ ${ng}）`); else d.push(`（押し出しT の「減りだけ」の定義でも違う：${ng}）`); }
    if (eq) { same++; nSame++; } else { d.push(`${COLN[i]}：doc「${docv}」／自分「${m[i]}」`); diffs.push([row.ln, c, COLN[i], docv, m[i]]); }
  }
  perRow.push({ ln: row.ln, c, same, tot, d });
}
// 無作為に選ぶ15行以上（種を書く）
function rng(s) { return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
const rnd = rng(seed);
const idx = perRow.map((_, i) => i).sort(() => rnd() - 0.5).slice(0, 18).sort((a, b) => a - b);
P('<!-- 判定役の台本 doccmp7.js の出力 -->');
P(`# doccmp7：設計書 0v7.5 の表（${rows.length}行）と自分の数えの突き合わせ`);
P('');
P(`- 乱数の種 ${seed}（線形合同法 a=1103515245, c=12345, m=2^31 で行を並べかえ、先頭18行）。全行の突き合わせも下に出す。`);
P(`- 升の数 ${nCell}、一致 ${nSame}、違い ${nCell - nSame}（暗記の列は ±1 を一致に数え、別に書く）`);
P('');
P('## 無作為の18行');
P('| 設計書の行 | 候補 | 一致した升/10 | 違い |');
P('|---|---|---|---|');
for (const i of idx) { const r = perRow[i]; P(`| ${r.ln} | ${r.c} | ${r.same}/${r.tot} | ${r.d.join('<br>') || '—'} |`); }
P('');
P('## 全行');
P('| 設計書の行 | 候補 | 一致した升/10 | 違い |');
P('|---|---|---|---|');
for (const r of perRow) P(`| ${r.ln} | ${r.c} | ${r.same}/${r.tot} | ${r.d.join('<br>') || '—'} |`);
