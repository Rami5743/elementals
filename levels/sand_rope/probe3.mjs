import fs from 'node:fs';
import { buildWorld, createState, stepGame, TILE } from '../../kit.mjs';
const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const rep = JSON.parse(fs.readFileSync(new URL('./replays/fire-water-earth.json', import.meta.url), 'utf8'));
const world = buildWorld(level, ['fire', 'water', 'earth']);
let s = createState(world);
const ex = world.ents[world.exitOf.water];
s.players[1].x = ex.x + 4; s.players[1].y = ex.y + ex.h - 40;
const idx = (id) => world.ents.findIndex((e) => e.id === id);
console.log(typeof rep.inputs[0], String(rep.inputs[0]).slice(0, 80));
const dec = (a) => { const o = []; for (const [n, v] of a) for (let i = 0; i < n; i++) o.push(v); return o; };
const D = rep.inputs.map(dec);
const inp = (k, t) => D[k][t] ?? 0;
for (let t = 0; t < rep.ticks + 600 && s.phase !== 'won'; t++) {
  s = stepGame(world, s, [inp(0, t), 0, inp(2, t)]);
  if (t % 100 === 0) console.log(t, s.phase, 'F', (s.players[0].x / TILE).toFixed(1), (s.players[0].y / TILE).toFixed(1), 'W', (s.players[1].x / TILE).toFixed(1), (s.players[1].y / TILE).toFixed(1), 'E', (s.players[2].x / TILE).toFixed(1), (s.players[2].y / TILE).toFixed(1), 'bar', s.ents[idx('bar')].open, 'lock', s.ents[idx('lock')].open);
}
console.log('end', s.phase, s.tick);
