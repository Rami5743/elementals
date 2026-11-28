import { solve } from './ferry2.mjs';
const w = JSON.parse(process.argv[2]);
const start = { F: 'U', W: 'U', E: 'U', A: 'U', B: 'K', ...(process.argv[3] ? JSON.parse(process.argv[3]) : {}) };
const g = solve(w, start, { graph: true, noLift: !!process.env.NOLIFT });
const rev = new Map();
for (const [a, bs] of g) for (const b of bs) { if (!rev.has(b)) rev.set(b, []); rev.get(b).push(a); }
const goal = [...g.keys()].filter((k) => k.startsWith('X,X,X,X'));
const ok = new Set(goal); const q = [...goal];
while (q.length) { const k = q.pop(); for (const p of rev.get(k) ?? []) if (!ok.has(p)) { ok.add(p); q.push(p); } }
const dead = [...g.keys()].filter((k) => !ok.has(k) && !k.split('|')[0].includes('X'));
console.log('states', g.size, 'goal', goal.length, 'dead (nobody exited)', dead.length);
for (const d of dead.slice(0, 15)) console.log('  ', d);
