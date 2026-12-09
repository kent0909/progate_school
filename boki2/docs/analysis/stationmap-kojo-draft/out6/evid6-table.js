// 版0.6 の「検査役の筋から採ったもの」の表（依頼 A）。版0.5 の検査書2本の指摘（判定 J1〜J11・判定書「やっていないことに足りないもの」の6つ・論証 V1〜V13・依頼書 Q1〜Q7）の全部を1行ずつ。
// 確かめること：(1) 原文の語句が検査書のその行に本当にある (2) 出力の語句がそのファイルに本当にある (3) 直した所の印〔v06:番号〕が文書に本当にあり、その「ファイル:行」を機械で出す。
// 使い方：node out6/evid6-table.js > out6/evid6-table.md（draft の下で）。落ちた行は ✗、終わりに数。
// 「採らない」「一部」の理由に使ってよい語は 学習効果・面白さ・正しさ・規約 の4つだけ（依頼 A）。理由の列にこの4語のどれかがない「採らない／一部」は ✗。
const fs = require('fs'); const path = require('path');
const B2 = path.join(__dirname, '..', '..', '..', '..'); // boki2/
const DOCS = path.join(B2, 'docs');
const AUD = { judge: path.join(DOCS, 'audit', 'STATIONMAP-KOJO-v05-judge.md'), reasoning: path.join(DOCS, 'audit', 'STATIONMAP-KOJO-v05-reasoning.md') };
const norm = (s) => s.normalize('NFKC').replace(/\*\*/g, '').replace(/[\s　]+/g, '');
const lineOf = (k, n) => fs.readFileSync(AUD[k], 'utf8').split('\n')[n - 1] || '';
const fileHas = (f, p) => { const fp = path.join(B2, f); return fs.existsSync(fp) && norm(fs.readFileSync(fp, 'utf8')).includes(norm(p)); };
// 印を探す文書（boki2/ から）
const TGT = ['docs/DESIGN-STATIONMAP-KOJO.md', 'docs/CODEX-TASK-stationmap-data-kojo.md', 'docs/CODEX-TASK-stationmap-sim-2-ADD1.md', 'docs/analysis/stationmap-kojo-draft/PLAN-after.md', 'docs/analysis/stationmap-kojo-draft/out6/table6.js', 'docs/analysis/stationmap-kojo-draft/out6/split6.js'];
const where = (id) => { const hits = []; for (const f of TGT) { const fp = path.join(B2, f); if (!fs.existsSync(fp)) continue; fs.readFileSync(fp, 'utf8').split('\n').forEach((l, i) => { if (l.includes(`〔v06:${id}〕`)) hits.push(`${f.replace(/^docs\//, '')}:${i + 1}`); }); } return hits; };
const DR = 'docs/analysis/stationmap-kojo-draft/';
// [番号, 採る/採らない/一部, 検査書, 行, 原文の語句, 出力のファイル（boki2/ から）, 出力の語句, 何をしたか（採らない・一部はその理由も）]
const R = [
  ['J1', '採る', 'judge', 24, '「M にだけ効く」は誤り', DR + 'out6/split6.md', '仕組みそのものの分', '版0.5 の4つの文（95・106・226・286行）を 0v6.9 で訂正。較正を KO2 の値に止めた形（F_）を全部の組で回し、仕組みの分と較正の分を split6.md で分けた'],
  ['J2', '採る', 'judge', 25, '論文の第4章に「昼食をとる場所」の調査の図がある', 'research/notes/web/kojo5/omu-jukou-konzai-thesis#ch4.md', '図4−20', '第4章を読み直し、図4−20 の数を目で読んでノートに書いた。版0.5 の 24・92・407・519行を 0v6.9 で訂正'],
  ['J3', '採る', 'judge', 26, '「大阪の21件で昼は家」は言い過ぎ', 'research/notes/web/kojo5/omu-jukou-konzai-thesis#ch4.md', '昼食', '版0.5 の 24・91・101・356・385・407・519行を 0v6.9 で訂正（家か工場の中、外の例はない）'],
  ['J4', '採る', 'judge', 27, '選んだ行だけで言える', DR + 'out6/table6.md', '暗記 (i)', '版0.5 の 27・301行を 0v6.9 で訂正。名の当たりは全部の組・全部の段の比で table6.md 7章に出した'],
  ['J5', '採る', 'judge', 28, '（4.5〜7.9 では満たす）', 'docs/analysis/stationmap-kojo-v05-judge/recount.md', '4.5:0/0 6.5:0/0', '版0.5 の 26行を 0v6.9 で訂正'],
  ['J6', '採る', 'judge', 29, 'ADD1 の H2m の「世界（seed）ごとに」は読みが割れる', 'docs/CODEX-TASK-stationmap-sim-2-ADD1.md', 'K×N', 'ADD1 0\'章7 を「世界＝K×N（試しは12のくじ k）」に。data-kojo 版4 の D8 も同じ'],
  ['J7', '採る', 'judge', 30, '数の外れ（3か所）', DR + 'PLAN-after.md', '57万', '版0.5 の 385・389・140行の数を 0v6.9 で訂正。PLAN の 62 は PLAN-after 12.B'],
  ['J8', '採る', 'judge', 31, 'seed 6 と 42 で×', 'docs/analysis/stationmap-kojo-v05-judge/recount.md', 'A_m1_lo', '版0.5 の 232行を 0v6.9 で訂正'],
  ['J9', '採る', 'judge', 32, '百分率を整数に丸めてから85未満を見る', DR + 'out6/table6.md', 'H2m の丸め（判定 J9）', '依頼書 data-kojo 版4 D8・ADD1 0\'章7 に「丸める前の値で比べる」。試しの台本は回し直さず、丸めた値がちょうど85の列を table6.md 8章で全部出した'],
  ['J10', '採る', 'judge', 33, 'kpass）は ⑪k をまだ max(2,⌈0.1n⌉) で数える', DR + 'out6/allk6.js', 'Math.max(2, Math.ceil(0.1 * kAll.length))', '版0.6 の当てはめは SUMMARY5 の pass5（線3）だけで数え、SUMMARY3 の kpass は使わない（table6.js の頭書き）。直した地図も工場は25で同じ'],
  ['J11', '採る', 'judge', 34, '0〜73万', DR + 'PLAN-after.md', '0〜73万', 'PLAN-after 12.B に訂正（PLAN.md は触らない）'],
  ['8-1', '採る', 'judge', 267, '較正の Pref が仕組みで動き', DR + 'out6/split6.md', 'P_ref', 'J1 と同じ。やっていないこと（版0.6）に「分けたのは12の世界の試しの範囲」を書いた'],
  ['8-2', '採る', 'judge', 268, '論文の第4章（図4−20 昼食をとる場所）を読んでいない', 'research/notes/web/kojo5/omu-jukou-konzai-thesis#ch4.md', '図4−20', 'J2 と同じ'],
  ['8-3', '採る', 'judge', 269, '押し出しの数が、枠による分と Pref による分を分けていない', DR + 'out6/split6.md', '押し出し', 'J1 の分け（split6.md）'],
  ['8-4', '採る', 'judge', 270, 'B_all の H1w 16列の理由', DR + 'out6/split6.md', 'B_all', '固定の形の F_B_all と並べ、湾岸の上位30%の差が較正の分か仕組みの分かを split6.md に出した'],
  ['8-5', '採る', 'judge', 271, 'H2m を丸めてから線と比べている', DR + 'out6/table6.md', 'H2m の丸め（判定 J9）', 'J9 と同じ'],
  ['8-6', '採る', 'judge', 272, '(f) の名の文を、選んだ組だけから書いた', DR + 'out6/table6.md', '暗記 (i)', 'J4 と同じ'],
  ['V1', '採る', 'reasoning', 25, '⑬ の数え方の産物', DR + 'out6/table6.md', 'K0（仕組みなし）自身の ⑬', '決定⑮：⑬ を3通り（書き手のまま・余白2・⑬\'）で全部の組に並べ、選ばない。K0 自身の最小を表の頭に'],
  ['V2', '採る', 'reasoning', 27, 'H1w を入れた5本と外した4本を並べ', DR + 'out6/table6.md', 'M の案の当てはめには掛けない', '決定⑭：M の当てはめは4本。湾岸の数は table6.md 5章に別に'],
  ['V3', '採る', 'reasoning', 28, '今は出すべきでなく', 'docs/DESIGN-STATIONMAP-KOJO.md', '問いの下書き', '決定⑰：版0.6 の検査が済むまで問いは出さない。0v6.11 は下書きで、選択肢は同じ形・抜けていた4つを入れた'],
  ['V4', '採る', 'reasoning', 32, '物差しの選び方が向きを決めている', DR + 'out6/data6/cmpM.txt', 'OSM 500m', '実数の物差し（宿泊飲食の事業所の実数・500m のラーメン店の0の数と平均）を cmpM.txt で並べ、0v6.2 で書き直した'],
  ['V5', '採る', 'reasoning', 29, 'データの直しで、問いの立て方がすり替わっている', DR + 'out6/data6/itabashi-sum.txt', '30%以上', '決定⑯：データの問い「M に工場の値を当てるのは正しいか」として 0v6.3 に資料で答えた（向きは割れる）'],
  ['V6', '採る', 'reasoning', 33, '論文の向きと範囲', 'research/notes/web/kojo5/omu-jukou-konzai-thesis#ch4.md', '御幣島', '図4−20 の5地区を写し、九条の21件の選び方（無作為でない）を 0v6.2 に書いた'],
  ['V7', '採る', 'reasoning', 34, 'ω≧0.5 で暦が工場から住宅地へ一気に切り替わる', DR + 'out6/table6.md', 'C2_m8c', 'C2：段差なしの式 m8c を5点×20列。C1：k を 0.0625 刻み'],
  ['V8', '採る', 'reasoning', 35, '「資料はない」と「読んでいない／見つからなかった」が混ざっている', 'research/searches/kojo6.jsonl', '見つからなかった', '0v6.2 で「探して見つからなかった（検索の記録）」「取れなかった（403 など）」「読んでいない」を分けて書いた'],
  ['V9', '採る', 'reasoning', 36, '湾岸の東雲と同じ強さではない', DR + 'out6/memo6.md', 'seed 6', '決定⑱：(i) を全部の組で、(ii) カードの値だけで当てる規則を memo6.md'],
  ['V10', '採る', 'reasoning', 39, '逆の材料（⑬ の余白）は table5 の数の中にあった', DR + 'out6/table6.md', '余白2', 'V1 と同じ。論証の表（版0.6）に逆の材料の行を置いた'],
  ['V11', '採る', 'reasoning', 40, '負けの側の 0.6 も同じ', 'docs/DESIGN-STATIONMAP-KOJO.md', '0.6 と 0.8', '0v6.3 と結論で、0.6（負けの側）と 0.8（m8 の側）を対で書いた'],
  ['V12', '採る', 'reasoning', 41, '中学生には読めない', 'docs/DESIGN-STATIONMAP-KOJO.md', '問いの下書き', '決定⑰：問いの下書きから「段の比」「中の点」を外した'],
  ['V13', '採る', 'reasoning', 26, '書き手の数え方のままで「通る」組が少なくとも3つある', DR + 'out6/table6.md', 'C3_', 'C1（m8 の9点）・C3（3×3 の格子3つ）・C4（B 章の落ちた案の全部）を同じ回し方で回した'],
  ['Q1', '採る', 'reasoning', 150, '「世界（seed）ごとに」', 'docs/CODEX-TASK-stationmap-sim-2-ADD1.md', 'K×N', 'J6 と同じ'],
  ['Q2', '採る', 'reasoning', 151, 'F が仕組みの前か後か', 'docs/CODEX-TASK-stationmap-data-kojo.md', 'M の仕組み（m1〜m10）を掛けたあとの値', 'data-kojo 版4 D8・ADD1 0\'章7：F は仕組みのあと'],
  ['Q3', '採る', 'reasoning', 152, '⑬ は正本で判定できなくなる見込み', 'docs/CODEX-TASK-stationmap-sim-2-ADD1.md', 'K0 の最小', 'ADD1 0\'章9：⑬ は○×のほかに K0 の最小・組の最小・差を出し、3通りの数え方で出す（どれを使うかは司令塔）'],
  ['Q4', '採る', 'reasoning', 153, '当てはめにどれを掛けるかが書いていない', 'docs/CODEX-TASK-stationmap-sim-2-ADD1.md', 'H1w は M の当てはめに掛けず', '決定⑭を data-kojo 版4 2.7・ADD1 0\'章9 に'],
  ['Q5', '採る', 'reasoning', 154, 'W の出どころが2つ', 'docs/CODEX-TASK-stationmap-sim-2-ADD1.md', 'mesh.W', 'ADD1 を data-kojo と同じ mesh.W に寄せた'],
  ['Q6', '一部', 'reasoning', 155, '段差（V7）を残すかは設計の判断', DR + 'out6/table6.md', 'C2_m8c', '採った分：段差のある式とない式の両方を回して並べ、依頼書に「決まっていない。Codex は決めない」と書いた。採らない分：どちらにするかを版0.6 で決めること（規約：決定⑰ と CLAUDE.md の分担で、案の採否は司令塔とオーナーが決める）'],
  ['Q7', '採る', 'reasoning', 156, 'H2m の分母の小ささ', 'docs/CODEX-TASK-stationmap-data-kojo.md', '分母', 'data-kojo 版4 受け入れ11 に分母の注'],
];
const REASON4 = /学習効果|面白さ|正しさ|規約/;
const out = []; let bad = 0;
out.push('# 版0.6：検査役の筋から採ったもの（`out6/evid6-table.js` が作り、語句と印を確かめた表）', '');
out.push('| # | 採否 | 検査書:行 | 原文の語句 | 確かめ | 出力の語句（ファイル） | 確かめ | 何をしたか | 直した所（印〔v06:#〕のファイル:行） | 確かめ |', '|---|---|---|---|---|---|---|---|---|---|');
for (const [id, d, k, n, q, f, p, fix] of R) {
  const a = norm(lineOf(k, n)).includes(norm(q)); const b = fileHas(f, p); const w = where(id);
  const rs = d === '採る' || REASON4.test(fix);
  const ok = a && b && w.length > 0 && rs; if (!ok) bad++;
  out.push(`| ${id} | ${d} | ${k} ${n} | ${q} | ${a ? '○' : '✗'} | ${p}（${f}） | ${b ? '○' : '✗'} | ${fix}${rs ? '' : '（✗ 理由が4つの語にない）'} | ${w.join('・') || '—'} | ${w.length ? '○' : '✗'} |`);
}
const cnt = (x) => R.filter((r) => r[1] === x).length;
out.push('', `行 ${R.length}（判定 J ${R.filter((r) => /^J/.test(r[0])).length}・判定書の6つ ${R.filter((r) => /^8-/.test(r[0])).length}・論証 V ${R.filter((r) => /^V/.test(r[0])).length}・依頼書 Q ${R.filter((r) => /^Q/.test(r[0])).length}）。採る ${cnt('採る')}・一部 ${cnt('一部')}・採らない ${cnt('採らない')}。確かめに落ちた行 ${bad}`);
console.log(out.join('\n'));
process.exitCode = bad ? 1 : 0;
