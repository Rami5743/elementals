// Points: one freezepad, a normal pool east and an inverted pool west. The pad lies at the far end
// of a signal box, a crawl one tile high whose floor is lined with pads wired to the west pool only,
// so the west pool thaws as Water walks in and the east pool freezes only when she reaches the end.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, leap, until, wait, waitFlag } from '../../kit.mjs';

const frozen = (c, id) => c.ent(id).s.on === 1;

/** @type {import('../../kit.mjs').Script} */
const toLoftAndBack = function* (c, comeHome = true) {
  yield* go(c, 3, { noHop: true }); // across the west pool (ice while Water is off the pad)
  yield* go(c, 2); // into the breeze
  yield* until(c, () => c.bottom <= 7 * TILE, 0, 600, 'the breeze to lift Air into the loft');
  yield* until(c, () => c.tx >= 3.4 && c.me.grounded === 1, IN_RIGHT, 200, 'Air onto the loft floor');
  yield* until(c, () => c.ent('crate').s.x >= 11 * TILE - 0.5, IN_RIGHT, 900, 'the crate onto the loft plate');
  yield* until(c, () => c.tx <= 1.6, IN_LEFT, 600, 'Air back to the drop');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE, IN_LEFT, 600, 'Air down the drop');
  if (comeHome) yield* go(c, 18); // home across the west pool, still ice
  c.flag('airHome');
};

// West again: across the west pool, up the breeze and off it through the west door onto the
// shelf plate (the shelf door in the hall latches), then down and home across the west pool.
/** @type {import('../../kit.mjs').Script} */
const westShelf = function* (c) {
  yield* go(c, 4, { noHop: true });
  yield* go(c, 2);
  yield* until(c, () => c.bottom <= 12.5 * TILE, 0, 600, 'the breeze to lift Air past the shelf');
  yield* until(c, () => c.tx >= 4.3 && c.me.grounded === 1, IN_RIGHT, 300, 'Air onto the west shelf');
  yield* go(c, 5); // the west plate
  yield* until(c, () => c.ent('east_door').s.on === 1, 0, 60, 'the east door to latch');
  yield* until(c, () => c.tx <= 1.6, IN_LEFT, 600, 'Air back over the drop');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE, IN_LEFT, 600, 'Air down to the floor');
  yield* go(c, 18);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* toLoftAndBack(c);
  yield* until(c, () => frozen(c, 'east_pool'), 0, 3000, 'Water to take the pad');
  yield* go(c, 32); // across the east pool, under the plate hung at the top of the room
  yield* jump(c, 0); // only Air's jump reaches it: the west door latches
  yield* until(c, () => c.ent('west_door').s.on === 1, 0, 10, 'the west door to latch');
  yield* go(c, 34); // the gem
  yield* go(c, 18); // straight back while the pad is still held
  c.flag('airBackFromEast');
  yield* until(c, () => frozen(c, 'west_pool'), 0, 3000, 'Water to step off the pad');
  yield* westShelf(c); // the east door latches
  c.flag('airBackFromWest');
  yield* until(c, () => frozen(c, 'east_pool'), 0, 3000, 'Water to take the pad again');
  yield* go(c, 38); // east for the last time, through the east door into Air's exit
};

/** @type {import('../../kit.mjs').Script} */
const waterSteps = function* (c) {
  yield* waitFlag(c, 'airHome');
  yield* until(c, () => c.ent('pad_door').s.open >= 60, 0, 600, 'the pad door');
  yield* waterToPad(c);
  yield* waitFlag(c, 'airBackFromEast');
  yield* go(c, 18); // off the pad and out of the signal box: the west pool is ice again
};

/** @type {import('../../kit.mjs').Script} */
const waterToPad = function* (c) {
  yield* go(c, 14);
  yield* jump(c, 0); // up through the ledge
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Water on the ledge');
  yield* leap(c, 17); // onto the platform
  yield* go(c, 27); // through the door and along the signal box to the pad at its end
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waterSteps(c);
  yield* waitFlag(c, 'airBackFromWest');
  yield* go(c, 27); // back along the box onto the pad she just left: the east pool freezes once more
  yield* until(c, () => c.player('air').x > 30 * TILE, 0, 1200, 'Air across the east pool');
  yield* waterGoesHome(c);
};

/** @type {import('../../kit.mjs').Script} */
const waterGoesHome = function* (c) {
  yield* go(c, 17); // out of the box through the pad door, which the crate still holds
  yield* go(c, 14); // down onto the ledge
  yield* go(c, 36); // off it, east through her own pool to her gem behind the east door
  yield* go(c, 37);
};

// Water swims east at the start and jumps for the east plate herself, so that Air could do both
// west errands in one trip: the plate hangs above Water's reach.
/** @type {import('../../kit.mjs').Script} */
const waterJumpsForEastPlate = function* (c) {
  yield* go(c, 32);
  for (let i = 0; i < 6; i++) {
    yield* jump(c, 0);
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  }
};
/** @type {import('../../kit.mjs').Script} */
const airWaitsForWestDoor = function* (c) {
  yield* until(c, () => c.ent('west_door').s.on === 1, 0, 2000, 'the west door to open');
};

// Water steps off the pad for Air's west trip and never takes it again.
/** @type {import('../../kit.mjs').Script} */
const waterStaysHome = function* (c) {
  yield* waterSteps(c);
  yield* go(c, 14); // down to the hall, and never back into the box
};

// --- shortcuts that must fail ---
// Water goes straight for the pad: the door to it is shut until the loft plate is held.
/** @type {import('../../kit.mjs').Script} */
const airWaitsEast = function* (c) {
  yield* until(c, () => frozen(c, 'east_pool'), 0, 3000, 'the east pool to freeze');
  yield* go(c, 34);
};
// Water lets go of the pad as soon as Air is across east: the east pool thaws behind Air.
/** @type {import('../../kit.mjs').Script} */
const airGoesEastThenHome = function* (c) {
  yield* toLoftAndBack(c);
  yield* until(c, () => frozen(c, 'east_pool'), 0, 3000, 'the east pool to freeze');
  yield* go(c, 34);
  c.flag('airEast');
  yield* until(c, () => !frozen(c, 'east_pool'), 0, 3000, 'the east pool to thaw');
  yield* go(c, 14);
};
/** @type {import('../../kit.mjs').Script} */
const waterLetsGoEarly = function* (c) {
  yield* waitFlag(c, 'airHome');
  yield* until(c, () => c.ent('pad_door').s.open >= 60, 0, 600, 'the pad door');
  yield* waterToPad(c);
  yield* waitFlag(c, 'airEast');
  yield* go(c, 18);
};
// Water takes the pad while Air is still west of the west pool after setting the crate.
/** @type {import('../../kit.mjs').Script} */
const airStaysWest = function* (c) {
  yield* toLoftAndBack(c, false);
  yield* until(c, () => frozen(c, 'east_pool'), 0, 3000, 'the east pool to freeze');
  yield* until(c, () => !frozen(c, 'west_pool'), 0, 3000, 'the west pool to thaw');
  yield* go(c, 34); // the west pool is water now
};
/** @type {import('../../kit.mjs').Script} */
const waterRushes = function* (c) {
  yield* waitFlag(c, 'airHome');
  yield* until(c, () => c.ent('pad_door').s.open >= 60, 0, 600, 'the pad door');
  yield* waterToPad(c);
};

// Water throws the points back and forth as fast as she can, hopping too, hoping to keep both pools
// ice, while Air runs its whole route without waiting for anybody. Under the box's one-tile roof a
// hop lifts her feet 2 px and the pad stays pressed; the west pool thaws while she is anywhere on the
// box floor and the east pool freezes only at its far end, and the walk between (70 ticks) is longer
// than a pool holds (60), so the two are never ice together.
/** @type {(edge: number) => import('../../kit.mjs').Script} */
const waterDithers = edge => function* (c) {
  yield* waitFlag(c, 'airHome');
  yield* until(c, () => c.ent('pad_door').s.open >= 60, 0, 600, 'the pad door');
  yield* go(c, 14);
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Water on the ledge');
  yield* leap(c, 17);
  yield* go(c, edge);
  c.flag('waterThrowing');
  // straddle the edge of the pad's sensing strip (2 px in from the tile's west side), a pixel or two
  // either way every tick, hopping all the while
  const edgePx = edge * TILE + 2;
  for (let t = 0; c.player('air').x < 37 * TILE; t++) yield (c.cx + 11 > edgePx ? IN_LEFT : IN_RIGHT) | (t % 6 === 0 ? IN_JUMP : 0);
  yield* waterGoesHome(c);
};
/** @type {import('../../kit.mjs').Script} */
const waterLaps = function* (c) {
  yield* waitFlag(c, 'airHome');
  yield* until(c, () => c.ent('pad_door').s.open >= 60, 0, 600, 'the pad door');
  yield* go(c, 14);
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Water on the ledge');
  yield* leap(c, 17);
  c.flag('waterThrowing');
  while (c.player('air').x < 37 * TILE) { yield* go(c, 27); yield* go(c, 18); } // in to the pad and straight out
  yield* waterGoesHome(c);
};
/** @type {import('../../kit.mjs').Script} */
const airIgnoresThePoints = function* (c) {
  yield* toLoftAndBack(c);
  yield* waitFlag(c, 'waterThrowing');
  yield* wait(c, 60); // give her a second of throwing first
  yield* go(c, 32);
  yield* jump(c, 0);
  yield* go(c, 34);
  yield* go(c, 18);
  yield* westShelf(c);
  yield* go(c, 38);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['water', 'air'],
      scripts: { water, air },
      shortcuts: [
        { name: 'Water goes to the pad before the loft plate is held', scripts: { water: waterToPad, air: airWaitsEast }, maxTicks: 3000 },
        { name: 'Water lets go of the pad while Air is still east', scripts: { water: waterLetsGoEarly, air: airGoesEastThenHome }, maxTicks: 5000 },
        { name: 'Water takes the pad before Air is home from the loft', scripts: { water: waterRushes, air: airStaysWest }, maxTicks: 4000 },
        { name: 'Water jumps for the east plate herself', scripts: { water: waterJumpsForEastPlate, air: airWaitsForWestDoor }, maxTicks: 2500 },
        { name: 'Water stays off the pad after Air comes back from the west', scripts: { water: waterStaysHome, air }, maxTicks: 6000 },
        { name: 'Water dithers and hops on the edge of the pad while Air ignores the points', scripts: { water: waterDithers(27), air: airIgnoresThePoints }, maxTicks: 6000 },
        { name: 'Water dithers and hops at the mouth of the signal box while Air ignores the points', scripts: { water: waterDithers(20), air: airIgnoresThePoints }, maxTicks: 6000 },
        { name: 'Water runs in and out of the signal box while Air ignores the points', scripts: { water: waterLaps, air: airIgnoresThePoints }, maxTicks: 6000 },
      ],
    },
  ],
  roles: {
    'water,air': {
      water: 'Throws the points three times: along the signal box onto the freezepad once Air is home from the loft (east pool ice), out of the box once Air is back from the east (west pool ice), and back onto the pad once Air is back from the west; then out past the crate-held door and east through her own pool to her gem and door.',
      air: 'Sets the crate on the loft plate and comes home, jumps for the east plate (it opens the west door), goes back west up the breeze to the shelf plate (it opens the east door), and crosses east a last time to its door.',
    },
  },
};
