// 判定役：訂正6〜8（J5・J7・J8）の数を out5 の出力から数える
const save = process.stdout.write.bind(process.stdout); process.stdout.write = () => true;
const R = require('./recount6.js'); process.stdout.write = save;
const SP = ['s214', 's45', 's65', 's79'], SO = [6, 18, 30, 42, 54];
const per = (g, f) => SP.map((s) => `${s}:` + SO.map((so) => f(R.runs[g][`${s}_${so}`])).join(',')).join(' ');
console.log('A_m4_mid mTop', per('A_m4_mid', (r) => r.s5.mTop));
console.log('A_m7_mid mTop', per('A_m7_mid', (r) => r.s5.mTop));
console.log('A_m1_lo mTop', per('A_m1_lo', (r) => r.s5.mTop));
for (const g of ['A_m1_hi', 'A_m7_mid']) { const F = Object.entries(R.runs[g]).map(([k, r]) => [k, r.s5.H2m.F]).filter(([, v]) => typeof v === 'number'); const v = F.map((x) => x[1]); console.log(`${g} H2m F：${Math.min(...v)}〜${Math.max(...v)}（最小の列 ${F.filter((x) => x[1] === Math.min(...v)).map((x) => x[0]).join(',')}）`); }
