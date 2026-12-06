import { buildWorld, createState, stepGame, IN_RIGHT, IN_LEFT, IN_JUMP, TILE } from '../../kit.mjs';
// slope (3 tiles) -> stripes L W V -> rock floor. brake element & stripe index from argv
const who = process.argv[2] ?? 'water'; const stripe = Number(process.argv[3] ?? 1); const pushAfter = process.argv[4];
const g = Array.from({ length: 22 }, () => Array(40).fill('#'));
const open = (x, y) => { if (g[y][x] === '#') g[y][x] = '.'; };
const F0 = 8;
for (let x = 1; x < 39; x++) for (let y = 1; y < F0; y++) open(x, y);
let x = 10, r = F0;
for (let i = 0; i < 3; i++) { g[r][x] = '\\'; for (let k = 1; k <= 4; k++) open(x, r - k); x++; r++; }
const s0 = x; const liq = ['L', 'W', 'V'];
for (let i = 0; i < 3; i++) { g[r][x] = liq[i]; for (let k = 1; k <= 3; k++) open(x, r - k); x++; }
for (; x < 39; x++) for (let k = 1; k <= 3; k++) open(x, r - k);
const t = g.map((row) => row.join(''));
console.log(t.slice(4, 13).join('\n'), 'stripes start', s0, 'floor row', r);
const els = ['earth', who];
const spawns = { earth: [6, F0 - 1], [who]: [s0 + stripe, r - 1] };
const ents = [{ id: 'stone', type: 'boulder', x: 8, y: F0 - 1, rolls: true }];
els.forEach((e, i) => ents.push({ type: 'exit', element: e, x: 34 + 2 * i, y: r - 2 }));
const level = { id: 'p', name: 'p', format: 3, supports: [els], parTicks: 9999, tiles: t, spawns, entities: ents };
const w = buildWorld(level, els); let s = createState(w);
for (let i = 0; i < 500; i++) {
  const inp = [i < 80 ? IN_RIGHT : 0, 0];
  if (i > 250 && i < 330) inp[1] = pushAfter === "jump" ? (IN_RIGHT | (i < 265 ? IN_JUMP : 0)) : pushAfter === "left" ? IN_LEFT : 0; if (i > 340) inp[0] = IN_RIGHT;
  s = stepGame(w, s, inp);
  const b = s.ents[0];
  if (i % 25 === 0) console.log(i, 'stone', (b.x / TILE).toFixed(2), (b.y / TILE).toFixed(2), els.map((e, k) => e[0] + ':' + (s.players[k].x / TILE).toFixed(2) + ',' + (s.players[k].y / TILE).toFixed(2) + (s.players[k].dead ? 'X' : '')).join(' '));
}
