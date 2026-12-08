// Recovery proofs for Sky Key: `node levels/sky_key/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, then hands over to the level's own companion steps (which pick
// up from wherever the players are), and must still win. Exits non-zero if any fails.
//
// 1. Fire presses the wind button and dawdles: the key reaches the lock, gate 1 opens and shuts
//    again without him. Air and Earth fall back to the foot of their shaft, still stacked, and
//    Fire walks back and presses again.
// 2. Air starts the gale while Fire stands in the pit alone: Fire is blown to the top of the
//    shaft with no key. Air steps off the turbine, the gale runs down, Fire drops back into the
//    pit, Earth gets on and they go again.
// 3. Fire presses the toggle by gate 1 twice, shutting it on the others. He presses it again.
import fs from 'node:fs';
import { Director, companionScript, go, interact, until, wait, TILE } from '../../kit.mjs';
import { solutions } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const on = (c, id) => c.ent(id).s.on === 1;
const P = (c, el) => c.player(el);
const tileX = (c, el) => (P(c, el).x + 12) / TILE;
const earthOnAir = (c) => {
  const e = P(c, 'earth'), k = P(c, 'air');
  return Math.abs(e.y + 30 - k.y) < 3 && Math.abs(e.x - k.x) < 20;
};
const fireInPit = (c) => {
  const f = P(c, 'fire');
  return tileX(c, 'fire') > 27.9 && tileX(c, 'fire') < 29.1 && f.y > 13 * TILE && f.y < 15 * TILE && f.grounded === 1;
};

/** The mistake, then the level's own steps from wherever that left the player. */
const then = (mistake, el) => function* (c) { yield* mistake(c); yield* companionScript(set.companions[el])(c); };
const normal = (el) => companionScript(set.companions[el]);

function* fireDawdles(c) {
  yield* go(c, 19);
  yield* until(c, () => earthOnAir(c) && tileX(c, 'air') < 3, 0, 3000, 'Earth on Air in the shaft');
  yield* interact(c);
  yield* until(c, () => on(c, 'lock1'), 0, 400, 'the key in the lock');
  yield* until(c, () => !on(c, 'wind1') && !on(c, 'lock1'), 0, 600, 'the wind to die (missed it)');
  yield* wait(c, 60);
}
function* airStartsTheGaleTooSoon(c) {
  // play Air's own steps up to the turbine, then touch it before Earth is aboard
  const steps = set.companions.air;
  const idx = steps.findIndex((s) => s.say.startsWith('Starting the gale'));
  for (;;) {
    const s = steps.slice(0, idx).find((st) => !st.done(c));
    if (!s) break;
    yield* s.run(c);
    yield 0;
  }
  yield* until(c, () => fireInPit(c), 0, 3000, 'Fire in the pit');
  yield* go(c, 12);
  yield* until(c, () => P(c, 'fire').y < 6 * TILE, 0, 300, 'Fire blown up the empty shaft');
  yield* go(c, 16);
  yield* until(c, () => !on(c, 'wind2') && fireInPit(c), 0, 600, 'the gale to die and Fire to come back down');
}
function* earthWaitsOutTheMistake(c) {
  const steps = set.companions.earth;
  const idx = steps.findIndex((s) => s.say.startsWith('Going up to the gale'));
  for (;;) {
    const s = steps.slice(0, idx).find((st) => !st.done(c));
    if (!s) break;
    yield* s.run(c);
    yield 0;
  }
  yield* until(c, () => P(c, 'fire').y < 6 * TILE, 0, 6000, 'Fire blown up the shaft');
  yield* until(c, () => !on(c, 'wind2') && fireInPit(c), 0, 600, 'Fire back in the pit');
}
function* fireTogglesTwice(c) {
  const steps = set.companions.fire;
  const idx = steps.findIndex((s) => s.say.startsWith('Opening gate 1'));
  for (;;) {
    const s = steps.slice(0, idx).find((st) => !st.done(c));
    if (!s) break;
    yield* s.run(c);
    yield 0;
  }
  yield* go(c, 35);
  yield* interact(c);
  yield* wait(c, 20);
  yield* interact(c);
  yield* until(c, () => !on(c, 'open1') && !on(c, 'lock1'), 0, 600, 'gate 1 shut again');
  yield* wait(c, 120);
}

const traps = {
  'Fire misses the gate 1 window and presses again': { fire: then(fireDawdles, 'fire'), earth: normal('earth'), air: normal('air') },
  'Air starts the gale before Earth is on Fire': { fire: normal('fire'), earth: then(earthWaitsOutTheMistake, 'earth'), air: then(airStartsTheGaleTooSoon, 'air') },
  'Fire shuts gate 1 again with a second press': { fire: then(fireTogglesTwice, 'fire'), earth: normal('earth'), air: normal('air') },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['fire', 'earth', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 9000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
