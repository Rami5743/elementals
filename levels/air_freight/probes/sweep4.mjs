import { solve } from './ferry2.mjs';
const srcs = [null, 'pU', 'lU', 'pD', 'lD', ['lD', 'mD'], ['lD', 'mD', 'nD']];
const opts = [];
for (const src of srcs) for (const inv of [false, true]) {
  if (!src && inv) continue;
  opts.push({ src, inv, req: Array.isArray(src) ? src.length : 1 });
}
const O = { noLift: true, permanent: true, chain: true };
const start = { F: 'U', W: 'U', E: 'U', A: 'U', B: 'K' };
const res = [];
function deadCount(w) {
  const g = solve(w, start, { ...O, graph: true });
  const rev = new Map();
  for (const [a, bs] of g) for (const b of bs) { if (!rev.has(b)) rev.set(b, []); rev.get(b).push(a); }
  const goal = [...g.keys()].filter((k) => k.startsWith('X,X,X,X'));
  const ok = new Set(goal); const q = [...goal];
  while (q.length) { const k = q.pop(); for (const p of rev.get(k) ?? []) if (!ok.has(p)) { ok.add(p); q.push(p); } }
  return [...g.keys()].filter((k) => !ok.has(k) && !k.split('|')[0].includes('X')).length;
}
for (const fan of opts) for (const gate of opts) for (const Yb of opts) {
  if (!Yb.src) continue;
  const Y = { ...Yb, latch: true };
  const w = { launch: { src: 'pU' }, fan, gate, exit: null, Y };
  const r = solve(w, start, O);
  if (!r || r.length < 16) continue;
  const d = deadCount(w);
  if (d === 0) res.push([r.length, JSON.stringify({ fan, gate, Y }).replace(/"inv":false,?|"req":1,?/g, ''), r]);
}
res.sort((a, b) => b[0] - a[0]);
console.log(res.length, 'dead-end-free with >=16 moves');
for (const x of res.slice(0, 12)) console.log(x[0], x[1]);
if (res[0]) console.log('---\n' + res[0][2].join('\n'));
