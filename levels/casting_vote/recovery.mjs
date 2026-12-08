// Recovery proofs for Casting Vote: `node levels/casting_vote/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, then hands over to the level's own companion steps (which pick up
// from wherever the players are), and must still win. Exits non-zero if any fails.
//
// 1. Water steps off her plate while Fire and Air are still in the wind: the wind dies and they
//    drop back to the floor. She steps back on and they go up again.
// 2. Earth leaves his heavy plate too early: the same, from the other plate.
// 3. Air jumps onto the crate before Fire is on it: crate and Air are 1.5 against Earth's 2 and
//    Earth's 2 and nothing moves; it changes nothing until Fire climbs on, see NOTES.md.)
// 3. Fire steps into the rope's well before Earth is on the far end: Fire alone outweighs the empty
//    far end and rides down, and the far end comes up. He flies up again (Earth and Water are still
//    holding the wind), steps into the far end's well, rides it back down, and flies up a third
//    time: the rope is back where it started.
import fs from 'node:fs';
import { Director, TILE, companionScript, go, leap, until, wait } from '../../kit.mjs';
import { crateOnRope, earthOnD, fly, solutions, toTheWind, upstairs } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const P = (c, el) => c.player(el);
const rope = (c) => c.ent('rope').s.d;

/** The mistake, then the level's own steps from wherever that left the player. */
const then = (mistake, el) => function* (c) { yield* mistake(c); yield* companionScript(set.companions[el])(c); };
const normal = (el) => companionScript(set.companions[el]);

function* waterStepsOff(c) {
  yield* go(c, 11);
  yield* until(c, () => P(c, 'fire').y < 15 * TILE || P(c, 'air').y < 15 * TILE, 0, 1200, 'someone in the wind');
  yield* go(c, 10); // off the plate: the wind dies
  yield* wait(c, 90);
}
function* earthStepsOff(c) {
  yield* go(c, 27);
  yield* until(c, () => P(c, 'fire').y < 15 * TILE || P(c, 'air').y < 15 * TILE, 0, 1200, 'someone in the wind');
  yield* go(c, 24); // off the heavy plate: the wind dies
  yield* wait(c, 90);
}
function* airJumpsTheGun(c) {
  yield* fly(c, 14, true);
  yield* until(c, () => crateOnRope(c) && earthOnD(c), 0, 3000, 'the crate on the rope');
  yield* go(c, 13.2);
  yield* go(c, 12); // onto the crate before Fire: 1.5 against 2
  yield* wait(c, 60);
  // Nothing moves until Fire climbs on top; then the stack rides down with Air in the middle.
  yield* until(c, () => rope(c) >= 4 * TILE - 1, 0, 3000, 'Fire on top and the rope down');
}

// 4: Fire rides the empty rope down; Earth, Water and Air wait for the rope to be put back.
let restored = false;
function* fireStepsInEarly(c) {
  yield* until(c, () => upstairs(c, 'air'), 0, 1200, 'Air up');
  yield* fly(c, 9);
  yield* go(c, 11.4);
  yield* go(c, 12); // into the well while the far end is empty: down he goes
  yield* until(c, () => rope(c) >= 4 * TILE - 1 && c.me.grounded === 1, 0, 600, 'the rope down');
  yield* toTheWind(c);
  yield* fly(c, 9);
  yield* go(c, 11); yield* leap(c, 13.5); // over the open well
  yield* go(c, 18);
  yield* go(c, 19); // into the far end's well: it comes back down with me
  yield* until(c, () => rope(c) <= 0 && c.me.grounded === 1, 0, 600, 'the rope back up');
  yield* go(c, 13.2);
  yield* toTheWind(c);
  yield* fly(c, 9);
  restored = true;
}
const waitForRestore = (el, before) => function* (c) {
  if (before) yield* before(c);
  yield* until(c, () => restored, 0, 6000, 'the rope put back');
  yield* companionScript(set.companions[el])(c);
};

const traps = {
  'Water steps off her plate while the others ride the wind': { fire: normal('fire'), water: then(waterStepsOff, 'water'), earth: normal('earth'), air: normal('air') },
  'Earth steps off his plate while the others ride the wind': { fire: normal('fire'), water: normal('water'), earth: then(earthStepsOff, 'earth'), air: normal('air') },
  'Fire rides the empty rope down before Earth is on the far end': {
    fire: then(fireStepsInEarly, 'fire'),
    water: waitForRestore('water', function* (c) { yield* go(c, 11); }),
    earth: waitForRestore('earth', function* (c) { yield* go(c, 27); }),
    air: waitForRestore('air', function* (c) { yield* fly(c, 14, true); }),
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  restored = false;
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 9000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
