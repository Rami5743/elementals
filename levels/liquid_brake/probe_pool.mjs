import { buildWorld, createState, stepGame, IN_RIGHT, IN_LEFT, IN_JUMP, TILE } from '../../kit.mjs';
// slope 3 -> L W W -> wall. modes: none (nobody brakes), Y (water in left pool cell), L (water in right cell, then pushes left)
const mode = process.argv[2] ?? 'none';
const g = Array.from({ length: 22 }, () => Array(40).fill('#'));
const open = (x, y) => { if (g[y][x] === '#') g[y][x] = '.'; };
const F0 = 8;
for (let x = 1; x < 13; x++) for (let y = 1; y < F0; y++) open(x, y);
let x = 10, r = F0;
for (let i = 0; i < 3; i++) { g[r][x] = '\\'; for (let k = 1; k <= 6; k++) open(x, r - k); x++; r++; }
const liq = ['L', 'W', 'W'];
for (let i = 0; i < 3; i++) { g[r][x] = liq[i]; for (let k = 1; k <= 6; k++) open(x, r - k); x++; }
const t = g.map((row) => row.join(''));
console.log(t.slice(3, 14).join('\n'));
const els = ['earth', 'water'];
const wx = mode === 'none' ? 2 : mode === 'Y' ? 14 : 15;
const spawns = { earth: [6, F0 - 1], water: [wx, mode === 'none' ? F0 - 1 : r - 1] };
const ents = [{ id: 'stone', type: 'boulder', x: 8, y: F0 - 1, rolls: true }];
els.forEach((e, i) => ents.push({ type: 'exit', element: e, x: 2 + 2 * i, y: F0 - 2 }));
const level = { id: 'p', name: 'p', format: 3, supports: [els], parTicks: 9999, tiles: t, spawns, entities: ents };
const w = buildWorld(level, els); let s = createState(w);
for (let i = 0; i < 600; i++) {
  const inp = [i < 80 ? IN_RIGHT : 0, 0];
  if (mode === 'L' && i > 300 && i < 400) inp[1] = IN_LEFT;
  s = stepGame(w, s, inp);
  const b = s.ents[0];
  if (i % 25 === 0) console.log(i, 'stone', (b.x / TILE).toFixed(2), (b.y / TILE).toFixed(2), els.map((e, k) => e[0] + ':' + (s.players[k].x / TILE).toFixed(2) + ',' + (s.players[k].y / TILE).toFixed(2) + (s.players[k].dead ? 'X' : '')).join(' '));
}
