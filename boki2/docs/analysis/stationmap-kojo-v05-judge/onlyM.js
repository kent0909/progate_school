// 判定役 v05：「M にだけ効く」の確かめ。湾岸7か所の利益（SUMMARY3 の wSites）・湾岸の上位30%の数・Pref・
// M でない属性の利益の中央（「属性ごと」の行）を、out4 の KO2 の同じ列と比べる。使い方：node onlyM.js > onlyM.md
const fs = require('fs'), path = require('path');
const D5 = path.join(__dirname, '../stationmap-kojo-draft/out5'), D4 = path.join(__dirname, '../stationmap-kojo-draft/out4');
const rd = (f, tag) => { const l = fs.readFileSync(f, 'utf8').split('\n').find((x) => x.startsWith(tag)); return l; };
const js = (f, tag) => JSON.parse(rd(f, tag + ' ').slice(tag.length + 1));
const attrMed = (f) => Object.fromEntries([...rd(f, '属性ごと').matchAll(/(\w+):(\d+)か所 利益(-?\d+)万/g)].map((m) => [m[1], +m[3]]));
const groups = [...new Set(fs.readdirSync(D5).filter((f) => /^[AB]_/.test(f)).map((f) => f.replace(/_s\d+_so\d+\.txt$/, '')))].sort();
console.log('| 組 | Pref の比（最小〜最大） | 湾岸7か所の利益の KO2 との差の最大（万） | 湾岸の上位30%の数が KO2 と違う列 | M でない5属性の利益の中央の差（万、最小〜最大） | 上位30%の線（topLine）の差（万） |');
console.log('|---|---|---|---|---|---|');
for (const g of groups) { let pr = [], wd = 0, wt = 0, ad = [], tl = [];
  for (const s of ['s214', 's45', 's65', 's79']) for (const so of [6, 18, 30, 42, 54]) {
    const f5 = path.join(D5, `${g}_${s}_so${so}.txt`), f4 = path.join(D4, `P_KO2_${s}_so${so}.txt`);
    const a = js(f5, 'SUMMARY3'), b = js(f4, 'SUMMARY3'), a1 = js(f5, 'SUMMARY'), b1 = js(f4, 'SUMMARY');
    pr.push(a1.Pref / b1.Pref); a.wSites.forEach((o, i) => { wd = Math.max(wd, Math.abs(o.op - b.wSites[i].op)); if (o.town !== b.wSites[i].town) throw 'town'; });
    if (a.wTop !== b.wTop) wt++; const am = attrMed(f5), bm = attrMed(f4); for (const t of ['shogyo', 'shoten', 'jutaku', 'office', 'hanka']) ad.push(am[t] - bm[t]); tl.push(a.topLine - b.topLine); }
  console.log(`| ${g} | ${Math.min(...pr).toFixed(4)}〜${Math.max(...pr).toFixed(4)} | ${wd} | ${wt}/20 | ${Math.min(...ad)}〜${Math.max(...ad)} | ${Math.min(...tl)}〜${Math.max(...tl)} |`); }
