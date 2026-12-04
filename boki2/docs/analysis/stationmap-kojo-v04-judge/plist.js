// P 群（今の地図の60列）を1行ずつ：kTop・wTop/wN・wMed・allMed・hitW・hitTopW・topW・shinRank・wpass・kpass・壊れ（K0 と対、⑫a を除く）・平均の順位で上位の湾岸の名・湾岸でない工場の上位
const A = JSON.parse(require('fs').readFileSync('/tmp/claude-0/s/942484862789/scratchpad/all.json'));
const brk = (r, k0) => { const a = [], p = r.s.passB, q = k0.s.passB; for (const k in q) if (k !== '⑫a' && q[k] && !p[k]) a.push(k); return a.join(',') || 'なし'; };
const f = b => b ? '○' : '×';
for (const g of (process.argv[2] || 'P').split(',')) for (const name of Object.keys(A).filter(n => n.startsWith(g + '_')).sort()) {
  const r = A[name], s3 = r.s3, s4 = r.s4;
  const m = name.match(/_(s\d+)(?:_so(\d+))?$/); let k0n = m ? (name.startsWith('P_') ? `P_K0_${m[1]}_so${m[2]}` : null) : null;
  const k0 = k0n && A[k0n];
  const wt = s3.wSites.filter(x => x.top).map(x => x.town.replace('丁目', '')).join('/');
  const nonW = s3.kTop - s3.wTop;
  console.log([name, 'k' + s3.kTop + '/' + s3.kojoN, 'w' + s3.wTop + '/' + s3.wN, 'wMed' + s3.wMed, 'all' + s3.allMed, 'hitW' + s3.hitW, s4.topW + ' ' + s4.hitTopW, 'rank' + s4.shinRank, '⑪w' + f(s3.wpass['⑪w']) + 'H1w' + f(s3.wpass.H1w) + 'H3w' + f(s3.wpass.H3w), '⑪k' + f(s3.kpass['⑪k']), 'nonW' + nonW, 'br:' + (k0 ? brk(r, k0) : '-'), wt, 'cap' + s3.capLunch, 'kW' + s4.kWorld.join(''), 'wW' + s4.wWorld.join('')].join(' '));
}
