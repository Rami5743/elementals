// Probe (deleted before the final commit): a player walks into pit A at the start, escapes through
// the hole in its wall, and rides the return lift back up to the left bank ('ride'); or stands in
// the lift shaft under the lift and then walks out ('under').
import fs from 'node:fs';
import { buildWorld, createState, stepGame, IN_RIGHT, IN_LEFT, IN_JUMP, TILE } from '../../kit.mjs';
const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const who = Number(process.argv[2] ?? 0); // 0 fire, 1 water, 2 earth
const underTest = process.argv[3] === 'under';
const world = buildWorld(level, ['fire', 'water', 'earth']);
let s = createState(world);
let phase = 0, hold = 0;
for (let t = 0; t < 4000; t++) {
  const p = s.players[who];
  const w = who === 2 ? 26 : 22;
  const tx = (p.x + w / 2) / TILE, ty = (p.y + 30) / TILE;
  let bits = 0;
  if (phase === 0) { bits = IN_RIGHT; if (ty > 16.5) phase = 1; }
  else if (phase === 1) { bits = IN_LEFT; if (ty > 19.5) phase = 2; }
  else if (phase === 2) {
    if (underTest) { bits = tx > 1.5 ? IN_LEFT : 0; if (t > 1500) phase = 5; }
    else {
      bits = tx > 2.6 ? IN_LEFT : 0;
      if (hold === 0 && tx <= 2.6 && p.grounded && s.ents[1].y >= 606) hold = 14;
      if (hold > 0) { bits = IN_LEFT | IN_JUMP; hold--; }
      if (ty < 18.9 && p.grounded) phase = 3;
    }
  } else if (phase === 3) { bits = 0; if (ty < 7.5 && p.grounded) phase = 4; }
  else if (phase === 4) { bits = IN_RIGHT; if (tx > 2.3) { console.log('back on the left bank at tick', t); break; } }
  else if (phase === 5) { bits = IN_RIGHT; if (tx > 3) { console.log('walked out from under the lift at tick', t, 'y', ty.toFixed(2)); break; } }
  s = stepGame(world, s, [who === 0 ? bits : 0, who === 1 ? bits : 0, who === 2 ? bits : 0]);
  if (t % 100 === 0 || p.dead) console.log(t, 'phase', phase, tx.toFixed(2), ty.toFixed(2), p.dead ? 'DEAD' : '');
  if (p.dead) break;
}
