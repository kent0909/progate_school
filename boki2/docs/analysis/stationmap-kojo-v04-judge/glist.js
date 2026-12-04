// R・S・T・T0・U・V・Q・X の列を1行ずつ（壊れは同じ地図・段の比・seed 6・capLunch の K0 と対、passB で ⑫a を除く）
const A = JSON.parse(require('fs').readFileSync('/tmp/claude-0/s/942484862789/scratchpad/all.json'));
const f = b => b ? '○' : '×';
const k0of = n => { let m;
  if ((m = n.match(/^Q_(\w+?)_KO2_(s\d+)$/))) return `Q_${m[1]}_K0_${m[2]}`;
  if ((m = n.match(/^T_n\d+_cap(\d+)_(s\d+)$/))) return m[1] === '45' ? `P_K0_${m[2]}_so6` : `T0_K0_cap${m[1]}_${m[2]}`;
  if ((m = n.match(/^[RSUVX]\d?_.*_(s\d+)$/))) return `P_K0_${m[1]}_so6`; return null; };
for (const name of Object.keys(A).filter(n => /^(R|S|T|T0|U|V|Q|X1|X2)_/.test(n)).sort()) {
  const r = A[name], s3 = r.s3, s4 = r.s4, k0 = A[k0of(name)];
  const br = []; if (k0) for (const k in k0.s.kojo.passB) if (k !== '⑫a' && k0.s.kojo.passB[k] && !r.s.kojo.passB[k]) br.push(k);
  console.log([name, 'k' + s3.kTop + '/' + s3.kojoN, 'w' + s3.wTop + '/' + s3.wN, 'wMed' + s3.wMed, 'all' + s3.allMed, 'hitW' + s3.hitW, s4.topW + s4.hitTopW, 'rank' + s4.shinRank, '⑪w' + f(s3.wpass['⑪w']) + 'H1w' + f(s3.wpass.H1w) + 'H3w' + f(s3.wpass.H3w), '⑪k' + f(s3.kpass['⑪k']), 'br:' + (k0 ? (br.join(',') || 'なし') : '-'), 'n' + s3.nSites, 'Pref' + s3.Pref, 'c12a1:' + s3.c12a['1']].join(' '));
}
