import { buildWorld, createState, stepGame, IN_RIGHT, IN_LEFT, IN_JUMP, TILE } from '../../kit.mjs';
// slope (3) -> W L V -> wall. Water brakes in W, Air in V. Water hops at 250 (hold ticks argv).
const hold = Number(process.argv[2] ?? 10); const head = Number(process.argv[3] ?? 3);
const g = Array.from({ length: 22 }, () => Array(40).fill('#'));
const open = (x, y) => { if (g[y][x] === '#') g[y][x] = '.'; };
const F0 = 8;
for (let x = 1; x < 13; x++) for (let y = 1; y < F0; y++) open(x, y);
let x = 10, r = F0;
for (let i = 0; i < 3; i++) { g[r][x] = '\\'; for (let k = 1; k <= 4; k++) open(x, r - k); x++; r++; }
const liq = ['W', 'L', 'V'];
for (let i = 0; i < 3; i++) { g[r][x] = liq[i]; for (let k = 1; k <= head; k++) open(x, r - k); x++; }
const t = g.map((row) => row.join(''));
console.log(t.slice(3, 13).join('\n'));
const els = ['earth', 'water', 'air'];
const spawns = { earth: [6, F0 - 1], water: [13, r - 1], air: [15, r - 1] };
const ents = [{ id: 'stone', type: 'boulder', x: 8, y: F0 - 1, rolls: true }];
ents.push({ type: 'exit', element: 'earth', x: 2, y: F0 - 2 }, { type: 'exit', element: 'water', x: 3, y: F0 - 2 }, { type: 'exit', element: 'air', x: 4, y: F0 - 2 });
const level = { id: 'p', name: 'p', format: 3, supports: [els], parTicks: 9999, tiles: t, spawns, entities: ents };
const w = buildWorld(level, els); let s = createState(w);
for (let i = 0; i < 500; i++) {
  const inp = [i < 80 ? IN_RIGHT : 0, (i >= 250 && i < 250 + hold) ? IN_JUMP : 0, 0];
  s = stepGame(w, s, inp);
  const b = s.ents[0];
  if (i % 10 === 0 && i >= 230 && i < 360 || i % 50 === 0) console.log(i, 'stone', (b.x / TILE).toFixed(2), (b.y / TILE).toFixed(2), els.map((e, k) => e[0] + ':' + (s.players[k].x / TILE).toFixed(2) + ',' + (s.players[k].y / TILE).toFixed(2) + (s.players[k].dead ? 'X' : '')).join(' '));
}
