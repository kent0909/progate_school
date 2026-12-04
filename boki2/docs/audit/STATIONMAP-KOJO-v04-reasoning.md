<!-- quality:v2 -->
# 論証の検査：DESIGN-STATIONMAP-KOJO 版0.4・CODEX-TASK-stationmap-data-kojo 版2（QUALITY 5.2）

書いた担当：論証の検査（2026-12-04）。設計の案を書いた担当とも、同時に動いている事実の判定役とも別（判定役のファイルは開いていない）。
見たのは「集めた事実から、その結論が言えるか」。数が出力と合うかは判定役の仕事なので、数の突き合わせは自分の筋に要る所だけにした。
検査したもの（コミット 896fb8b）：
- 文書1：`docs/DESIGN-STATIONMAP-KOJO.md` の版0.4 の部分（1〜377行。行番号はこのコミットのもの）
- 文書2：`docs/CODEX-TASK-stationmap-data-kojo.md` 版2（1〜262行）
- 元の出力：`docs/analysis/stationmap-kojo-draft/`（PLAN.md 10章、PLAN-after.md、out4/ の table4.md・wline4.md・extra4.md・rules4.md・nearest4.md・r1line4.md・各出力の SUMMARY 行）
- 前の論証の検査書：`docs/audit/STATIONMAP-KOJO-v03-reasoning.md`（指摘が筋として直ったか）

自分の台本と出力（全部 `docs/analysis/stationmap-kojo-v04-reasoning/`。draft の台本と out4/ は書き換えていない・書き込んでいない）：
- `allk4r.js`：draft の `out4/allk4.js` の写し。変えたのは require の場所2行と、環境変数 `WVAR`（湾岸の働き手の項を世界ごとに揺らす。省けば元と同じ数）の3か所だけ。
- **再現**：`out/Z_KO2_s79_so6.txt`（KO2・7.9・seed 6）の SUMMARY・SUMMARY3・SUMMARY4 の3行が、draft の `out4/P_KO2_s79_so6.txt` と同じ（`out/repro.txt`）。
- `run.sh`＋`out/jobs.txt`（29本）：筋 a の n の刻み 16本（A_）・筋 i の seed 18〜54 のくじの保存 8本（I_）・筋 b の働き手の揺れ 4本（B_）・再現 1本（Z_）。くじごとの JSON はコンテナの scratchpad に置き、コミットしない（10MB 超）。
- 数える台本：`sumA.js`→`sumA.md`（筋 a）、`memo.js`→`memo-s214.md`・`memo-s79.md`（体験の検査 (i)）、`bvar.js`→`bvar.md`（筋 b）、`h3w.js`→`h3w.md`（筋 d・e）、`fcheck.js`→`fcheck.md`（筋 f）。
- 全部 K12、月の中は期待値の試しの台本で、**正本の道具の数ではない**（draft と同じ条件）。

（この下の章は、回し終えてから書く）
