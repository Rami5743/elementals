// Still Air: a gale fills the only way down. Only Earth falls through it; the others go down
// only while two clocks at opposite ends of the top hall (Air's turbine, Fire's timed button in
// the lava tunnel) are running at once. Earth's scale at the bottom opens the turbine room and
// takes away the landing at the foot of the shaft, so he holds it until Air is out, then lets go.
import { IN_LEFT, IN_RIGHT, TILE, go, run, until, interact, wait, waitFlag } from '../../kit.mjs';

const galeOff = (c) => c.ent('gale').s.on === 0;
const landingIn = (c) => c.ent('landing').s.open === 0;
const g1Open = (c) => c.ent('g1').s.open >= 90;

// step off the lip into the shaft and fall to the landing
function* dropDown(c, dir) {
  yield* until(c, () => c.me.grounded === 0 && c.bottom > 8 * TILE + 8, dir, 300, 'into the shaft');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 17 * TILE - 1, 0, 600, 'the landing');
}
// wait at the lip until the gale is still and the landing is there, then drop
function* dropWhenClear(c, dir) {
  yield* until(c, () => galeOff(c) && landingIn(c), 0, 4000, 'a still gale over a landing');
  yield* dropDown(c, dir);
}
// walk into the drop hole at the end of the bottom hall and fall into the gallery
function* intoGallery(c) {
  yield* go(c, 37);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE - 1, IN_RIGHT, 200, 'the gallery');
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 18);
  yield* dropDown(c, IN_RIGHT);                 // the gale does not hold Earth
  yield* go(c, 31);                             // his gem
  yield* go(c, 34);                             // the scale: room opens, landing goes
  c.flag('scale');
  yield* waitFlag(c, 'airOut');
  yield* go(c, 32);                             // let go: room shuts, landing comes back
  yield* until(c, () => c.has('fireGallery'), 0, 2400, 'Fire into the gallery');
  yield* intoGallery(c);
  c.flag('earthGallery');
  yield* go(c, 4);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'scale');
  yield* until(c, () => g1Open(c), 0, 600, 'the turbine room door');
  yield* go(c, 33);                             // gem
  yield* go(c, 36);
  c.flag('airReady');
  yield* waitFlag(c, 'fireReady');
  yield* until(c, () => c.ent('turbine').s.on === 1, IN_RIGHT, 90, 'the turbine');
  yield* run(c, 27.5);
  c.flag('airOut');
  yield* go(c, 22);
  yield* dropWhenClear(c, IN_LEFT);
  c.flag('airDown');
  yield* go(c, 26);
  yield* intoGallery(c);
  c.flag('airGallery');
  yield* go(c, 2);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 3);                              // through the lava tunnel, gem on the way
  c.flag('fireReady');
  yield* waitFlag(c, 'airReady');
  yield* interact(c);                           // start the clock
  yield* run(c, 17.5);
  yield* go(c, 18);
  yield* dropWhenClear(c, IN_RIGHT);
  c.flag('fireDown');
  yield* go(c, 25);
  yield* until(c, () => c.has('airGallery'), 0, 1200, 'Air into the gallery');
  yield* intoGallery(c);
  c.flag('fireGallery');
  yield* go(c, 3);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 16);
  yield* until(c, () => c.has('airReady'), 0, 4000, 'Air at the turbine');
  yield* go(c, 18);
  yield* dropWhenClear(c, IN_RIGHT);
  c.flag('waterDown');
  yield* go(c, 28);                             // the freeze pad
  yield* until(c, () => c.has('earthGallery'), 0, 2400, 'Earth into the gallery');
  yield* intoGallery(c);
  yield* go(c, 5);                              // her gem over the pool
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      earth: 'Falls through the gale first, holds the turbine room open from the scale below, and lets go in time to put the landing back.',
      air: 'Spins the turbine, one of the two clocks that still the gale, and races out of the room before Earth lets go.',
      fire: 'Wades the lava tunnel and starts the other clock, then races back to the shaft.',
      water: 'Freezes the pool in the gallery that nobody else can cross.',
    },
  },
};
