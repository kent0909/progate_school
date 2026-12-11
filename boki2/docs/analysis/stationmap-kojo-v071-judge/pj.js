// pj.js — 版0.7.1 の事実の判定役の台本（直し役の parse71.js・lib71.js、書き手の table7.js は読み込まない）
// out7（4,060本）と out71（420本）の出力から、判定に要る値を抜き出して cachej.json に書く。
// 使い方：node pj.js   （このフォルダで）
'use strict';
const fs = require('fs'), path = require('path');
const DIRS = [
  path.join(__dirname, '..', 'stationmap-kojo-draft', 'out7'),
  path.join(__dirname, '..', 'stationmap-kojo-v071', 'out71'),
];
const RE = /^(.+)_s(214|45|65|79)_so(6|18|30|42|54)\.txt$/;
const db = {}; const log = [];
let dupe = 0, miss7 = 0, passBdiff = 0, c13diff = 0;
for (const dir of DIRS) {
  const files = fs.readdirSync(dir).filter(f => RE.test(f));
  let n = 0;
  for (const f of files) {
    const [, set, tier, so] = f.match(RE);
    const key = `${set}|${tier}|${so}`;
    if (db[key]) { dupe++; continue; }
    const txt = fs.readFileSync(path.join(dir, f), 'utf8');
    const pick = tag => { const i = txt.indexOf('\n' + tag + ' '); if (i < 0) return null; const j = txt.indexOf('\n', i + 1); return JSON.parse(txt.slice(i + tag.length + 2, j < 0 ? undefined : j)); };
    const S = pick('SUMMARY'), S5 = pick('SUMMARY5'), S7 = pick('SUMMARY7');
    if (!S7) { miss7++; continue; }
    // 確かめ：SUMMARY と SUMMARY5 の passB が同じか、T の ⑬ が c13 の最小≧25 と同じか
    for (const k of Object.keys(S.kojo.passB)) if (S5.passB && S5.passB[k] !== undefined && S5.passB[k] !== S.kojo.passB[k]) passBdiff++;
    if ((Math.min(...S7.read.T.c13) >= 25) !== S.kojo.passB['⑬']) c13diff++;
    const R = {};
    for (const X of Object.keys(S7.read)) {
      const r = S7.read[X];
      R[X] = { kTop: r.kTop, mTop: r.mTop, kPos: r.kPos, mPos: r.mPos, names: r.mNames, F: r.H2raw ? r.H2raw.F : null, W: r.H2raw ? r.H2raw.W : null,
        c13: Math.min(...r.c13), lift: r.lift, ok5: r.ok5, c11: r.c11, mMed: r.mMed, wMed: r.wMed, wTop: r.wTop, p3: r.p3 || null };
    }
    db[key] = { pb: S.kojo.passB, mN: S5.mN, hitM: S5.hitM, perM: S5.perM, R, afix: S7.afix ? S7.afix.mTop : null, Pref: S7.Pref, dir: path.basename(dir) };
    n++;
  }
  log.push(`${path.basename(dir)}：対象のファイル ${files.length}・読んだ ${n}`);
}
fs.writeFileSync(path.join(__dirname, 'cachej.json'), JSON.stringify(db));
const sets = new Set(Object.keys(db).map(k => k.split('|')[0]));
console.log(log.join('\n'));
console.log(`SUMMARY7 なし ${miss7}・重なった名 ${dupe}・組 ${sets.size}・SUMMARY と SUMMARY5 の passB の食い違い ${passBdiff}・T の ⑬ と c13 の食い違い ${c13diff}`);
