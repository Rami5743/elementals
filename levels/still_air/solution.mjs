// Still Air: a gale fills the only way down. Only Earth falls through it; the others go down
// only while two clocks at opposite ends of the top hall (Air's turbine, Fire's timed button in
// the lava tunnel) are running at once.
import { IN_LEFT, IN_RIGHT, IN_DOWN, IN_JUMP, TILE, go, run, until, interact, wait, waitFlag } from '../../kit.mjs';

const galeOff = (c) => c.ent('gale').s.on === 0;
const landed = (c) => c.me.grounded === 1 && c.bottom >= 19 * TILE - 1;

// step into the shaft and fall to the bottom hall
function* dropDown(c, from) {
  const dir = from < 19 ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => c.me.grounded === 0 && c.bottom > 9 * TILE + 8, dir, 300, 'into the shaft');
  yield* until(c, () => landed(c), 0, 600, 'the bottom of the shaft');
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 18);
  yield* dropDown(c, 18);                       // the gale does not hold Earth
  yield* go(c, 6);                              // his gem
  yield* go(c, 3);                              // the scale: the turbine room opens
  c.flag('scale');
  yield* until(c, () => c.has('airDown'), 0, 4000, 'Air to come down');
  yield* until(c, () => c.has('waterCrossing'), 0, 4000, 'Water to start across');
  yield* go(c, 34); // home, last into the corridor
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'scale');
  yield* until(c, () => c.ent('g1').s.open >= 90, 0, 600, 'the turbine room door');
  yield* go(c, 33);                             // gem on the way
  yield* go(c, 35);
  c.flag('airReady');
  yield* waitFlag(c, 'fireReady');
  yield* until(c, () => c.ent('turbine').s.on === 1, IN_RIGHT, 90, 'the turbine');   // spin it
  yield* run(c, 21);
  yield* dropDown(c, 21);
  c.flag('airDown');
  yield* go(c, 24);
  yield* until(c, () => c.has('waterCrossing'), 0, 4000, 'Water');
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 3);                              // through the lava tunnel, gem on the way
  c.flag('fireReady');
  yield* waitFlag(c, 'airReady');
  yield* interact(c);                           // start the clock
  yield* run(c, 18);
  yield* dropDown(c, 18);
  yield* go(c, 23);
  yield* until(c, () => c.has('waterCrossing'), 0, 4000, 'Water');
  yield* until(c, () => c.player('air').x > c.me.x + 3 * TILE, 0, 600, 'Air ahead');
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 17);
  yield* until(c, () => galeOff(c), 0, 4000, 'the gale to still');
  yield* dropDown(c, 17);
  yield* go(c, 12);                             // the freeze pad
  yield* until(c, () => c.has('airDown'), 0, 1200, 'Air');
  yield* wait(c, 20);
  c.flag('waterCrossing');
  yield* until(c, () => c.player('fire').x > 30 * TILE, 0, 900, 'Fire into the corridor');
  yield* go(c, 35);                             // swims the pool, gem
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
      earth: 'Falls through the gale first and holds the turbine room open from below.',
      air: 'Spins the turbine, one of the two clocks that still the gale.',
      fire: 'Wades the lava tunnel and starts the other clock.',
      water: 'Freezes the pool in the last corridor for everyone else.',
    },
  },
};
