// Probe: place players directly and watch the rope.
import fs from 'node:fs';
import { buildWorld, createState, stepGame, TILE, IN_RIGHT, IN_LEFT } from '../../kit.mjs';
const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = ['fire', 'water', 'earth'];
const world = buildWorld(level, set);
const scen = process.argv[2] || 'fire-with-water';
let s = createState(world);
const P = (el) => s.players[set.indexOf(el)];
const W = { fire: 22, water: 22, earth: 26 }; const place = (el, tx, bottomRow) => { const p = P(el);  p.x = tx * TILE + 16 - W[el] / 2; p.y = bottomRow * TILE - 30; p.vy = 0; };
if (scen === 'fire-with-water') { place('water', 34, 11); place('fire', 15, 11); place('earth', 5, 11); }
if (scen === 'earth-with-fire') { place('fire', 34, 11); place('earth', 15, 11); place('water', 5, 11); }
if (scen === 'earth-with-water') { place('water', 34, 11); place('earth', 15, 11); place('fire', 5, 11); }
if (scen === 'fire-alone') { place('fire', 15, 11); place('water', 3, 11); place('earth', 5, 11); }
const rope = () => s.ents?.rope ?? null;
for (let t = 0; t < 300; t++) {
  s = stepGame(world, s, [0, 0, 0]);
  if (t % 30 === 0) {
    const r = s.entities ? s.entities.find?.((e) => e.id === 'rope') : null;
    console.log(t, set.map((e) => `${e[0]}:${(P(e).x / TILE).toFixed(1)},${((P(e).y + 30) / TILE).toFixed(2)}${P(e).dead ? 'DEAD' : ''}`).join(' '),
      JSON.stringify({ d: s.ents[0].d, y: s.ents[0].y, x: s.ents[0].x, torch: s.ents[1].on, gate: s.ents[2].open }));
  }
}
