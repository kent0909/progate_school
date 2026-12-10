// mkjobs71.js — PLAN.md 14.1 の420本の jobs71.txt を、out7/jobs7.txt の同じ組の行から作る（置き値は写す）
'use strict';
const fs = require('fs');
const path = require('path');
const J7 = fs.readFileSync(path.join(__dirname, '..', 'stationmap-kojo-draft', 'out7', 'jobs7.txt'), 'utf8').split('\n').filter(l => l.trim());
const MAP = '/home/user/progate_school/boki2/docs/analysis/stationmap-kojo-draft/out7/maps/tokyo23-stfix7.js';
const TIERS = ['214', '45', '65', '79'], SEEDS = [6, 18, 30, 42, 54];
const line = (n, t, s) => J7.find(l => l.startsWith(`${n}_s${t}_so${s} `));
const jsonOf = l => JSON.parse(l.slice(l.indexOf('{')));
const out = [];
const add = (name, t, s, env, json) => out.push(`${name}_s${t}_so${s} ${s} ${env} ${JSON.stringify(json)}`);
for (const t of TIERS) for (const s of SEEDS) for (const b of ['mJo_F', 'mJx_F']) add('T_' + b, t, s, `DAYNULL1=1,TOKYO23=${MAP}`, jsonOf(line(b, t, s)));
for (const t of TIERS) for (const s of SEEDS) {
  const jj = jsonOf(line('mJ1', t, s));
  const mixAt = jj.mix ? 'top' : 'kojo';
  const mk = () => { const x = JSON.parse(JSON.stringify(jsonOf(line('mJ1', t, s)))); if (mixAt === 'top') x.mix = { lamM: { mode: 'site' } }; else x.kojo.mix = { lamM: { mode: 'site' } }; return x; };
  add('L4b', t, s, 'DAYNULL1=1', mk());
  add('T_L4b', t, s, `DAYNULL1=1,TOKYO23=${MAP}`, mk());
}
for (const [b, nm] of [['P4b', 'P4b'], ['m2r', 'm2r'], ['V_A_m8_mid', 'A_m8_mid']]) for (const sg of [0.1, 0.2, 0.3]) for (const t of TIERS) for (const s of SEEDS) {
  const j = jsonOf(line(b, t, s)); j.play = { sigma: sg };
  add(`P6_${nm}_s0${Math.round(sg * 100)}`, t, s, 'DAYNULL1=1', j);
}
for (const b of ['mJo_P', 'mJo_X', 'mJo_R', 'mJo_C', 'mJx_P', 'mJx_X', 'mJx_R', 'mJx_C']) for (const t of TIERS) for (const s of SEEDS) add('T_' + b, t, s, `DAYNULL1=1,TOKYO23=${MAP}`, jsonOf(line(b, t, s)));
fs.writeFileSync(path.join(__dirname, 'jobs71.txt'), out.join('\n') + '\n');
console.log(`jobs71.txt ${out.length}行`);
