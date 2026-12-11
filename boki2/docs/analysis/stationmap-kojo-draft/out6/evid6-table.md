# 版0.6：検査役の筋から採ったもの（`out6/evid6-table.js` が作り、語句と印を確かめた表）

| # | 採否 | 検査書:行 | 原文の語句 | 確かめ | 出力の語句（ファイル） | 確かめ | 何をしたか | 直した所（印〔v06:#〕のファイル:行） | 確かめ |
|---|---|---|---|---|---|---|---|---|---|
| J1 | 採る | judge 24 | 「M にだけ効く」は誤り | ○ | 仕組みそのものの分（docs/analysis/stationmap-kojo-draft/out6/split6.md） | ○ | 版0.5 の4つの文（95・106・226・286行）を 0v6.9 で訂正。較正を KO2 の値に止めた形（F_）を全部の組で回し、仕組みの分と較正の分を split6.md で分けた | DESIGN-STATIONMAP-KOJO.md:29・DESIGN-STATIONMAP-KOJO.md:186・DESIGN-STATIONMAP-KOJO.md:226 | ○ |
| J2 | 採る | judge 25 | 論文の第4章に「昼食をとる場所」の調査の図がある | ○ | 図4−20（research/notes/web/kojo5/omu-jukou-konzai-thesis#ch4.md） | ○ | 第4章を読み直し、図4−20 の数を目で読んでノートに書いた。版0.5 の 24・92・407・519行を 0v6.9 で訂正 | DESIGN-STATIONMAP-KOJO.md:228 | ○ |
| J3 | 採る | judge 26 | 「大阪の21件で昼は家」は言い過ぎ | ○ | 昼食（research/notes/web/kojo5/omu-jukou-konzai-thesis#ch4.md） | ○ | 版0.5 の 24・91・101・356・385・407・519行を 0v6.9 で訂正（家か工場の中、外の例はない） | DESIGN-STATIONMAP-KOJO.md:229 | ○ |
| J4 | 採る | judge 27 | 選んだ行だけで言える | ○ | 暗記 (i)（docs/analysis/stationmap-kojo-draft/out6/table6.md） | ○ | 版0.5 の 27・301行を 0v6.9 で訂正。名の当たりは全部の組・全部の段の比で table6.md 7章に出した | DESIGN-STATIONMAP-KOJO.md:215・DESIGN-STATIONMAP-KOJO.md:230 | ○ |
| J5 | 採る | judge 28 | （4.5〜7.9 では満たす） | ○ | 4.5:0/0 6.5:0/0（docs/analysis/stationmap-kojo-v05-judge/recount.md） | ○ | 版0.5 の 26行を 0v6.9 で訂正 | DESIGN-STATIONMAP-KOJO.md:231 | ○ |
| J6 | 採る | judge 29 | ADD1 の H2m の「世界（seed）ごとに」は読みが割れる | ○ | K×N（docs/CODEX-TASK-stationmap-sim-2-ADD1.md） | ○ | ADD1 0'章7 を「世界＝K×N（試しは12のくじ k）」に。data-kojo 版4 の D8 も同じ | CODEX-TASK-stationmap-sim-2-ADD1.md:41 | ○ |
| J7 | 採る | judge 30 | 数の外れ（3か所） | ○ | 57万（docs/analysis/stationmap-kojo-draft/PLAN-after.md） | ○ | 版0.5 の 385・389・140行の数を 0v6.9 で訂正。PLAN の 62 は PLAN-after 12.B | DESIGN-STATIONMAP-KOJO.md:232 | ○ |
| J8 | 採る | judge 31 | seed 6 と 42 で× | ○ | A_m1_lo（docs/analysis/stationmap-kojo-v05-judge/recount.md） | ○ | 版0.5 の 232行を 0v6.9 で訂正 | DESIGN-STATIONMAP-KOJO.md:233 | ○ |
| J9 | 採る | judge 32 | 百分率を整数に丸めてから85未満を見る | ○ | H2m の丸め（判定 J9）（docs/analysis/stationmap-kojo-draft/out6/table6.md） | ○ | 依頼書 data-kojo 版4 D8・ADD1 0'章7 に「丸める前の値で比べる」。試しの台本は回し直さず、丸めた値がちょうど85の列を table6.md 8章で全部出した | DESIGN-STATIONMAP-KOJO.md:234・CODEX-TASK-stationmap-data-kojo.md:55 | ○ |
| J10 | 採る | judge 33 | kpass）は ⑪k をまだ max(2,⌈0.1n⌉) で数える | ○ | Math.max(2, Math.ceil(0.1 * kAll.length))（docs/analysis/stationmap-kojo-draft/out6/allk6.js） | ○ | 版0.6 の当てはめは SUMMARY5 の pass5（線3）だけで数え、SUMMARY3 の kpass は使わない（table6.js の頭書き）。直した地図も工場は25で同じ | DESIGN-STATIONMAP-KOJO.md:235 | ○ |
| J11 | 採る | judge 34 | 0〜73万 | ○ | 0〜73万（docs/analysis/stationmap-kojo-draft/PLAN-after.md） | ○ | PLAN-after 12.B に訂正（PLAN.md は触らない） | DESIGN-STATIONMAP-KOJO.md:236 | ○ |
| 8-1 | 採る | judge 267 | 較正の Pref が仕組みで動き | ○ | P_ref（docs/analysis/stationmap-kojo-draft/out6/split6.md） | ○ | J1 と同じ。やっていないこと（版0.6）に「分けたのは12の世界の試しの範囲」を書いた | DESIGN-STATIONMAP-KOJO.md:186・DESIGN-STATIONMAP-KOJO.md:226 | ○ |
| 8-2 | 採る | judge 268 | 論文の第4章（図4−20 昼食をとる場所）を読んでいない | ○ | 図4−20（research/notes/web/kojo5/omu-jukou-konzai-thesis#ch4.md） | ○ | J2 と同じ | DESIGN-STATIONMAP-KOJO.md:228 | ○ |
| 8-3 | 採る | judge 269 | 押し出しの数が、枠による分と Pref による分を分けていない | ○ | 押し出し（docs/analysis/stationmap-kojo-draft/out6/split6.md） | ○ | J1 の分け（split6.md） | DESIGN-STATIONMAP-KOJO.md:186・DESIGN-STATIONMAP-KOJO.md:227 | ○ |
| 8-4 | 採る | judge 270 | B_all の H1w 16列の理由 | ○ | B_all（docs/analysis/stationmap-kojo-draft/out6/split6.md） | ○ | 固定の形の F_B_all と並べ、湾岸の上位30%の差が較正の分か仕組みの分かを split6.md に出した | DESIGN-STATIONMAP-KOJO.md:186・DESIGN-STATIONMAP-KOJO.md:227 | ○ |
| 8-5 | 採る | judge 271 | H2m を丸めてから線と比べている | ○ | H2m の丸め（判定 J9）（docs/analysis/stationmap-kojo-draft/out6/table6.md） | ○ | J9 と同じ | DESIGN-STATIONMAP-KOJO.md:234 | ○ |
| 8-6 | 採る | judge 272 | (f) の名の文を、選んだ組だけから書いた | ○ | 暗記 (i)（docs/analysis/stationmap-kojo-draft/out6/table6.md） | ○ | J4 と同じ | DESIGN-STATIONMAP-KOJO.md:215・DESIGN-STATIONMAP-KOJO.md:230 | ○ |
| V1 | 採る | reasoning 25 | ⑬ の数え方の産物 | ○ | K0（仕組みなし）自身の ⑬（docs/analysis/stationmap-kojo-draft/out6/table6.md） | ○ | 決定⑮：⑬ を3通り（書き手のまま・余白2・⑬'）で全部の組に並べ、選ばない。K0 自身の最小を表の頭に | DESIGN-STATIONMAP-KOJO.md:25・DESIGN-STATIONMAP-KOJO.md:119・DESIGN-STATIONMAP-KOJO.md:129 | ○ |
| V2 | 採る | reasoning 27 | H1w を入れた5本と外した4本を並べ | ○ | M の案の当てはめには掛けない（docs/analysis/stationmap-kojo-draft/out6/table6.md） | ○ | 決定⑭：M の当てはめは4本。湾岸の数は table6.md 5章に別に | DESIGN-STATIONMAP-KOJO.md:129・DESIGN-STATIONMAP-KOJO.md:183 | ○ |
| V3 | 採る | reasoning 28 | 今は出すべきでなく | ○ | 問いの下書き（docs/DESIGN-STATIONMAP-KOJO.md） | ○ | 決定⑰：版0.6 の検査が済むまで問いは出さない。0v6.11 は下書きで、選択肢は同じ形・抜けていた4つを入れた | DESIGN-STATIONMAP-KOJO.md:259 | ○ |
| V4 | 採る | reasoning 32 | 物差しの選び方が向きを決めている | ○ | OSM 500m（docs/analysis/stationmap-kojo-draft/out6/data6/cmpM.txt） | ○ | 実数の物差し（宿泊飲食の事業所の実数・500m のラーメン店の0の数と平均）を cmpM.txt で並べ、0v6.2 で書き直した | DESIGN-STATIONMAP-KOJO.md:82 | ○ |
| V5 | 採る | reasoning 29 | データの直しで、問いの立て方がすり替わっている | ○ | 30%以上（docs/analysis/stationmap-kojo-draft/out6/data6/itabashi-sum.txt） | ○ | 決定⑯：データの問い「M に工場の値を当てるのは正しいか」として 0v6.3 に資料で答えた（向きは割れる） | DESIGN-STATIONMAP-KOJO.md:24・DESIGN-STATIONMAP-KOJO.md:97 | ○ |
| V6 | 採る | reasoning 33 | 論文の向きと範囲 | ○ | 御幣島（research/notes/web/kojo5/omu-jukou-konzai-thesis#ch4.md） | ○ | 図4−20 の5地区を写し、九条の21件の選び方（無作為でない）を 0v6.2 に書いた | DESIGN-STATIONMAP-KOJO.md:30・DESIGN-STATIONMAP-KOJO.md:196・DESIGN-STATIONMAP-KOJO.md:228 | ○ |
| V7 | 採る | reasoning 34 | ω≧0.5 で暦が工場から住宅地へ一気に切り替わる | ○ | C2_m8c（docs/analysis/stationmap-kojo-draft/out6/table6.md） | ○ | C2：段差なしの式 m8c を5点×20列。C1：k を 0.0625 刻み | DESIGN-STATIONMAP-KOJO.md:140 | ○ |
| V8 | 採る | reasoning 35 | 「資料はない」と「読んでいない／見つからなかった」が混ざっている | ○ | 見つからなかった（research/searches/kojo6.jsonl） | ○ | 0v6.2 で「探して見つからなかった（検索の記録）」「取れなかった（403 など）」「読んでいない」を分けて書いた | DESIGN-STATIONMAP-KOJO.md:64・DESIGN-STATIONMAP-KOJO.md:237 | ○ |
| V9 | 採る | reasoning 36 | 湾岸の東雲と同じ強さではない | ○ | seed 6（docs/analysis/stationmap-kojo-draft/out6/memo6.md） | ○ | 決定⑱：(i) を全部の組で、(ii) カードの値だけで当てる規則を memo6.md | DESIGN-STATIONMAP-KOJO.md:31・DESIGN-STATIONMAP-KOJO.md:214 | ○ |
| V10 | 採る | reasoning 39 | 逆の材料（⑬ の余白）は table5 の数の中にあった | ○ | 余白2（docs/analysis/stationmap-kojo-draft/out6/table6.md） | ○ | V1 と同じ。論証の表（版0.6）に逆の材料の行を置いた | DESIGN-STATIONMAP-KOJO.md:25・DESIGN-STATIONMAP-KOJO.md:238 | ○ |
| V11 | 採る | reasoning 40 | 負けの側の 0.6 も同じ | ○ | 0.6 と 0.8（docs/DESIGN-STATIONMAP-KOJO.md） | ○ | 0v6.3 と結論で、0.6（負けの側）と 0.8（m8 の側）を対で書いた | DESIGN-STATIONMAP-KOJO.md:97 | ○ |
| V12 | 採る | reasoning 41 | 中学生には読めない | ○ | 問いの下書き（docs/DESIGN-STATIONMAP-KOJO.md） | ○ | 決定⑰：問いの下書きから「段の比」「中の点」を外した | DESIGN-STATIONMAP-KOJO.md:259 | ○ |
| V13 | 採る | reasoning 26 | 書き手の数え方のままで「通る」組が少なくとも3つある | ○ | C3_（docs/analysis/stationmap-kojo-draft/out6/table6.md） | ○ | C1（m8 の9点）・C3（3×3 の格子3つ）・C4（B 章の落ちた案の全部）を同じ回し方で回した | DESIGN-STATIONMAP-KOJO.md:28・DESIGN-STATIONMAP-KOJO.md:149 | ○ |
| Q1 | 採る | reasoning 150 | 「世界（seed）ごとに」 | ○ | K×N（docs/CODEX-TASK-stationmap-sim-2-ADD1.md） | ○ | J6 と同じ | CODEX-TASK-stationmap-sim-2-ADD1.md:41 | ○ |
| Q2 | 採る | reasoning 151 | F が仕組みの前か後か | ○ | M の仕組み（m1〜m10）を掛けたあとの値（docs/CODEX-TASK-stationmap-data-kojo.md） | ○ | data-kojo 版4 D8・ADD1 0'章7：F は仕組みのあと | CODEX-TASK-stationmap-data-kojo.md:55・CODEX-TASK-stationmap-sim-2-ADD1.md:41 | ○ |
| Q3 | 採る | reasoning 152 | ⑬ は正本で判定できなくなる見込み | ○ | K0 の最小（docs/CODEX-TASK-stationmap-sim-2-ADD1.md） | ○ | ADD1 0'章9：⑬ は○×のほかに K0 の最小・組の最小・差を出し、3通りの数え方で出す（どれを使うかは司令塔） | CODEX-TASK-stationmap-sim-2-ADD1.md:44 | ○ |
| Q4 | 採る | reasoning 153 | 当てはめにどれを掛けるかが書いていない | ○ | H1w は M の当てはめに掛けず（docs/CODEX-TASK-stationmap-sim-2-ADD1.md） | ○ | 決定⑭を data-kojo 版4 2.7・ADD1 0'章9 に | CODEX-TASK-stationmap-sim-2-ADD1.md:43 | ○ |
| Q5 | 採る | reasoning 154 | W の出どころが2つ | ○ | mesh.W（docs/CODEX-TASK-stationmap-sim-2-ADD1.md） | ○ | ADD1 を data-kojo と同じ mesh.W に寄せた | CODEX-TASK-stationmap-sim-2-ADD1.md:41 | ○ |
| Q6 | 一部 | reasoning 155 | 段差（V7）を残すかは設計の判断 | ○ | C2_m8c（docs/analysis/stationmap-kojo-draft/out6/table6.md） | ○ | 採った分：段差のある式とない式の両方を回して並べ、依頼書に「決まっていない。Codex は決めない」と書いた。採らない分：どちらにするかを版0.6 で決めること（規約：決定⑰ と CLAUDE.md の分担で、案の採否は司令塔とオーナーが決める） | CODEX-TASK-stationmap-sim-2-ADD1.md:46 | ○ |
| Q7 | 採る | reasoning 156 | H2m の分母の小ささ | ○ | 分母（docs/CODEX-TASK-stationmap-data-kojo.md） | ○ | data-kojo 版4 受け入れ11 に分母の注 | CODEX-TASK-stationmap-data-kojo.md:55 | ○ |

行 37（判定 J 11・判定書の6つ 6・論証 V 13・依頼書 Q 7）。採る 36・一部 1・採らない 0。確かめに落ちた行 0
