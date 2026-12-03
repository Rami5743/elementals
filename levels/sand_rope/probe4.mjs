import fs from 'node:fs';
import { buildWorld, createState, stepGame, IN_RIGHT, IN_LEFT, IN_JUMP, TILE } from '../../kit.mjs';
const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const world = buildWorld(level, ['fire', 'water', 'earth']);
let s = createState(world);
const idx = (id) => world.ents.findIndex((e) => e.id === id);
const wx = Number(process.argv[2] || 5.2);
s.players[1].x = wx * TILE - 11; s.players[1].y = 12 * TILE - 30;
s.players[0].x = wx * TILE - 11; s.players[0].y = 12 * TILE - 61;
for (let t = 0; t < 900; t++) {
  const pf = s.players[0], pw = s.players[1];
  let f = 0, w = 0;
  const wc = (pw.x + 11) / TILE, fc = (pf.x + 11) / TILE;
  s = stepGame(world, s, [f, w, 0]);
  if (t % 60 === 0) console.log(t, 'F', fc.toFixed(2), (pf.y / TILE).toFixed(2), 'W', wc.toFixed(2), (pw.y / TILE).toFixed(2), 'rope', JSON.stringify(s.ents[idx('rope')]).slice(0, 120));
}
