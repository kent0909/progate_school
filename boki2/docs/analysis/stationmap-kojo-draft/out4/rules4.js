// 版0.4（直しの担当、12/4。PLAN.md 10.1）：「店が出せない」の規則を工場の候補地25か所に当てた表。rulesk.js（版0.3）の写しに、X5o（元の記録の歩き）・Uo・根拠の分けを足した。
// 使い方：node rules4.js > rules4.md（先に python3 -I nearest4.py で site-rec.json を作る）
global.window = global; const path = require('path'), fs = require('fs'); const root = path.resolve(__dirname, '../../../..');
require(path.join(root, 'js/data/tokyo23.js')); const T = SIMDATA.tokyo23; const ST = Object.fromEntries(T.stations.map((s) => [s.id, s]));
const KD = require('../kojodata3.js'); const M = KD.load(T); const KS = KD.typeSets(T, M);
const REC = JSON.parse(fs.readFileSync(path.join(__dirname, 'site-rec.json'), 'utf8'));
const kojo = T.sites.filter((s) => s.type === 'kojo');
const DANTI = { 大田区: ['平和島2丁目', '平和島3丁目', '平和島6丁目'], 江戸川区: ['臨海町2丁目', '臨海町3丁目', '臨海町4丁目'], 板橋区: ['高島平6丁目', '高島平7丁目'], 足立区: ['入谷1丁目', '入谷5丁目', '入谷6丁目', '入谷7丁目'] };
const typ = (s) => (KS.R1.has(s.id) ? '湾岸' : M[s.id].W >= 10000 ? '事務所街' : '住工混在');
const R = {
  X1: (s) => s.zone === '工専',
  X2: (s) => (DANTI[s.ward] || []).includes(s.town),
  X2b: (s) => /流通業務/.test(s.desc || ''),
  X3: (s) => (M[s.id].eat == null ? null : M[s.id].eat === 0),
  X4: (s, cut = 1000) => M[s.id].W + (M[s.id].R || 0) < cut,
  X4s: (s, cut = 1000) => (M[s.id].R == null ? (M[s.id].W >= cut ? false : null) : M[s.id].W + M[s.id].R < cut),
  X5o: (s, cut = 1000) => REC[s.id].walkO > cut,
  X5: (s, cut = 1000) => s.walk > cut, // 版0.3（割り当てた駅の歩き）。比べだけ
};
const BASIS = { X1: '法令で建てられない（建築基準法48条13項・別表第二（わ）5号）', X2: '法令で建てられない（流通業務市街地法5条1項。町の名で当てた）', X2b: '法令の代わりの文の印（地価の鑑定の「流通業務」）', X3: '建てられるが実際に0軒（経済センサスの宿泊飲食0）', X4: '置き値（人1,000未満）', X4s: '置き値（人1,000未満、厳しい読み）', X5o: '置き値（歩き1,000m 超、元の記録の歩き）', X5: '置き値（歩き1,000m 超、割り当てた駅の歩き。版0.3）' };
const or = (...ks) => (s) => { const v = ks.map((k) => R[k](s)); return v.some((x) => x === true) ? true : v.some((x) => x === null) ? null : false; };
const PARTS = { L: ['X1', 'X2'], A: ['X1', 'X2b'], Uo: ['X1', 'X2', 'X2b', 'X3', 'X4', 'X5o'] };
for (const [k, ks] of Object.entries(PARTS)) R[k] = or(...ks);
const names = ['X1', 'X2', 'X2b', 'X3', 'X4', 'X4s', 'X5o', 'L', 'A', 'Uo', 'X5'];
const mk = (v) => (v === true ? '出せない' : v === false ? '出せる' : '決まらない');
const P = (x) => console.log(x);
P('# 「店が出せない」の規則の当てはめ（版0.4。rules4.js が作る。規則は PLAN.md 9.1 と 10.1。X5o は元の記録の歩き、X5 は版0.3 の比べ）\n');
P('## 1. 25か所×規則\n');
P('| id | 町 | 駅（段） | 型 | zone | 今の walk | 元の記録の最寄り駅・歩き | X5o の歩き | 従業者 | 夜間人口 | 宿泊飲食 | ' + names.join(' | ') + ' |');
P('|' + '---|'.repeat(11 + names.length));
for (const s of kojo) { const m = M[s.id], r = REC[s.id];
  P(`| ${s.id} | ${s.town} | ${ST[s.st].name}（${ST[s.st].tier}） | ${typ(s)} | ${s.zone} | ${s.walk} | ${r.near} ${r.walkRec}（${r.cls}） | ${r.walkO} | ${m.W.toLocaleString()} | ${m.R == null ? '—' : m.R.toLocaleString()} | ${m.eat} | ` + names.map((k) => mk(R[k](s))).join(' | ') + ' |'); }
P('\n## 2. 規則ごとの数と根拠の分け\n');
P('| 規則 | 根拠の分け | 出せない | 決まらない | 湾岸（7）で消える | 住工混在（17）で消える | 事務所街（1）で消える | 残る湾岸 | 東雲2丁目 | 出せない所（当たった規則） |');
P('|---|---|---|---|---|---|---|---|---|---|');
for (const k of names) { const hit = kojo.filter((s) => R[k](s) === true), und = kojo.filter((s) => R[k](s) === null);
  const by = (t) => hit.filter((s) => typ(s) === t).length; const shin = kojo.find((s) => s.town === '東雲2丁目');
  const basis = PARTS[k] ? '合わせた規則（' + PARTS[k].join('・') + '）' : BASIS[k];
  const why = (s) => (PARTS[k] ? '（' + PARTS[k].filter((x) => R[x](s) === true).join('・') + '）' : '');
  P(`| ${k} | ${basis} | ${hit.length} | ${und.length}${und.length ? '（' + und.map((s) => s.town).join('・') + '）' : ''} | ${by('湾岸')} | ${by('住工混在')} | ${by('事務所街')} | ${7 - by('湾岸')} | ${R[k](shin) === true ? '消える' : '残る'} | ${hit.map((s) => s.town + why(s)).join('・') || '—'} |`); }
P('\n## 3. 合わせた規則の中身を根拠で分けた数（L・A・Uo。1か所が2つ以上に当たれば重ねて数える）\n');
P('| 規則 | 法令（X1・X2） | 文の印（X2b） | 実際に0軒（X3） | 置き値（X4・X5o） | 置き値だけで当たる所 |'); P('|---|---|---|---|---|---|');
for (const [k, ks] of Object.entries(PARTS)) { const hit = kojo.filter((s) => R[k](s) === true); const c = (xs) => hit.filter((s) => xs.some((x) => ks.includes(x) && R[x](s) === true)).length;
  const only = hit.filter((s) => ks.filter((x) => R[x](s) === true).every((x) => ['X4', 'X5o'].includes(x)));
  P(`| ${k} | ${c(['X1', 'X2'])} | ${c(['X2b'])} | ${c(['X3'])} | ${c(['X4', 'X5o'])} | ${only.map((s) => s.town).join('・') || '—'} |`); }
P('\n## 4. X5o の線の頑健さ（報告だけ）\n'); P('| 線 | 出せない | 湾岸で消える | 出せない所 |'); P('|---|---|---|---|');
for (const c of [800, 1000, 1200, 1500]) { const hit = kojo.filter((s) => R.X5o(s, c)); P(`| X5o ${c}m | ${hit.length} | ${hit.filter((s) => typ(s) === '湾岸').length} | ${hit.map((s) => s.town).join('・')} |`); }
