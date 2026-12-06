import { buildWorld, createState, stepGame, IN_RIGHT, IN_LEFT, IN_JUMP, TILE } from '../../kit.mjs';
// slope (3) -> L W V -> rock. Water brakes in W -> stone parks over L (x13). A lift under L (path 13,12 -> 13,6) powered inverted by plate where Water's... use a lever? use plate under earth's start: earth stands on it until t=300 then walks left.
const g = Array.from({ length: 22 }, () => Array(40).fill('#'));
const open = (x, y) => { if (g[y][x] === '#') g[y][x] = '.'; };
const F0 = 8;
for (let x = 1; x < 39; x++) for (let y = 1; y < F0; y++) open(x, y);
let x = 10, r = F0;
for (let i = 0; i < 3; i++) { g[r][x] = '\\'; for (let k = 1; k <= 4; k++) open(x, r - k); x++; r++; }
const liq = ['L', 'W', 'V'];
for (let i = 0; i < 3; i++) { g[r][x] = liq[i]; for (let k = 1; k <= 3; k++) open(x, r - k); x++; }
for (; x < 39; x++) for (let k = 1; k <= 3; k++) open(x, r - k);
const t = g.map((row) => row.join(''));
const els = ['earth', 'water'];
const spawns = { earth: [2, F0 - 1], water: [14, r - 1] };
const ents = [{ id: 'stone', type: 'boulder', x: 8, y: F0 - 1, rolls: true },
  { id: 'lift', type: 'elevator', x: 13, y: r + 1, w: 1, path: [[13, r + 1], [13, 4]], speed: 1.5 },
  { id: 'pl', type: 'plate', x: 1, y: F0 - 1, targets: ['lift'] },
];
els.forEach((e, i) => ents.push({ type: 'exit', element: e, x: 34 + 2 * i, y: r - 2 }));
const level = { id: 'p', name: 'p', format: 3, supports: [els], parTicks: 9999, tiles: t, spawns, entities: ents };
let w; try { w = buildWorld(level, els); } catch (e) { console.log('BUILD ERR', e.message); process.exit(); }
let s = createState(w);
for (let i = 0; i < 700; i++) {
  // earth: walk right to push stone during 0..20? earth starts at 2 on the plate; first push stone: earth at 2, stone at 8: walk right 150 ticks, then walk back left onto plate at 300
  let e = 0;
  if (i < 150) e = IN_RIGHT; else if (i < 330) e = IN_LEFT;
  s = stepGame(w, s, [e, 0]);
  const b = s.ents[0]; const L = s.ents[1];
  if (i % 30 === 0) console.log(i, 'stone', (b.x / TILE).toFixed(2), (b.y / TILE).toFixed(2), 'lift', JSON.stringify(L).slice(0, 80), 'e', (s.players[0].x / TILE).toFixed(2));
}
