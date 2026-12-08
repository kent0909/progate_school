#!/bin/sh
# 判定役 v05：web:kojo5 の6本の PDF（research/raw/web/kojo5）から文字を抜き、scratch の txt に置く（pdfminer。ノートと同じ抜き方）。
# 使い方：sh pdftext.sh <出力のディレクトリ>   出力は判定のリポジトリには入れない（原文の写しのため）
R="$(cd "$(dirname "$0")/../../../research/raw/web/kojo5" && pwd)"; O="${1:-/tmp/kojo5txt}"; mkdir -p "$O"
for f in "$R"/*.pdf; do b=$(basename "$f" .pdf); python3 -I -c "import sys; from pdfminer.high_level import extract_text; sys.stdout.write(extract_text(sys.argv[1]))" "$f" > "$O/$b.txt"; echo "$b $(wc -c < "$O/$b.txt")"; done
