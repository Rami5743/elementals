import fs from 'node:fs';
import { buildWorld, createState, stepGame, IN_RIGHT, IN_LEFT, TILE } from '../../kit.mjs';
const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const world = buildWorld(level, ['fire', 'water', 'earth']);
let s = createState(world);
const idx = (id) => world.ents.findIndex((e) => e.id === id);
for (let t = 0; t < 3200; t++) {
  const pf = s.players[0];
  let f = 0, e = 0;
  if (t < 80) { e = IN_LEFT; f = IN_LEFT; }
  if (t > 1400 && t < 1600 && pf.x / TILE < 7.5) f = IN_RIGHT;
  if (t > 1650 && s.players[2].x / TILE < 4.2) e = IN_RIGHT;
  if (t > 1800 && s.ents[idx('flue')].on && pf.y / TILE > 15 && pf.x / TILE > 5.3) f = IN_LEFT;
  if (t > 1800 && pf.y / TILE < 12 && pf.x / TILE < 7) f = IN_RIGHT;
  s = stepGame(world, s, [f, 0, e]);
  if (t % 100 === 0) console.log(t, 'F', (pf.x / TILE).toFixed(2), (pf.y / TILE).toFixed(2), 'E', (s.players[2].x / TILE).toFixed(2), 'flue', s.ents[idx('flue')].on, 'gate', s.ents[idx('gate')].open);
}
