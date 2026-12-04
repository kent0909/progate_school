// e-Gov の法令 JSON（research/raw/law/primary/*.html）から、条ごとの本文を平たくして出す。使い方：node lawtext.js ファイル名 条の番号…
const fs = require('fs'); const f = process.argv[2]; const want = new Set(process.argv.slice(3));
const j = JSON.parse(fs.readFileSync(__dirname + '/../../../research/raw/law/primary/' + f, 'utf8'));
const txt = n => typeof n === 'string' ? n : (n.children || []).map(txt).join('');
const walk = (n, cb) => { if (n && typeof n === 'object') { cb(n); (n.children || []).forEach(c => walk(c, cb)); } };
walk(j.law_full_text, n => { if (n.tag === 'Article' && want.has(n.attr.Num)) {
  console.log('=== 第' + n.attr.Num + '条');
  walk(n, m => { if (m.tag === 'Paragraph') console.log(' 項' + m.attr.Num + '：' + txt((m.children || []).find(c => c.tag === 'ParagraphSentence') || '')); if (m.tag === 'Item') console.log('   号' + m.attr.Num + '：' + txt(m)); }); } });
