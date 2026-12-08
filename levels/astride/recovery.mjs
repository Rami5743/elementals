// Recovery proofs for Astride: `node levels/astride/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, then hands over to the level's own companion steps (which pick
// up from wherever the players are), and must still win. Exits non-zero if any fails.
//
// 1. The worst a crossing can go: every non-owner walks onto every pit they pass, stops on its
//    grating and jumps on it, even right over its owner (Fire and Air on Earth's and Water's pits,
//    Water on Earth's pit in the wing, Fire and Air on each other's pits upstairs). Nobody falls in:
//    a grating is a floor from above, and only Down takes you through it.
// 2. Fire and Air leave the upstairs pits as soon as Gate B opens and drop back into the east hall
//    before Earth and Water are through. Gate B shuts; Fire and Air ride the updraft again, stand in
//    their pits again, and the rest goes on.
// 3. Air runs east first while Fire holds the rock plate. She finds nothing she can do there (the
//    torch is Fire's), walks back through Gate A (still held: Fire is on the plate), takes the
//    plate back from him, and Fire goes.
import fs from 'node:fs';
import { Director, companionScript, go, jump, runJump, until, TILE, IN_DOWN } from '../../kit.mjs';
import { solutions } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const openFull = (c, id) => c.ent(id).s.open >= 90;
const inPit = (c) => c.me.grounded === 1 && [8, 18, 19].some((r) => Math.abs(c.bottom - r * TILE) < 3);

/** Play the companion steps until `stop` holds, then return (the rest is the mistake). */
function* stepsUntil(c, el, stop) {
  const g = companionScript(set.companions[el])(c);
  for (;;) {
    if (stop(c)) return;
    const r = g.next();
    if (r.done) return;
    yield r.value;
  }
}
/** Stand on a grating at x, stop, jump on it twice: must still be standing on it, alive. */
function* trample(c, x) {
  const floor = c.bottom;
  yield* go(c, x, { tol: 3 });
  for (let i = 0; i < 2; i++) yield* jump(c, 0);
  for (let t = 0; t < 30; t++) yield 0;
  if (c.me.dead || Math.abs(c.bottom - floor) > 2) throw new Error(`${c.me.element} went through the grating at ${x}`);
}
function* dropDown(c) {
  if (inPit(c)) yield* jump(c, 0);
  yield* go(c, 35, { tol: 3 });
  yield* until(c, () => c.bottom > 12 * TILE, IN_DOWN, 120, 'dropping through the grating');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
}
const then = (mistake, el) => function* (c) { yield* mistake(c); yield* companionScript(set.companions[el])(c); };
const normal = (el) => companionScript(set.companions[el]);

const traps = {
  'Everyone tramples everyone else\'s gratings': {
    fire: then(function* (c) {
      yield* until(c, () => c.ent('a_m1').s.on === 1 && c.ent('a_w1').s.on === 1, 0, 600, 'Earth and Water in their pits');
      yield* trample(c, 18.5); // over Water
      yield* trample(c, 14.5); // over Earth
      yield* go(c, 24);
      yield* stepsUntil(c, 'fire', (c) => c.ent('torch').s.on === 1);
      yield* trample(c, 27.5); // Air's mist pit, on his way back from the torch
    }, 'fire'),
    air: then(function* (c) {
      yield* go(c, 21);
      yield* until(c, () => c.ent('torch').s.on === 1, 0, 3000, 'the torch');
      yield* stepsUntil(c, 'air', (c) => c.me.y < 12 * TILE && c.me.grounded === 1);
      yield* trample(c, 31.5); // Fire's lava pit
    }, 'air'),
    water: then(function* (c) {
      yield* stepsUntil(c, 'water', (c) => c.tx < 8.6);
      yield* trample(c, 6.5); // Earth's mud pit in the wing
    }, 'water'),
    earth: normal('earth'),
  },
  'Fire and Air come down before Earth and Water are through Gate B': {
    fire: then(function* (c) {
      yield* stepsUntil(c, 'fire', (c) => openFull(c, 'gate_b'));
      yield* dropDown(c);
      if (c.player('earth').x < 9 * TILE) throw new Error('the mistake did not happen: Earth was already through');
    }, 'fire'),
    air: then(function* (c) {
      yield* stepsUntil(c, 'air', (c) => openFull(c, 'gate_b'));
      yield* until(c, () => c.player('fire').y > 12 * TILE, 0, 600, 'Fire down first');
      yield* dropDown(c);
    }, 'air'),
    earth: normal('earth'),
    water: normal('water'),
  },
  'Air runs east first while Fire holds the rock plate': {
    fire: then(function* (c) {
      yield* go(c, 21);
      yield* until(c, () => c.player('air').x > 30 * TILE, 0, 900, 'Air to run east');
      yield* until(c, () => c.player('air').x < 23 * TILE, 0, 900, 'Air to come back');
      yield* go(c, 20.2, { tol: 3 }); // off the plate, onto the rock beside Water's pit
      yield* until(c, () => c.ent('a_r').s.on === 1, 0, 300, 'Air on the plate');
    }, 'fire'),
    air: then(function* (c) {
      yield* until(c, () => openFull(c, 'gate_a'), 0, 900, 'gate A');
      yield* go(c, 25);
      yield* jump(c, 1, { steerUntil: 28 });
      yield* go(c, 32);
      for (let t = 0; t < 60; t++) yield 0;
      yield* runJump(c, 29.5, 27.4, 23);
      yield* go(c, 22.4, { tol: 3 });
      yield* until(c, () => c.player('fire').x < 20.6 * TILE, 0, 600, 'Fire off the plate');
      yield* go(c, 21);
    }, 'air'),
    earth: normal('earth'),
    water: normal('water'),
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 9000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
