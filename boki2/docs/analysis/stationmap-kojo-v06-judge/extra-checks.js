// 判定役：設計書の個別の数（訂正1の P_ref・判定書8章4・湾岸が KO2 と同じ組の数・暗記の幅・mA の段の比ごと・act の mTopAct）を出力から数える
const fs = require('fs'); const path = require('path');
const save = process.stdout.write.bind(process.stdout); process.stdout.write = () => true;
const R = require('./recount6.js'); process.stdout.write = save;
const SP = ['s214', 's45', 's65', 's79'], SO = [6, 18, 30, 42, 54];
const P = console.log;
// 1. ⑪m の段の比ごと（mA）
for (const g of ['C4d_mA_a05', 'C4d_mA_a07', 'C4d_mA_a08', 'F_C4d_mA_a08']) P(`${g} ⑪m（段の比ごと 5 seed の○）：${SP.map((s) => SO.filter((so) => R.my4(R.runs[g][`${s}_${so}`])['⑪m']).length).join('・')}`);
// 2. 訂正1：P_ref の KO2（out4 P_KO2 の SUMMARY3.Pref）との比の最小
const prefKO2 = (k) => R.base.KO2o[k].s3.Pref;
for (const pat of [/^A_m1_/, /^A_m2_/, /^A_m9_/, /^B_all_/, /^A_m4_/]) { const r = []; for (const g of R.grps.filter((x) => pat.test(x))) for (const [k, v] of Object.entries(R.runs[g])) r.push(v.s5.Pref / prefKO2(k)); P(`P_ref 比 ${pat}：最小 ${Math.min(...r).toFixed(4)}・最大 ${Math.max(...r).toFixed(4)}`); }
// 3. 判定書8章4：B_all の湾岸の差の列
for (const g of ['B_all_hi', 'F_B_all_hi', 'B_all_mid', 'F_B_all_mid']) { const d = []; for (const [k, v] of Object.entries(R.runs[g])) { const b = R.base.KO2o[k].wTop; if (b !== v.wTop) d.push(`${k}(${b}→${v.wTop})`); } P(`${g} 湾岸が KO2 と違う列：${d.length} ${d.join(' ')}`); }
// 4. 湾岸が KO2 と20列とも同じ組
const same = R.grps.filter((g) => Object.entries(R.runs[g]).every(([k, v]) => (R.mapOf(g) === 'stfix' ? R.base.KO2s[k] : R.base.KO2o[k]).wTop === v.wTop));
P(`湾岸が KO2 と20列とも同じ組：${same.length}/${R.grps.length}。違う組：${R.grps.filter((g) => !same.includes(g)).join('・')}`);
// 5. 暗記 (i) の幅
const rngm = (gs) => { const h = gs.flatMap((g) => R.MEMO[g].map((x) => x.hit)); return `${Math.min(...h)}〜${Math.max(...h)}`; };
P(`m8 k0.75〜0.875（A_m8_mid・C1_m8_k08125・X_m8_k0875、較正）：${rngm(['A_m8_mid', 'C1_m8_k08125', 'X_m8_k0875'])}／固定も入れる：${rngm(['A_m8_mid', 'C1_m8_k08125', 'X_m8_k0875', 'F_A_m8_mid', 'F_C1_m8_k08125', 'F_X_m8_k0875'])}／m8c 0.875 も入れる：${rngm(['A_m8_mid', 'C1_m8_k08125', 'X_m8_k0875', 'F_A_m8_mid', 'F_C1_m8_k08125', 'F_X_m8_k0875', 'C2_m8c_k0875', 'F_C2_m8c_k0875'])}`);
P(`条件つき m8（C4_cD_k075・F_）：${rngm(['C4_cD_k075', 'F_C4_cD_k075'])}`);
P(`m4 0.5＋m7 0.5（C3_m4r05_m7e05・F_）：${rngm(['C3_m4r05_m7e05', 'F_C3_m4r05_m7e05'])}`);
P(`σ0.15＋m8（C4_play015_m8・F_）：${rngm(['C4_play015_m8', 'F_C4_play015_m8'])}／A_m8_mid：${rngm(['A_m8_mid'])}`);
// 6. act：SUMMARY6.act.mTopAct（値段×営業時間の9通りで数えた M の上位30%）と、⑪m（pass5 の通しの数え）
const D6 = path.join(__dirname, '..', 'stationmap-kojo-draft', 'out6');
for (const g of ['C4_act_KO2', 'C4_act_m4r07', 'C4_act_m7e05', 'C4_act_m8k05']) { const a = [], m = []; for (const s of SP) for (const so of SO) { const t = fs.readFileSync(path.join(D6, `${g}_${s}_so${so}.txt`), 'utf8').split('\n'); const s6 = JSON.parse(t.find((l) => l.startsWith('SUMMARY6 ')).slice(9)); a.push(s6.act.mTopAct.length); m.push(R.runs[g][`${s}_${so}`].s5.mTop); } P(`${g}：打ち手で数えた M の上位30%が2以上の列 ${a.filter((x) => x >= 2).length}/20（${a.join(',')}）／pass5 の ⑪m ${m.filter((x) => x >= 2).length}/20`); }
// 7. 通る組の中で m8・m1・m2（cD・cW を含む）を含まない組
const pr = R.grps.filter((g) => Object.values(R.V[g]).includes('通る'));
P(`通る75行のうち m8/m9/m1/m2/cD/cW を含まない行：${pr.filter((g) => !/m8|m9|m1(?!0)|m2|cD|cW/.test(g)).join('・')}`);
// 8. 通る行の hitM の最小・最大
const hm = pr.flatMap((g) => R.MEMO[g].map((x) => x.hm)); P(`通る行の hitM：${Math.min(...hm)}〜${Math.max(...hm)}`);
