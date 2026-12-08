// Recovery proofs for Ice Lid: `node levels/ice_lid/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, then hands over to the level's own companion steps (which pick
// up from wherever the players are), and must still win. Exits non-zero if any fails.
//
// 1. Fire steps off the lid plate as soon as the lid opens: it shuts again on Air halfway up, the
//    lift waits under it with her, and he steps back on.
// 2. Fire drops down the open shaft after Air has passed (or presses Down on the grating): he lands
//    at the foot of the shaft, jumps out of the station pit, walks back through the crawl to his
//    corridor and climbs to the chamber again. Gate 2 is still open: Air is still under the ice.
// 3. Air walks into the empty lift station and drops into the pit under it; she jumps out and
//    takes the next lift.
import fs from 'node:fs';
import { Director, companionScript, go, until, jump, TILE, IN_DOWN, IN_RIGHT, IN_LEFT, IN_JUMP } from '../../kit.mjs';
import { solutions } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const liftY = (c) => c.ent('lift').s.y;
const grounded = (c) => c.me.grounded === 1;
function* upThrough(c, rowTop) {
  yield* jump(c, 0, { hold: 20 });
  yield* until(c, () => grounded(c) && c.bottom <= rowTop * TILE, 0, 120, `standing on the ledge at row ${rowTop}`);
}
function* fireToTheLidPlate(c) {
  yield* until(c, () => c.ent('cellgate').s.open >= 90, 0, 3000, 'the cell gate to open');
  yield* go(c, 15.5);
  yield* upThrough(c, 16);
  yield* upThrough(c, 14);
  yield* upThrough(c, 12);
  yield* go(c, 19, { tol: 3 });
}
/** The mistake, then the level's own steps from wherever that left the player. */
const then = (mistake, el) => function* (c) { yield* mistake(c); yield* companionScript(set.companions[el])(c); };
const normal = (el) => companionScript(set.companions[el]);

const traps = {
  'Fire leaves the lid plate early, then comes back': {
    fire: then(function* (c) {
      yield* fireToTheLidPlate(c);
      yield* until(c, () => liftY(c) < 12.5 * TILE, 0, 300, 'the lift to start up');
      yield* go(c, 16); // off the plate: the lid comes down on her
      yield* until(c, () => c.ent('lid').s.on === 0, 0, 60, 'the lid plate to be let go');
      for (let i = 0; i < 120; i++) yield 0;
      if (c.ent('gate2').s.open > 0) throw new Error('the mistake did not happen: Air reached the ice anyway');
    }, 'fire'),
    air: normal('air'),
  },
  'Fire falls down the shaft after Air rises': {
    fire: then(function* (c) {
      yield* fireToTheLidPlate(c);
      yield* until(c, () => c.ent('gate2').s.open >= 90, 0, 600, 'gate 2 to open');
      yield* until(c, () => c.bottom > 16 * TILE, IN_RIGHT | IN_DOWN, 300, 'falling down the shaft');
      yield* until(c, () => grounded(c) && c.bottom > 17.5 * TILE, 0, 200, 'landing at the foot');
      for (let i = 0; i < 40; i++) yield 0;
      for (let t = 0; t < 1500 && c.tx > 12; t++) yield IN_LEFT | (c.bottom > 18 * TILE + 4 && t % 16 < 8 ? IN_JUMP : 0);
      if (c.tx > 12) throw new Error('fire never got out of the pit at the foot of the shaft');
      yield* go(c, 15.5);
      yield* upThrough(c, 16);
      yield* upThrough(c, 14);
      yield* upThrough(c, 12);
      yield* go(c, 14);
    }, 'fire'),
    air: normal('air'),
  },
  'Air steps into the empty lift station': {
    fire: normal('fire'),
    air: then(function* (c) {
      yield* go(c, 28);
      yield* jump(c, 0); // her gem first, as the solution does
      yield* until(c, () => liftY(c) < 16 * TILE, 0, 2000, 'the lift to leave');
      yield* until(c, () => c.bottom > 18 * TILE, IN_LEFT, 200, 'stepping into the pit');
      yield* until(c, () => grounded(c) && c.bottom > 18 * TILE, 0, 200, 'landing in the pit');
      yield* until(c, () => liftY(c) < 17 * TILE && liftY(c) > 10 * TILE, 0, 1500, 'the lift overhead');
      for (let t = 0; t < 400 && c.bottom > 18 * TILE; t++) yield IN_RIGHT | (t % 16 < 8 ? IN_JUMP : 0);
      yield* go(c, 22);
    }, 'air'),
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['fire', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 9000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
