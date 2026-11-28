import { solve } from './solve.mjs';
const P = process.argv[2] ? JSON.parse(process.argv[2]) : ['C0', 'C4', 'L4', 'L8'];
const fans = [['C0', 'L8'], ['C0', 'C8'], ['L0', 'L8'], null];
const rets = ['L8', 'L4', 'C4', 'C0'];
const best = [];
for (const fan of fans) for (const ret of rets) {
  const pockets = [...new Set([...P, ...(fan ?? []), ret])];
  const L = [...pockets, "pC", "pL"];
  for (const F of L) for (const W of L) for (const E of L) for (const A of L) for (const B of L) {
    const r = solve({ pockets, start: { F, W, E, A, B }, ret, fan });
    if (r) best.push([r.length, JSON.stringify({ pockets, start: { F, W, E, A, B }, ret, fan })]);
  }
}
best.sort((a, b) => b[0] - a[0]);
console.log(best.length, 'solvable');
for (const b of best.slice(0, 8)) console.log(b.join(' '));
