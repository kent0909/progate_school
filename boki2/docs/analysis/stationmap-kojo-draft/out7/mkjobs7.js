// 版0.7 の jobs7.txt を作る（PLAN.md 13.4。out6/run6.sh の job の作り方を node に写した。1行＝名 SEEDOFF 環境（カンマ区切り）JSON）。
// 置き値の JSON の鍵の順は run6.sh と同じ（固定の形の CACHE は over の文字列で合うかを確かめるので）。
// 版0.6 の25組（V）の置き値は、元の出力（較正の形）の SUMMARY5 の over をそのまま使う。out6 に SUMMARY6 の P_ref がある組は、その値を out7/cache/pref_*.json に書いて CALFIX で読む（PLAN 13.4）。
// 使い方：node out7/mkjobs7.js（out7/jobs7.txt・out7/jobs7.count・out7/cache/pref_*.json を書く）
const fs = require('fs'), path = require('path');
const O = __dirname, DR = path.join(O, '..'), D5 = path.join(DR, 'out5'), D6 = path.join(DR, 'out6'), DX = path.join(DR, '..', 'stationmap-kojo-v05-reasoning', 'out');
const C6 = path.join(D6, 'cache'), C7 = path.join(O, 'cache'), MAP7 = path.join(O, 'maps', 'tokyo23-stfix7.js'); fs.mkdirSync(C7, { recursive: true });
const SPANS = ['s214', 's45', 's65', 's79'], SEEDS = [6, 18, 30, 42, 54];
const sp = (s) => ({ s214: '', s45: '"tierSpan":4.5,', s65: '"tierSpan":6.5,', s79: '"tierSpan":7.9,' }[s]);
const G = '"lamMul":1,"entryDelay":2,"calMode":"map","whiteSpace":1';
const KO2I = '"set":"R1","K1":{"mC":1.93,"c":0.27},"void":{"e":0.5},"big":1.32,"night":0.5';
const L = [];
const env = (e, s, so) => ['DAYNULL1=1', ...e].join(',').replace(/%s/g, s).replace(/%o/g, so);
const job = (nm, e, extra, kojo = true) => { for (const s of SPANS) for (const so of SEEDS) L.push(`${nm}_${s}_so${so} ${so} ${env(e, s, so)} {${sp(s)}${G}${kojo ? `,"kojo":{${KO2I}}` : ''}${extra}}`); };
const FIX = [`CALFIX=${C6}/S_KO2_%s_so%o.json`, `CACHE=${C6}/S_KO2_%s_so%o.json`];
const FIXN = [`CALFIX=${C6}/S_KO2_%s_so%o.json`];
const T = [`TOKYO23=${MAP7}`];
const FIXT = [...T, `CALFIX=${C7}/T_KO2_%s_so%o.json`, `CACHE=${C7}/T_KO2_%s_so%o.json`];
const four = (nm, extra) => { job(nm, [], extra); job('F_' + nm, FIX, extra); job('T_' + nm, T, extra); job('F_T_' + nm, FIXT, extra); };
const mix = (x) => `,"mix":{${x}}`;
// 1 基準
job('K0', [], '', false); job('KO2', FIX, ''); job('T_K0', T, '', false); job('T_KO2', [...T, `SAVE6=${C7}/T_KO2_%s_so%o.json`], '');
// 2 mJ1・3 働く人の昼
four('mJ1', mix('"mJ":{"w":1}'));
four('m1r', mix('"m1":{"mC":1.13}')); four('m2r', mix('"m2":{"b":0.3}')); four('m1m2r', mix('"m1":{"mC":1.13},"m2":{"b":0.3}'));
// 4 V：版0.6 の25組
const V13 = ['A_m8_mid', 'C1_m8_k08125', 'C2_m8c_k0875', 'C3_m4r05_m7e05', 'C3_m4r07_m8k05', 'C3_m4r09_m8k075', 'C3_m7e05_m8k05', 'C3_m7e0_m8k05', 'C4_cD_k075', 'C4_floor_m8k075', 'X_m4hi_m7hi', 'X_m4hi_m8lo', 'X_m8_k0875'];
const V12 = ['A_m4_hi', 'B_m4m7_mid', 'B_m7m8_mid', 'C1_m8_k06875', 'C2_m8c_k075', 'C3_m4r05_m7e1', 'C3_m4r07_m7e0', 'C3_m4r07_m7e1', 'C3_m4r09_m7e0', 'C3_m7e1_m8k05', 'C3_m7e1_m8k075', 'C4d_mA_a08'];
const srcDir = (g) => (/^X_/.test(g) ? DX : /^[AB]_/.test(g) ? D5 : D6);
const tag = (t, k) => { const l = t.split('\n').find((x) => x.startsWith(k + ' ')); return l ? JSON.parse(l.slice(k.length + 1)) : null; };
let nPref = 0;
const vjobs = (GS) => { for (const g of GS) {
  const ext = {}; // 4つの形の JSON の mix の部分（較正の元の出力の over.mix から）
  for (const s of SPANS) for (const so of SEEDS) {
    const t = fs.readFileSync(path.join(srcDir(g), `${g}_${s}_so${so}.txt`), 'utf8'); const s5 = tag(t, 'SUMMARY5'), s6 = tag(t, 'SUMMARY6');
    const ov = s5.over; if (JSON.stringify(ov.kojo) !== `{${KO2I}}` || ov.act || ov.play) throw new Error('V の over が KO2＋mix でない ' + g);
    const mx = ',"mix":' + JSON.stringify(ov.mix); ext[`${s}_${so}`] = mx;
    const nm = `V_${g}_${s}_so${so}`; let e = env([], s, so);
    if (s6 && s6.Pref != null && !s6.calFix) { const f = path.join(C7, `pref_V_${g}_${s}_so${so}.json`); fs.writeFileSync(f, JSON.stringify({ Pref: s6.Pref, from: `${path.basename(srcDir(g))}/${g}_${s}_so${so}.txt` })); e += `,CALFIX=${f}`; nPref++; }
    const body = `{${sp(s)}${G},"kojo":{${KO2I}}${mx}}`;
    if (JSON.stringify(JSON.parse(body)) !== JSON.stringify(ov)) throw new Error('over の写しが元と違う ' + nm);
    L.push(`${nm} ${so} ${e} ${body}`);
  }
  for (const [pre, E] of [['F_V_', FIX], ['T_V_', T], ['F_T_V_', FIXT]]) for (const s of SPANS) for (const so of SEEDS) L.push(`${pre}${g}_${s}_so${so} ${so} ${env(E, s, so)} {${sp(s)}${G},"kojo":{${KO2I}}${ext[`${s}_${so}`]}}`);
} };
vjobs([...V13, ...V12]);
// 5 P3・P4
four('P3a', mix('"mJ":{"w":1,"rMin":4988}')); four('P3b', mix('"mJ":{"w":1,"rMin":6195}'));
four('P4a', mix('"mJ":{"w":1},"lamM":{"mode":"type"}')); four('P4b', mix('"mJ":{"w":1},"lamM":{"mode":"site"}'));
// 6 P6
for (const sg of ['0.1', '0.2', '0.3']) { const n = sg.replace('.', ''); job(`P6_KO2_s${n}0`, [], `,"play":{"sigma":${sg}}`); job(`F_P6_KO2_s${n}0`, FIXN, `,"play":{"sigma":${sg}}`); }
for (const sg of ['0.1', '0.2', '0.3']) { const n = sg.replace('.', ''); job(`P6_mJ1_s${n}0`, [], `${mix('"mJ":{"w":1}')},"play":{"sigma":${sg}}`); }
// 7 mJ の部分形
for (const k of ['F', 'P', 'X', 'R', 'C']) for (const [nm, x] of [[`mJo_${k}`, `"only":["${k}"]`], [`mJx_${k}`, `"except":["${k}"]`]]) { const e = mix(`"mJ":{"w":1,${x}}`); job(nm, [], e); job('F_' + nm, FIX, e); job('F_T_' + nm, FIXT, e); }
// 8 PLAN-after 13.B：table7.js 9章の数え直しで、余白2・⑬' の数え方で「2.14 だけで落ちる」に入った7組（W21 の12組の外）。V と同じ4つの形で足す（出力を見たあとに足した）
const V7 = ['A_m1_hi', 'A_m2_hi', 'B_m1m2_mid', 'B_m1m4_mid', 'B_m1m8_mid', 'B_m2m8_mid', 'C3_m7e05_m8k10'];
vjobs(V7);
const names = L.map((l) => l.split(' ')[0]); if (new Set(names).size !== names.length) throw new Error('名が重なる');
fs.writeFileSync(process.env.JOBS7_OUT || path.join(O, 'jobs7.txt'), L.join('\n') + '\n'); fs.writeFileSync(path.join(O, 'jobs7.count'), L.length + '\n');
console.log(`jobs7.txt ${L.length} 行・P_ref を読む V の較正の形 ${nPref} 本`);
