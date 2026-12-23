// Long Fuse — Fire + Water + Air.
//
// The crate on the slow belt is a fuse: the gate upstairs is open only while something is on the
// plate `match`, and the crate rides across it in about two seconds. The belts run while the gale
// blows, and only the crate (on the foot plate) or Air (on the turbine past the gate) keeps it on.
// Air goes first, Fire races the fuse second, and Water, who has to stay on the freeze pad while the
// others cross the pool, pushes the crate back up the stopped belt and races it last.
import { FOREVER, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const crate = (c) => c.ent('crate').s;
const gateOpen = (c) => c.ent('gate').s.open >= 80;
const galeOn = (c) => c.ent('gale').s.on === 1;
const onGallery = (c) => c.me.grounded === 1 && c.bottom === 8 * TILE;

// ride the gale up the shaft at x=20 and step off onto the landing at x=21-22
function* rideUp(c) {
  yield* until(c, () => galeOn(c), 0, FOREVER, 'the gale');
  if (Math.abs(c.cx - 20.5 * TILE) > 4) yield* go(c, 20, { tol: 4 });
  yield* until(c, () => c.bottom <= 7 * TILE, 0, 600, 'rising in the gale');
  yield* until(c, () => onGallery(c), IN_RIGHT, 300, 'stepping onto the landing');
  yield* go(c, 22);
}
// over the sludge sill under the gate, from x=30 to x=32
function* throughGate(c) {
  yield* go(c, 30);
  yield* until(c, () => gateOpen(c), 0, FOREVER, 'the gate');
  yield* jump(c, 1, { hold: 8, steerUntil: 32 });
  if (c.tx < 32) yield* go(c, 32);
}
// hop (over the crate, the step, or both) until past tile x, then land
function* hopTo(c, x, max = 400) {
  const dir = x * TILE + TILE / 2 > c.cx ? 1 : -1;
  const past = () => (dir > 0 ? c.cx >= x * TILE + 8 : c.cx <= x * TILE + 24);
  let held = 0;
  for (let t = 0; t < max; t++) {
    if (past() && c.me.grounded === 1) return;
    if (c.me.grounded === 1 && held <= 0) held = 14;
    yield (past() ? 0 : dir > 0 ? IN_RIGHT : IN_LEFT) | (held-- > 0 ? 16 : 0);
    if (c.me.grounded === 1 && held < -2) held = 0;
  }
  throw new Error(`${c.me.element} could not hop to ${x} (at ${c.tx.toFixed(2)})`);
}
// stay on the fuse plate (x=5-6) against the belt, which runs left
function* holdPlate(c, pred) {
  for (let t = 0; t < 20000 && !pred(); t++) yield 6 * TILE - c.cx > 4 ? IN_RIGHT : 0;
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // over the step and the crate (the little gust carries him up over it) to the fuse plate
  yield* hopTo(c, 13);
  yield* go(c, 6);
  c.flag('onPlate');
  yield* holdPlate(c, () => c.has('turbine'));
  // behind the crate, push it off the foot plate onto the belt, and race it to the gate
  yield* go(c, 13);
  yield* hopTo(c, 16);
  yield* until(c, () => crate(c).x < 15 * TILE - 2, IN_LEFT, 300, 'pushing the crate onto the belt');
  if (process.env.LF_WAIT) yield* wait(c, +process.env.LF_WAIT);
  yield* hopTo(c, 18);
  yield* rideUp(c);
  yield* go(c, 29);
  yield* throughGate(c);
  c.flag('fireThrough');
  yield* go(c, 35);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* rideUp(c);
  yield* go(c, 29); // over the ice Water holds from below
  yield* throughGate(c); // Fire is on the plate
  yield* go(c, 38);
  c.flag('turbine');
  // let the wind (and the belts) stop so Water can push the crate back up
  yield* waitFlag(c, 'calm');
  yield* go(c, 37);
  yield* waitFlag(c, 'light');
  yield* go(c, 38); // light the fuse: gale and belts run again
  yield* waitFlag(c, 'waterThrough'); // the belt runs only while the wind does
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // hold the pool frozen from below until Fire is through
  yield* waitFlag(c, 'fireThrough');
  c.flag('calm');
  yield* until(c, () => !galeOn(c), 0, 600, 'the wind to stop');
  // fetch the crate from the end of the belt and push it back up
  yield* go(c, 18);
  yield* hopTo(c, 16);
  yield* go(c, 4);
  yield* hopTo(c, 1);
  yield* go(c, 1);
  yield* until(c, () => crate(c).x >= 13 * TILE + 8, IN_RIGHT, 900, 'pushing the crate up the belt');
  // round to the foot of the shaft, and Air lights the fuse
  yield* hopTo(c, 18);
  yield* go(c, 20, { tol: 4 });
  c.flag('light');
  yield* rideUp(c);
  yield* go(c, 29);
  yield* throughGate(c);
  c.flag('waterThrough');
  yield* go(c, 33);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'air'],
      scripts: { fire, water, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,air': {
      fire: 'Holds the plate for Air, then sends the crate down the belt and races it to the gate.',
      water: 'Holds the pool frozen from below while the others cross, then pushes the crate back up the belt and races it last.',
      air: 'Goes first, then works the wind from the turbine past the gate: on for Fire, off so Water can push, on again to light her fuse.',
    },
  },
};
