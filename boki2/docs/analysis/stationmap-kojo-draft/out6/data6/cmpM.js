// 決定⑯の材料：M（工場の型で湾岸の型 R1 に入らない町）の地図の値が、工場（R1）・住宅地・準工業の住宅地・商店街のどれに近いか。
// 地図（js/data/tokyo23.js）の day・food・price と、kojodata3（count.txt §6）の W・R・eat・per1000・osm500 を並べる。書き換えはしない。
const path = require('path'), root = path.resolve(__dirname, '../../../../..');
global.window = global; require(path.join(root, 'js/data/tokyo23.js'));
const T = window.SIMDATA.tokyo23, K = require('../../kojodata3.js');
const MK = K.load(T), sets = K.typeSets(T, MK);
const kojo = T.sites.filter((s) => s.type === 'kojo');
const M = kojo.filter((s) => !sets.R1.has(s.id)), R1 = kojo.filter((s) => sets.R1.has(s.id));
const med = (a) => { a = a.filter((x) => x != null && !isNaN(x)).sort((x, y) => x - y); const n = a.length; return n ? (n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2) : null; };
const q = (a, p) => { a = a.filter((x) => x != null).sort((x, y) => x - y); return a.length ? a[Math.floor(p * (a.length - 1))] : null; };
const grp = {
  'M（工場で湾岸でない）': M, 'R1（湾岸・物流）': R1,
  '住宅地 全部': T.sites.filter((s) => s.type === 'jutaku'),
  '住宅地のうち用途が準工業': T.sites.filter((s) => s.type === 'jutaku' && /準工/.test(s.zone || '')),
  '商店街 全部': T.sites.filter((s) => s.type === 'shoten'),
  '商店街のうち用途が準工業': T.sites.filter((s) => s.type === 'shoten' && /準工/.test(s.zone || '')),
};
console.log('| 群 | か所 | day 中央（25%・75%） | food 中央（25%・75%） | 地価 中央 円/㎡ |');
console.log('|---|---|---|---|---|');
for (const [k, a] of Object.entries(grp)) {
  const d = a.map((s) => s.day), f = a.map((s) => s.food), p = a.map((s) => s.price);
  const r = (x) => (x == null ? '—' : x.toFixed(3));
  console.log(`| ${k} | ${a.length} | ${r(med(d))}（${r(q(d, .25))}・${r(q(d, .75))}） | ${r(med(f))}（${r(q(f, .25))}・${r(q(f, .75))}） | ${Math.round(med(p)).toLocaleString()} |`);
}
console.log('\nM の町ごと（count.txt §6 のメッシュの値）');
console.log('| id | 町 | 用途 | day | food | W | R | 飲食の事業所 | 従業者1,000人あたり | OSM 500m |');
console.log('|---|---|---|---|---|---|---|---|---|---|');
for (const s of M) { const m = MK[s.id] || {}; console.log(`| ${s.id} | ${s.town} | ${s.zone} | ${s.day} | ${s.food} | ${m.W} | ${m.R} | ${m.eat} | ${m.per1000} | ${m.osm500} |`); }
const pm = M.map((s) => (MK[s.id] || {}).per1000), rm = M.map((s) => (MK[s.id] || {}).R), wm = M.map((s) => (MK[s.id] || {}).W);
console.log(`\nM の中央：従業者 ${med(wm)}・夜間人口 ${med(rm)}・従業者1,000人あたりの飲食 ${med(pm)}（25% ${q(pm, .25)}・75% ${q(pm, .75)}）`);
console.log('比べる相手（count.txt §6 の属性の表、手で写した数）：住宅地 従業者 1,831・夜間人口 4,988・1,000人あたり 4.6・8.8・13.9／商店街 2,496・5,584・9.0・14.7・21.9／工場25か所 1,974・3,901・1.9・6.8・12.7');
// V4（m7 の物差し）を実数で：M の18か所と、事務所街の東神田3丁目を除く17か所
for (const [lab, A] of [['M 18か所', M], ['M のうち住工混在の17か所（東神田3丁目を除く）', M.filter((s) => s.town !== '東神田3丁目')]]) {
  const e = A.map((s) => MK[s.id].eat), p = A.map((s) => MK[s.id].per1000), o2 = A.map((s) => MK[s.id].osm200), o5 = A.map((s) => MK[s.id].osm500);
  console.log(`\n${lab}：500m メッシュの宿泊飲食の事業所 中央 ${med(e)}（最小 ${Math.min(...e)}・最大 ${Math.max(...e)}）／従業者1,000人あたり 中央 ${med(p)}／OSM ラーメン店 200m が0の所 ${o2.filter((x) => x === 0).length}/${A.length}・500m が0の所 ${o5.filter((x) => x === 0).length}/${A.length}・500m の中央 ${med(o5)}・500m の平均 ${(o5.reduce((t, x) => t + x, 0) / A.length).toFixed(2)}（比べ：count.txt §6 の属性の表の OSM ラーメン 500m の平均 住宅地 2.49・商店街 4.28・工場25 1.48）`);
}
