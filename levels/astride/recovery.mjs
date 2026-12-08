// Recovery proofs for Astride: `node levels/astride/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, then hands over to the level's own companion steps (which pick
// up from wherever the players are), and must still win. Exits non-zero if any fails.
//
// 1. Fire and Air leave the upstairs pits as soon as Gate B opens and drop back into the east hall
//    before Earth and Water are through it. Gate B shuts in front of Earth; Fire and Air ride the
//    updraft again, stand astride their pits again, and Earth and Water go through.
// 2. Air runs east first while Fire holds the rock plate. She finds nothing she can do there (the
//    torch is Fire's), walks back through Gate A (still held: Fire is on the plate), takes the
//    plate back from him, and Fire goes.
import fs from 'node:fs';
import { Director, companionScript, go, leap, runJump, until, TILE, IN_DOWN } from '../../kit.mjs';
import { solutions } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const openFull = (c, id) => c.ent(id).s.open >= 90;
const inPit = (c) => c.me.grounded === 1 && c.bottom % TILE === 0 && [7, 18].includes(c.bottom / TILE);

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
function* dropDown(c) {
  yield* go(c, 35, { tol: 3 });
  yield* until(c, () => c.bottom > 12 * TILE, IN_DOWN, 120, 'dropping through the grating');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
}
const then = (mistake, el) => function* (c) { yield* mistake(c); yield* companionScript(set.companions[el])(c); };
const normal = (el) => companionScript(set.companions[el]);

const traps = {
  'Fire and Air come down before Earth and Water are through Gate B': {
    fire: then(function* (c) {
      yield* stepsUntil(c, 'fire', (c) => openFull(c, 'gate_b'));
      if (c.bottom > 6 * TILE + 8) yield* leap(c, 33.5);
      yield* dropDown(c);
      if (c.player('earth').x < 9 * TILE) throw new Error('the mistake did not happen: Earth was already through');
    }, 'fire'),
    air: then(function* (c) {
      yield* stepsUntil(c, 'air', (c) => openFull(c, 'gate_b'));
      if (c.bottom > 6 * TILE + 8) yield* leap(c, 29.5);
      yield* until(c, () => c.player('fire').y > 12 * TILE, 0, 600, 'Fire down first');
      yield* runJump(c, 29.5, 30.4, 34);
      yield* dropDown(c);
    }, 'air'),
    earth: normal('earth'),
    water: normal('water'),
  },
  'Air runs east first while Fire holds the rock plate': {
    fire: then(function* (c) {
      yield* go(c, 19);
      yield* until(c, () => c.player('air').x > 28 * TILE, 0, 900, 'Air to run east');
      yield* until(c, () => c.player('air').x < 21 * TILE, 0, 900, 'Air to come back');
      yield* go(c, 18.2, { tol: 3 }); // off the plate, short of Water's pit
      yield* until(c, () => c.ent('a_r').s.on === 1, 0, 300, 'Air on the plate');
    }, 'fire'),
    air: then(function* (c) {
      yield* until(c, () => openFull(c, 'gate_a'), 0, 900, 'gate A');
      yield* go(c, 23);
      yield* leap(c, 25.5);
      yield* go(c, 30);
      for (let t = 0; t < 60; t++) yield 0;
      yield* runJump(c, 27.5, 25.4, 21);
      yield* go(c, 20.4, { tol: 3 });
      yield* until(c, () => c.player('fire').x < 18.6 * TILE, 0, 600, 'Fire off the plate');
      yield* go(c, 19);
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
  if (err && process.argv[2]) console.log(JSON.stringify(d.state.players.map((p) => [p.element, +(p.x / 32).toFixed(1), +(p.y / 32).toFixed(1), p.dead])));
}
process.exit(failed ? 1 : 0);
