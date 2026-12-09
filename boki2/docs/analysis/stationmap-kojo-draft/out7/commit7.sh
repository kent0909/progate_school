#!/bin/sh
# 区切りごとに out7 の出来た出力（SUMMARY7 のある .txt）だけを足してコミットし push する（版0.7 の設計の担当。自分のパスだけ）
cd "$(dirname "$0")"
n=0; for f in *_so*.txt; do grep -q "^SUMMARY7" "$f" && { git add "$f"; n=$((n+1)); }; done
git diff --cached --quiet && { echo "新しい出力なし（出来た出力 $n）"; exit 0; }
git commit -q -m "版0.7 の試しの出力（out7、出来た出力 $n／$(cat jobs7.count | tr -d '\n')）

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01EpV9Tx2SvU4ZhWYSf2wxvU"
git push -q -u origin claude/beautiful-tesla-pfr5q5 2>&1 | tail -2
echo "コミット $(git log -1 --format=%h)・出来た出力 $n"
