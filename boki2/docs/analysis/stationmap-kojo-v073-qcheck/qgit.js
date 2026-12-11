// qgit.js — docs の下のファイルを読む。環境変数 QREV（git のコミット）があれば、そのコミットの中身を読む。
// 1回目の検査（コミット 1804aa4a の設計書・決定）を、あとで設計書が書き直されても同じ出力で回し直すため。
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const D = path.join(__dirname, '..', '..');
const cache = {};
module.exports = function readDoc(rel) {
  if (cache[rel] != null) return cache[rel];
  const rev = process.env.QREV;
  cache[rel] = rev
    ? execFileSync('git', ['-C', D, 'show', `${rev}:boki2/docs/${rel}`], { encoding: 'utf8', maxBuffer: 1 << 28 })
    : fs.readFileSync(path.join(D, rel), 'utf8');
  return cache[rel];
};
