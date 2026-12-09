// Recovery proofs for Casting Vote: `node levels/casting_vote/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, then hands over to the level's own companion steps (which pick up
// from wherever the players are), and must still win. Exits non-zero if any fails.
//
// 1. Water steps off her plate (onto the dry tile beside her pool) while Fire and Air are still in
//    the wind: the wind dies and they drop back into its dip. She steps back on and they go up again.
// 2. Earth leaves his heavy plate too early: the same, from the other plate.
// 3. Air steps onto the crate before Fire: crate and Air are 1.5 against Earth's 2 and nothing
//    moves (checked here); Fire jumps onto Air's head, 2.5 against 2, and the stack rides down with
//    Air in the middle.
// 4. At the bottom Air steps left off the stack and then pushes the crate right, toward the wind:
//    the floor is level, so Fire walks round it and pushes it back to the pool.
// 5. Fire jumps into the rope's well before Earth is on the far end: Fire alone outweighs the empty
//    far end and rides down. He walks right off the rope's foot (away from the pool), flies up again
//    (Earth and Water are still holding the wind), steps into the far end's well, rides it back
//    down, and flies up a third time: the rope is back where it started.
import fs from 'node:fs';
import { Director, IN_LEFT, IN_RIGHT, TILE, companionScript, go, leap, until, wait } from '../../kit.mjs';
import { crateOnRope, earthOnD, fly, solutions, toPool, upstairs } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const P = (c, el) => c.player(el);
const rope = (c) => c.ent('rope').s.d;

/** The mistake, then the level's own steps from wherever that left the player. */
const then = (mistake, el) => function* (c) { yield* mistake(c); yield* companionScript(set.companions[el])(c); };
const normal = (el) => companionScript(set.companions[el]);
const someoneInTheWind = (c) => P(c, 'fire').y < 17 * TILE || P(c, 'air').y < 17 * TILE;

function* waterStepsOff(c) {
  yield* toPool(c);
  yield* until(c, () => someoneInTheWind(c), 0, 1200, 'someone in the wind');
  yield* leap(c, 11); // off the plate onto the dry tile: the wind dies
  yield* wait(c, 90);
}
function* earthStepsOff(c) {
  yield* go(c, 27);
  yield* until(c, () => someoneInTheWind(c), 0, 1200, 'someone in the wind');
  yield* go(c, 24); // off the heavy plate: the wind dies
  yield* wait(c, 90);
}

// 3: Air on the crate first. Records how far the rope moved before Fire landed on Air.
let movedBeforeFire = 0;
function* airJumpsTheGun(c) {
  yield* fly(c, 10.6, true);
  yield* until(c, () => crateOnRope(c) && earthOnD(c), 0, 3000, 'the crate on the rope');
  yield* go(c, 10.8);
  yield* go(c, 12); // onto the crate before Fire: 1.5 against 2
  const fireOnMe = () => Math.abs(P(c, 'fire').y + 30 - c.me.y) < 4;
  for (let t = 0; t < 600 && !fireOnMe(); t++) {
    movedBeforeFire = Math.max(movedBeforeFire, rope(c));
    yield 0;
  }
  if (movedBeforeFire > 2) throw new Error(`the rope moved ${movedBeforeFire}px under crate and Air alone`);
  yield* until(c, () => rope(c) >= 6 * TILE - 1, 0, 600, 'Fire on top and the rope down');
}

/** Fire, when Air is already on the crate: walks off the floor onto Air's head (just below it). */
function* fireOntoAir(c) {
  yield* until(c, () => upstairs(c, 'air'), 0, 1200, 'Air up');
  yield* fly(c, 14);
  yield* until(c, () => earthOnD(c), 0, 1200, 'Earth on the far end');
  yield* until(c, () => crateOnRope(c), IN_LEFT, 600, 'the crate onto the rope');
  yield* go(c, 13.4);
  yield* until(c, () => Math.abs(P(c, 'air').y + 28 - c.ent('crate').s.y) < 4, 0, 600, 'Air on the crate');
  const centre = () => (c.me.x + 11) / TILE;
  yield* until(c, () => Math.abs(centre() - 12.5) < 0.15 && c.me.grounded === 1, IN_LEFT, 120, 'onto Air');
  yield* until(c, () => rope(c) >= 6 * TILE - 1, 0, 600, 'the rope down');
}

// 4: At the bottom Air steps LEFT off the stack onto the dry tile, then walks back right and pushes the
//    crate off the rope's foot toward the wind. The floor there is level, so Fire just walks round it
//    and pushes it back along the floor, over the rope's foot, into the pool.
const crateX = (c) => c.ent('crate').s.x / TILE;
function* airPushesTheCrateRight(c) {
  yield* fly(c, 10.6, true);
  yield* until(c, () => crateOnRope(c) && earthOnD(c) && Math.abs(P(c, 'fire').y + 30 - c.ent('crate').s.y) < 4, 0, 3000, 'Fire on the crate');
  yield* go(c, 10.8);
  yield* go(c, 12);
  yield* until(c, () => rope(c) >= 6 * TILE - 1, 0, 600, 'the rope down');
  yield* go(c, 11); // the wrong way: left, onto the dry tile between the rope's foot and the pool
  yield* until(c, () => (P(c, 'fire').x + 11) / TILE > 15.5 && P(c, 'fire').grounded === 1, 0, 600, 'Fire out of the way');
  yield* until(c, () => crateX(c) >= 14, IN_RIGHT, 300, 'the crate pushed toward the wind');
  yield* leap(c, 16.5); // over it
}
function* fireStepsAside(c) {
  yield* until(c, () => upstairs(c, 'air'), 0, 1200, 'Air up');
  yield* fly(c, 14);
  yield* until(c, () => earthOnD(c), 0, 1200, 'Earth on the far end');
  yield* until(c, () => crateOnRope(c), IN_LEFT, 300, 'the crate onto the rope');
  yield* go(c, 13.4);
  yield* go(c, 12);
  yield* until(c, () => rope(c) >= 6 * TILE - 1, 0, 900, 'the rope down');
  yield* until(c, () => P(c, 'air').grounded === 1 && P(c, 'air').x + 10 < 11.9 * TILE && P(c, 'air').y + 28 >= 19 * TILE - 2, 0, 300, 'Air off to the left');
  yield* go(c, 13.2);
  yield* go(c, 15.4);
  yield* until(c, () => crateX(c) >= 14 && P(c, 'air').grounded === 1 && P(c, 'air').x > 16 * TILE, 0, 600, 'the crate pushed out and Air past it');
}

// 5: Fire rides the empty rope down; Earth, Water and Air wait for the rope to be put back.
let restored = false;
function* fireStepsInEarly(c) {
  yield* until(c, () => upstairs(c, 'air'), 0, 1200, 'Air up');
  yield* fly(c, 14);
  yield* leap(c, 12); // over the crate into the well while the far end is empty: down he goes
  yield* until(c, () => rope(c) >= 6 * TILE - 1 && c.me.grounded === 1, 0, 600, 'the rope down');
  yield* fly(c, 17.6); // off the rope's foot to the right, never toward the pool
  yield* go(c, 19); // into the far end's well: it comes back down with me
  yield* until(c, () => rope(c) <= 0 && c.me.grounded === 1, 0, 600, 'the rope back up');
  yield* fly(c, 14);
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
  'Air steps onto the crate before Fire': { fire: then(fireOntoAir, 'fire'), water: normal('water'), earth: normal('earth'), air: then(airJumpsTheGun, 'air') },
  'Air steps left off the stack and pushes the crate toward the wind': { fire: then(fireStepsAside, 'fire'), water: normal('water'), earth: normal('earth'), air: then(airPushesTheCrateRight, 'air') },
  'Fire rides the empty rope down before Earth is on the far end': {
    fire: then(fireStepsInEarly, 'fire'),
    water: waitForRestore('water', toPool),
    earth: waitForRestore('earth', function* (c) { yield* go(c, 27); }),
    air: waitForRestore('air', function* (c) { yield* fly(c, 10.6, true); }),
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  restored = false;
  movedBeforeFire = 0;
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 9000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
