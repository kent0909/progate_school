// 省令の本則（MainProvision）の条の番号と見出し・削除の条・12条7号・25条の本文を出す
const fs = require('fs'); const j = JSON.parse(fs.readFileSync(__dirname + '/../../../research/raw/law/primary/r10-ryutsu-shikokisoku-egov.html', 'utf8'));
const txt = n => typeof n === 'string' ? n : (n.children || []).map(txt).join('');
const walk = (n, cb) => { if (n && typeof n === 'object') { cb(n); (n.children || []).forEach(c => walk(c, cb)); } };
let main; walk(j.law_full_text, n => { if (n.tag === 'MainProvision') main = n; });
const arts = []; walk(main, n => { if (n.tag === 'Article') arts.push(n); });
console.log('本則の条', arts.length, '最後', arts[arts.length - 1].attr.Num);
for (const a of arts) { const cap = (a.children || []).find(c => c.tag === 'ArticleCaption'); const t = txt(a).slice(0, 60); console.log(a.attr.Num, cap ? txt(cap) : '', '|', t.replace(/\s+/g, '')); }
for (const a of arts) if (a.attr.Num === '12') walk(a, m => { if (m.tag === 'Item' && m.attr.Num === '7') console.log('12条7号：', txt(m)); });
for (const a of arts) if (a.attr.Num === '25') console.log('25条：', txt(a).slice(0, 300));
let sup = 0; walk(j.law_full_text, n => { if (n.tag === 'SupplProvision') sup++; }); console.log('附則の数', sup);
