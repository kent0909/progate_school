// 版0.7 の判定役の台本 1：out7 の出力 4,060本から、判定に使う行だけを抜き出して1つの JSON にする。
// 書き手の台本（table7.js など）は読まない。SUMMARY・SUMMARY5・SUMMARY7 の行を出力から直に読む。
// 使い方：node parse7.js  → cache7.json
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, '../stationmap-kojo-draft/out7');
const files = fs.readdirSync(OUT).filter((f) => /_s(214|45|65|79)_so(6|18|30|42|54)\.txt$/.test(f));
const runs = {};
let noS7 = 0, bad = 0;
for (const f of files) {
  const m = f.match(/^(.*)_s(214|45|65|79)_so(\d+)\.txt$/);
  const g = m[1], key = `s${m[2]}_${m[3]}`;
  const txt = fs.readFileSync(path.join(OUT, f), 'utf8');
  const get = (tag) => { const l = txt.split('\n').find((x) => x.startsWith(tag + ' ')); return l ? JSON.parse(l.slice(tag.length + 1)) : null; };
  let s1, s5, s7;
  try { s1 = get('SUMMARY'); s5 = get('SUMMARY5'); s7 = get('SUMMARY7'); } catch (e) { bad++; continue; }
  if (!s7) { noS7++; continue; }
  const rd = {};
  for (const o of ['T', 'H', 'A', 'B']) {
    const r = s7.read[o];
    if (!r) continue;
    rd[o] = { kTop: r.kTop, mTop: r.mTop, mNames: r.mNames, kPos: r.kPos, mPos: r.mPos, wTop: r.wTop, H2: r.H2raw, c13: r.c13, lift: r.lift, c11: r.c11, ok5: r.ok5, mMed: r.mMed, wMed: r.wMed, allMed: r.allMed, p3: r.p3 };
  }
  (runs[g] = runs[g] || {})[key] = {
    passB: s1.kojo.passB, mN: s5 ? s5.mN : null, perM: s5 ? s5.perM : null, mSites: s5 ? s5.mSites.map((x) => [x.town, x.op]) : null,
    hitM: s5 ? s5.hitM : null, H2m5: s5 ? s5.H2m : null, pass5: s5 ? s5.pass5 : null,
    Pref: s7.Pref, rd, afix: s7.afix, top30: s7.top30, grp: s7.grp, ids: s7.ids, towns: s7.towns,
  };
}
fs.writeFileSync(path.join(__dirname, 'cache7.json'), JSON.stringify(runs));
console.log(`files ${files.length}  groups ${Object.keys(runs).length}  noSUMMARY7 ${noS7}  parse-error ${bad}`);
