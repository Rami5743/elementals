import fs from 'node:fs';
import { buildWorld, createState, stepGame, IN_RIGHT, IN_LEFT, IN_JUMP, TILE } from '../../kit.mjs';
const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = ['fire', 'water', 'earth'];
const world = buildWorld(level, set);
let s = createState(world);
const ids = world.ents.map((e) => e.id);
const idx = (id) => ids.indexOf(id);
console.log(Object.keys(s), ids.slice(0, 6));
const stepOffAt = Number(process.argv[2] || 1100);
let last = '';
for (let t = 0; t < 2000; t++) {
  let e = 0;
  if (t < stepOffAt) e = IN_LEFT; else if (t < stepOffAt + 400) e = IN_RIGHT;
  s = stepGame(world, s, [0, 0, e]);
  const pe = s.players[2];
  const gate = s.ents[idx('gate')], lock = s.ents[idx('lock')], mark = s.ents[idx('mark')], box = s.ents[idx('sand')];
  const line = `mark ${mark.on} gate ${gate.open} lock ${lock.open}`;
  if (line !== last || t % 100 === 0) { console.log(t, line, 'E', (pe.x / TILE).toFixed(2), (pe.y / TILE).toFixed(2), 'box', (box.y / TILE).toFixed(2)); last = line; }
}
