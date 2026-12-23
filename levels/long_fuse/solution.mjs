// Long Fuse — Fire + Water + Air.
import { FOREVER, IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const crate = (c) => c.ent('crate').s;
const crateTx = (c) => (crate(c).x + 16) / TILE;
const gateOpen = (c) => c.ent('gate').s.open >= 80;
const galeOn = (c) => c.ent('gale').s.on === 1;
const onGallery = (c) => c.me.grounded === 1 && c.bottom === 8 * TILE;

// ride the gale up the shaft at x=20 and step off onto the landing at x=21-22
function* rideUp(c) {
  yield* until(c, () => galeOn(c), 0, FOREVER, 'the gale');
  yield* go(c, 20, { tol: 4 });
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
// stay on the fuse plate (x=5-6) against the belt, which runs left
function* holdPlate(c, pred) {
  for (let t = 0; t < 20000 && !pred(); t++) {
    const d = 6 * TILE - c.cx; // aim at the plate's middle
    yield d > 4 ? IN_RIGHT : 0;
  }
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  c.flag('gale');
  // hop over the crate (the little gust carries Fire up over it)
  yield* jump(c, -1, { hold: 14, steerUntil: 13 });
  // 2. hold the fuse plate while Water and Air go up and through
  yield* go(c, 6);
  yield* holdPlate(c, () => c.has('turbine'));
  // 3. get behind the crate, kick it onto the belt, and run
  yield* go(c, 14);
  yield* jump(c, 1, { hold: 14, steerUntil: 16 });
  yield* go(c, 16, { tol: 4 });
  yield* until(c, () => crate(c).x < 15 * TILE - 2, IN_LEFT, 300, 'pushing the crate onto the belt');
  c.flag('lit');
  yield* rideUp(c);
  yield* go(c, 29);
  yield* throughGate(c);
  yield* go(c, 33);
  c.flag('fireHome');
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'gale');
  yield* rideUp(c);
  yield* go(c, 29);
  yield* throughGate(c);
  yield* go(c, 38);
  c.flag('pad');
  yield* waitFlag(c, 'fireHome');
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'pad');
  yield* rideUp(c);
  yield* go(c, 29);
  yield* throughGate(c);
  yield* go(c, 34);
  c.flag('turbine');
  yield* waitFlag(c, 'fireHome');
  yield* go(c, 35);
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
      fire: 'Loads the gale with the crate, holds the fuse plate for the others, then sends the crate down the belt and races it to the gate.',
      water: 'Goes up first, walks her own pool and freezes it from inside for the others.',
      air: 'Crosses on the ice and keeps the gale blowing from the turbine so the crate can be freed.',
    },
  },
};
