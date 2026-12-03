// probe: the stack's flight arcs (not part of the level; deleted before the final commit)
import fs from 'node:fs';
import { buildWorld, createState, stepGame, IN_LEFT, IN_RIGHT, IN_JUMP, TILE } from '../../kit.mjs';
const base = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const mode = process.argv[2] || 'perch';
const lv = structuredClone(base);
const runStart = Number(process.argv[3] ?? 0); // ticks of run before jump
const holdJ = Number(process.argv[4] ?? 20);
const galeOn = process.argv[5] === 'on';
if (galeOn) lv.entities = lv.entities.filter((e) => e.id !== 'turbine');
if (galeOn) { const f = lv.entities.find((e) => e.id === 'gale'); }
if (mode === 'perch') lv.spawns = { fire: [Number(process.argv[6] ?? 28), 5], air: [Number(process.argv[6] ?? 28), 7] };
else lv.spawns = { fire: [Number(process.argv[6] ?? 10), 13], air: [Number(process.argv[6] ?? 10), 15] };
const dir = mode === 'perch' ? IN_LEFT : IN_RIGHT;
const world = buildWorld(lv, ['fire', 'air']);
let s = createState(world);
for (let t = 0; t < 40; t++) s = stepGame(world, s, [0, 0]);
let jt = -1;
for (let t = 0; t < 400; t++) {
  const a = s.players[1];
  let bits = dir;
  if (t >= runStart && jt < 0) jt = t;
  if (jt >= 0 && t - jt < holdJ) bits |= IN_JUMP;
  if (t < runStart) bits = dir; // run
  if (jt >= 0 && t - jt >= holdJ) bits = dir | (process.argv[7] === "rel" && t - jt < holdJ + 2 ? 0 : IN_JUMP);
  s = stepGame(world, s, [0, bits]);
  const f = s.players[0], A = s.players[1];
  if (t % 4 === 0) console.log(t, 'air', (A.x / TILE).toFixed(2), (A.y / TILE).toFixed(2), 'fire', (f.x / TILE).toFixed(2), (f.y / TILE).toFixed(2), f.dead ? 'FDEAD' : '', A.dead ? 'ADEAD' : '', 'torch', JSON.stringify(s.ents?.torch?.s ?? ''));
  if (f.dead || A.dead || (A.grounded && t > runStart + 10)) { console.log('end', t, 'grounded', A.grounded, f.grounded); break; }
}
