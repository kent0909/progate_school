// 版0.7 の判定役の台本 10：較正の形と固定の形の P_ref の比・押し出しの差（0v7.12 の 6-2）と本数（0v7.4）。
// 使い方：node split7j.js > split7j.md
const fs = require('fs'); const path = require('path');
const J = require('./judge7.js'); const { R, med, cols, KO2of } = J;
const P = (s) => console.log(s);
const AT = ['shogyo', 'shoten', 'jutaku', 'office', 'hanka'];
const push = (g, c) => AT.reduce((s, a) => s + Math.min(0, R[g][c].rd.T.c11[a] - R[KO2of(g)][c].rd.T.c11[a]), 0);
const net = (g, c) => AT.reduce((s, a) => s + (R[g][c].rd.T.c11[a] - R[KO2of(g)][c].rd.T.c11[a]), 0);
P('<!-- 判定役の台本 split7j.js の出力 -->'); P('# split7j');
const pairs = Object.keys(R).filter((g) => g.startsWith('F_') && R[g.slice(2)] && !/P6/.test(g));
const pr = [], fr = [], dPush = [], dNet = [];
for (const f of pairs) {
  const c = f.slice(2);
  for (const k of cols()) { pr.push(R[c][k].Pref / R[KO2of(c)][k].Pref); fr.push(R[f][k].Pref / R[KO2of(f)][k].Pref); }
  dPush.push([c, med(cols().map((k) => push(c, k) - push(f, k)))]); dNet.push([c, med(cols().map((k) => net(c, k) - net(f, k)))]);
}
P(`- 組の対 ${pairs.length}`);
P(`- 較正の形の P_ref ÷ 同じ列の KO2：${Math.min(...pr).toFixed(4)}〜${Math.max(...pr).toFixed(4)}`);
P(`- 固定の形の P_ref ÷ 同じ列の KO2：${Math.min(...fr).toFixed(4)}〜${Math.max(...fr).toFixed(4)}`);
P(`- 押し出し（減りだけ）の 較正−固定 の中央：${Math.min(...dPush.map((x) => x[1]))}〜${Math.max(...dPush.map((x) => x[1]))}`);
P(`- 押し出し（差し引き）の 較正−固定 の中央：${Math.min(...dNet.map((x) => x[1]))}〜${Math.max(...dNet.map((x) => x[1]))}`);
const D = path.join(__dirname, '../stationmap-kojo-draft/out7');
const jobs = fs.readFileSync(path.join(D, 'jobs7.txt'), 'utf8').split('\n').filter((x) => x.trim()).length;
const outs = fs.readdirSync(D).filter((f) => /_so\d+\.txt$/.test(f)).length;
const errs = fs.readdirSync(D).filter((f) => /\.err$/.test(f)).map((f) => fs.statSync(path.join(D, f)).size).filter((s) => s > 0).length;
P(`- jobs7.txt の行 ${jobs}・出力 ${outs}・中身のある .err ${errs}`);
