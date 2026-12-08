// Pinned under the cage: Water stands in the cage's rest hole while it is up, Earth steps off the
// bridge so it comes down on her head; then Earth steps back on and she hops out.
import fs from 'node:fs';
import { buildWorld, createState, stepGame, TILE as T, IN_LEFT, IN_JUMP } from '../../kit.mjs';
const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const els = ['fire', 'water', 'earth'];
const world = buildWorld(level, els);
let s = createState(world);
const P = (el) => s.players[els.indexOf(el)];
const place = (el, tx, row) => { const p = P(el); p.x = tx * T + 16 - (el === 'earth' ? 13 : 11); p.y = row * T - 30; p.vy = 0; };
place('fire', 34, 11); place('earth', 15, 11); place('water', 25, 11);
const step = (n, inp) => { for (let i = 0; i < n; i++) s = stepGame(world, s, inp); };
const show = (m) => console.log(m, 'd', s.ents[0].d, els.map((e) => e[0] + (P(e).x / T).toFixed(1) + ',' + ((P(e).y + 30) / T).toFixed(2) + (P(e).dead ? 'DEAD' : '')).join(' '));
step(200, [0, 0, 0]); show('cage up');
place('water', 34, 12); step(5, [0, 0, 0]); show('water in hole');
place('earth', 19, 17); step(200, [0, 0, 0]); show('earth off bridge');
place('earth', 15, 11); step(200, [0, 0, 0]); show('earth back on bridge');
step(40, [0, IN_LEFT | IN_JUMP, 0]); step(40, [0, IN_LEFT, 0]); show('water hops out');
