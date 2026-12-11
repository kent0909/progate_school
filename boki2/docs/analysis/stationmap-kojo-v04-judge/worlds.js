// 世界ごとの数（kWorld・wWorld）と perW、壊れの2つの読み（passB・pass）を自分で数える
const A = JSON.parse(require('fs').readFileSync('/tmp/claude-0/s/942484862789/scratchpad/all.json'));
const sp = ['s214', 's45', 's65', 's79'], so = [6, 18, 30, 42, 54];
for (const g of ['KO2', 'KO2T']) for (const s of sp) {
  const out = [];
  let mk = [], mw = [], nw = [], per = {};
  for (const e of so) {
    const r = A[`P_${g}_${s}_so${e}`], k0 = A[`P_K0_${s}_so${e}`];
    const K = r.s4.kWorld, W = r.s4.wWorld;
    mk.push((K.reduce((a, b) => a + b) / 12).toFixed(2)); mw.push((W.reduce((a, b) => a + b) / 12).toFixed(2));
    nw.push(K.filter((k, i) => k - W[i] > 0).length);
    for (const t in r.s4.perW) (per[t] = per[t] || []).push(r.s4.perW[t]);
    const b1 = [], b2 = [];
    for (const k in k0.s.kojo.passB) if (k !== '⑫a' && k0.s.kojo.passB[k] && !r.s.kojo.passB[k]) b1.push(k);
    for (const k in k0.s.pass) if (k !== '⑫a' && k0.s.pass[k] && !r.s.pass[k]) b2.push(k);
    out.push(`so${e}:passB[${b1}] pass[${b2}] kpass${JSON.stringify(r.s.kojo.kpass)}`);
  }
  console.log(g, s, 'k平均', mk.join(','), 'w平均', mw.join(','), '湾岸でない工場の入った世界', nw.join(','));
  console.log('  perW', Object.entries(per).map(([t, v]) => t.replace('丁目', '') + ':' + v.join(',')).join(' '));
  console.log('  ' + out.join(' | '));
}
