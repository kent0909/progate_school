// 判定役の無作為の選び（mulberry32）。使い方：require('./rng.js')(seed) → 0〜1 の数を返す関数
module.exports = function (a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
