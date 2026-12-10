#!/usr/bin/env node
// 工程表の進み具合を道具で判定し、次の手を出す。
// Usage: node boki2/tools/roadmap.js [boki2/docs/roadmap/stationmap.json] [--write]
//   check のある工程は check を回して判定（終了コード0＝済）。
//   manual の工程は state.json（同じ名の -state.json）に { "P6": {"commit": "<sha>", "note": "..."} } がある時だけ済。
//   commit は git で実在を確かめる（自己申告を信じない）。
//   --write で同じ名の -status.md に結果を書く。
'use strict';
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const root = path.resolve(__dirname, '..', '..');
const args = process.argv.slice(2);
const file = path.resolve(root, args.find(a => !a.startsWith('--')) || 'boki2/docs/roadmap/stationmap.json');
const plan = JSON.parse(fs.readFileSync(file, 'utf8'));
const stateFile = file.replace(/\.json$/, '-state.json');
const state = fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile, 'utf8')) : {};

function run(cmd) {
  try {
    const out = execSync(cmd, { cwd: root, shell: '/bin/sh', stdio: ['ignore', 'pipe', 'pipe'], timeout: 600000 });
    return { ok: true, out: out.toString().trim() };
  } catch (e) {
    return { ok: false, out: ((e.stdout || '') + '').trim() };
  }
}
function commitExists(sha) {
  return !!sha && run(`git cat-file -e ${sha}^{commit}`).ok;
}

const res = {};
for (const s of plan.steps) {
  let done = false, how = '', detail = '';
  if (s.check) {
    const r = run(s.check);
    done = r.ok; how = 'check'; detail = r.out.split('\n').slice(-1)[0] || '';
  }
  if (s.manual) {
    const st = state[s.id];
    const ev = st && commitExists(st.commit);
    if (s.check) done = done && ev; else done = ev;
    how = s.check ? 'check+state' : 'state';
    if (st && !ev) detail = `state の commit ${st.commit} が見つからない`;
    else if (st) detail = `${st.commit.slice(0, 7)} ${st.note || ''}`;
  }
  res[s.id] = { done, how, detail };
}
const isReady = s => !res[s.id].done && s.deps.every(d => res[d] && res[d].done);
// 依存の先が済んでいないのに済になっている工程（順番の飛ばし）を拾う
const skipped = plan.steps.filter(s => res[s.id].done && s.deps.some(d => !res[d].done)).map(s => s.id);

const lines = [];
lines.push(`# 工程表の状態：${plan.name}`, '');
lines.push(`ゴール：${plan.goal}`, '');
lines.push(`判定した時刻：${new Date().toISOString()}（\`node boki2/tools/roadmap.js\` の出力。手で書き換えない）`, '');
lines.push('| # | 段 | 工程 | 担当 | 確かめる人 | 受け入れの基準 | 状態 | 判定の材料 |');
lines.push('|---|---|---|---|---|---|---|---|');
for (const s of plan.steps) {
  const r = res[s.id];
  const mark = r.done ? '済' : isReady(s) ? (s.owner_gate ? '**オーナー待ち**' : '**いま**') : '待ち';
  lines.push(`| ${s.id} | ${s.phase} | ${s.title} | ${s.owner} | ${s.verifier} | ${s.accept} | ${mark} | ${r.how}${r.detail ? '：' + r.detail.replace(/\|/g, '／') : ''} |`);
}
const ready = plan.steps.filter(isReady);
lines.push('', '## 次の手');
if (!ready.length) lines.push('- なし（全部済、または前の工程待ち）');
for (const s of ready) lines.push(`- ${s.id} ${s.title}（${s.owner}）${s.owner_gate ? '…オーナーの答え・操作が要る。自動では進めない' : ''}`);
if (skipped.length) lines.push('', `## 注意：前の工程が済まないまま済になっている工程：${skipped.join('・')}`);
const out = lines.join('\n') + '\n';
process.stdout.write(out);
if (args.includes('--write')) fs.writeFileSync(file.replace(/\.json$/, '-status.md'), out);
console.log(`\nNEXT=${ready.map(s => s.id).join(',') || 'none'}`);
