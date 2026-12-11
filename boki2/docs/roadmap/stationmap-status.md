# 工程表の状態：出店の地図（工場の町）

ゴール：東京23区の駅エリアの地図から出店立地を選ぶ仕様を、オーナーの決定どおりに決めきり（設計書 DESIGN-STATIONMAP 版0.8）、データ・画面・測る道具を Codex が実装し、正本の測定で検査を通して boki2-quest に取り込む

判定した時刻：2026-12-11T00:01:43.534Z（`node boki2/tools/roadmap.js` の出力。手で書き換えない）

| # | 段 | 工程 | 担当 | 確かめる人 | 受け入れの基準 | 状態 | 判定の材料 |
|---|---|---|---|---|---|---|---|
| P1 | 版0.7 | out7 の試し 4,060本を全部回す | Opus 5.5（L7 担当 a27db5e571d1d01ee） | スクリプト | SUMMARY7 のある出力が jobs7.txt の行数と同じ・中身のある .err 0 | 済 | check：出力 4060/4060・.err 0 |
| P2 | 版0.7 | 版0.7 の成果（表・指摘への答え evid7・設計書 0v7 章・依頼書2本の直し） | Opus 5.5（L7 担当） | スクリプト → Fable | 設計書に「## 0v7」の章・evid7-table.js が落ち0・report-check ✓・research-check エラー0 | 済 | check |
| P3 | 版0.7 | 司令塔の確かめ（table7 の再現・本数・PLAN 13章の先後・evid7・回し直し3本） | Fable 5.2（司令塔） | — | out7/fable-check7.md に7項目の結果と回し直した3本の名 | 済 | check |
| P4 | 版0.7 | 版0.7 の事実の判定と論証の検査（別の Opus 2人） | Opus 5.5 ×2（書き手と別・互いに別） | Fable（台本の抜き取り回し直し） | audit/STATIONMAP-KOJO-v07-judge.md と -v07-reasoning.md。根拠の行・台本つき | 済 | check |
| P5 | 版0.7 | 検査の指摘の直し（版0.7.1）と直りの確かめ | Opus 5.5（書き手・検査役と別） | Fable | 設計書に「## 0v71」の章・指摘の全部に1行ずつ・report-check ✓・試し out71 の420本が全部出て .tmp 0・司令塔の確かめ fable-check71.md | 済 | check |
| P5b | 版0.7 | 版0.7.1 の判定と論証の検査（別の Opus 2人）と、その指摘の直し（版0.7.2） | Opus 5.5（検査2人・直し役） | Fable | audit の v071-judge・v071-reasoning・設計書に「## 0v72」・report-check ✓・司令塔の確かめ fable-check72.md | 済 | check |
| P6 | 決める | 司令塔が決める（D10・D11・⑬の数え方・「勝てる」の読み・mJ の採否・「出せない」の規則） | Fable 5.2 | 論証の検査役（Opus） | HANDOFF に決定の番号と理由（理由は学習効果・面白さ・正しさ・規約のどれか） | 済 | state：cc3f213 決定㉘〜㊵ 版2（論証の検査 b0af68c8 に応えた）。decisions-P6.md |
| P7 | 決める | オーナーへ報告と問い（東雲の形・人通りの差・(d)・「勝てる」の読み 等） | Fable 5.2 → オーナー | 論証の検査役が問いの文を先に検査 | OWNER-WORDS.md に答えの原文 | **オーナー待ち** | state |
| P8 | 版0.8 | 決定を設計書本体へ（DESIGN-STATIONMAP 版0.8）と依頼書の直し（data-kojo 版5・sim-2・ADD1） | Opus 5.5 | 別の Opus 2人 → Fable | DESIGN-STATIONMAP.md の頭が版0.8・report-check ✓・依頼書の受け入れ基準が数で書いてある | 待ち | check |
| P9 | 実装 | Codex へ依頼を渡す（作業 G：データと画面／作業 B：道具と正本の測定） | オーナー（Codex に文面を渡す） | Fable | origin に Codex のブランチ（G・B）ができている | 待ち | check |
| P10 | 実装 | Codex の PR の確かめ（回し直し）と判定・論証の検査 | Fable（回し直し）→ Opus 5.5 ×2 | Fable | 依頼書の基準を全部・回し直しで出力一致・検査2本 | 待ち | state |
| P11 | 取り込み | boki2-quest への取り込み（PR #16 と Codex の PR） | オーナーの確認 → Fable | オーナー | PR が boki2-quest に取り込まれている | 待ち | state |

## 次の手
- P7 オーナーへ報告と問い（東雲の形・人通りの差・(d)・「勝てる」の読み 等）（Fable 5.2 → オーナー）…オーナーの答え・操作が要る。自動では進めない
