// 回し直す4本の選び（種 20261204）。固定2本＋無作為2本（KO2T の20列から1本、T の18列から1本）
const fs = require('fs'), R = require('./rng.js')(20261204);
const jobs = fs.readFileSync(__dirname + '/../stationmap-kojo-draft/out4/jobs4.txt', 'utf8').trim().split('\n').map(l => l.split(' ')[0]);
const ko2t = jobs.filter(j => /^P_KO2T_/.test(j)), t = jobs.filter(j => /^T_/.test(j));
const pick = a => a[Math.floor(R() * a.length)];
console.log(['P_KO2_s65_so42', 'Q_X5o_KO2_s45', pick(ko2t), pick(t)].join('\n'));
