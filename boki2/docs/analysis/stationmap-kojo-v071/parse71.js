// parse71.js — 版0.7.1 の直し役の台本（書き手・判定役・論証の検査役の台本は読み込まない）
// out7 の出力 4,060本から、版0.7.1 の数に要る値だけを抜き出して cache71.json に書く。
// 使い方：node parse71.js   （このフォルダで）
'use strict';
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, '..', 'stationmap-kojo-draft', 'out7');
const files = fs.readdirSync(OUT).filter(f => /_s(214|45|65|79)_so(6|18|30|42|54)\.txt$/.test(f));
const jobs = fs.readFileSync(path.join(OUT, 'jobs7.txt'), 'utf8').split('\n').filter(l => l.trim()).length;
const db = {};
let noS7 = 0;
for (const f of files) {
  const m = f.match(/^(.*)_s(214|45|65|79)_so(6|18|30|42|54)\.txt$/);
  const set = m[1], tier = m[2], seed = +m[3];
  const lines = fs.readFileSync(path.join(OUT, f), 'utf8').split('\n');
  const get = tag => { const l = lines.find(x => x.startsWith(tag + ' ')); return l ? JSON.parse(l.slice(tag.length + 1)) : null; };
  const s = get('SUMMARY'), s5 = get('SUMMARY5'), s7 = get('SUMMARY7');
  if (!s7) { noS7++; continue; }
  const rd = {};
  for (const k of ['T', 'H', 'A', 'B']) {
    const r = s7.read[k];
    if (!r) continue;
    rd[k] = { kTop: r.kTop, mTop: r.mTop, kPos: r.kPos, mPos: r.mPos, mNames: r.mNames, H2: r.H2raw,
      c13min: Math.min(...r.c13), lift: r.lift, ok5: r.ok5, c11: r.c11, mMed: r.mMed, wMed: r.wMed, wTop: r.wTop, p3: r.p3 };
  }
  db[`${set}|${tier}|${seed}`] = {
    set, tier, seed, mN: s5.mN, passB: s.kojo.passB, rd,
    afix: s7.afix ? { mTop: s7.afix.mTop } : null,
    perM: s5.perM, hitM: s5.hitM, Pref: s7.Pref, top30: s7.top30, grp: s7.grp,
  };
}
fs.writeFileSync(path.join(__dirname, 'cache71.json'), JSON.stringify(db));
console.log(`jobs7.txt の行 ${jobs}・出力 ${files.length}本・SUMMARY7 のない出力 ${noS7}・読んだ ${Object.keys(db).length}`);
