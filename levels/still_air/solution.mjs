// Still Air: a gale fills the only way down. Only Earth falls through it; the others go down
// only while two clocks at opposite ends of the top hall (Air's turbine, Fire's timed button in
// the lava tunnel) are running at once. Earth's scale at the bottom opens the turbine room and
// takes away the landing at the foot of the shaft, so he holds it until Air is out, then lets go.
import { IN_LEFT, IN_RIGHT, IN_DOWN, IN_JUMP, TILE, go, run, until, interact, wait, waitFlag } from '../../kit.mjs';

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
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 18 * TILE - 1, IN_RIGHT, 200, 'the ledge in the hole');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE - 1, IN_DOWN, 200, 'the gallery');
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 18);
  yield* dropDown(c, IN_RIGHT);                 // the gale does not hold Earth
  yield* intoGallery(c);
  yield* go(c, 30);                             // his gem
  yield* go(c, 22);                             // the scale: room opens, landing goes
  c.flag('scale');
  yield* waitFlag(c, 'airOut');
  yield* go(c, 20.6);                           // let go: room shuts, landing comes back
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 2400, 'the pool to freeze');
  c.flag('earthGo');
  yield* go(c, 2);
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
  yield* go(c, 30);
  yield* waitFlag(c, 'earthGo');
  yield* intoGallery(c);
  c.flag('airGallery');
  yield* go(c, 3);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 3);                              // through the lava tunnel, gem on the way
  c.flag('fireReady');
  yield* waitFlag(c, 'airReady');
  yield* interact(c);                           // start the clock
  yield* go(c, 18);                             // hopping Water on the way
  yield* dropWhenClear(c, IN_RIGHT);
  c.flag('fireDown');
  yield* go(c, 28);
  yield* until(c, () => c.has('airGallery') && c.player('air').x < 34 * TILE, 0, 2400, 'Air into the gallery');
  yield* intoGallery(c);
  c.flag('fireGallery');
  yield* go(c, 4);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 14);
  yield* until(c, () => c.has('fireDown') && c.has('airDown'), 0, 4000, 'Fire and Air down');
  yield* until(c, () => c.player('fire').x > 21.5 * TILE && c.player('air').x > 21.5 * TILE, 0, 600, 'the foot clear');
  yield* go(c, 18);
  yield* dropWhenClear(c, IN_RIGHT);            // last one down
  c.flag('waterDown');
  yield* go(c, 20);                             // and stay at the foot: the gale comes back
  yield* until(c, () => c.bottom < 13 * TILE - 2, 0, 900, 'the gale to lift her');
  yield* until(c, () => c.tx > 21.6, IN_RIGHT, 120, 'into the alcove');
  yield* go(c, 22);                             // the freeze pad
  yield* wait(c, 10);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 17 * TILE - 1, IN_RIGHT, 300, 'down into the hall');
  yield* go(c, 25);
  yield* until(c, () => c.has('fireGallery') && c.player('fire').x < 34 * TILE, 0, 2400, 'Fire into the gallery');
  yield* intoGallery(c);
  yield* go(c, 5);                              // her gem over the pool
};

// ---- Shortcuts that must fail ----

// 1. One clock is enough: Fire never presses his button and waits at the lip instead.
/** @type {import('../../kit.mjs').Script} */
const fireSkipsTheClock = function* (c) {
  yield* go(c, 12);
  c.flag('fireReady');
  yield* dropWhenClear(c, IN_RIGHT);
  c.flag('fireDown');
  yield* go(c, 28);
  yield* until(c, () => c.has('airGallery') && c.player('air').x < 34 * TILE, 0, 2400, 'Air into the gallery');
  yield* intoGallery(c);
  c.flag('fireGallery');
  yield* go(c, 4);
};

// 2. Water rides down the shaft standing on Earth's head.
/** @type {import('../../kit.mjs').Script} */
const earthCarriesWater = function* (c) {
  yield* go(c, 18);
  yield* waitFlag(c, 'onHead');
  yield* dropDown(c, IN_RIGHT);
  yield* intoGallery(c);
  yield* go(c, 30);
  yield* go(c, 22);
  c.flag('scale');
  yield* waitFlag(c, 'airOut');
  yield* go(c, 20.6);
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 2400, 'the pool to freeze');
  c.flag('earthGo');
  yield* go(c, 2);
};
/** @type {import('../../kit.mjs').Script} */
const waterRidesEarth = function* (c) {
  yield* go(c, 16.5);
  yield* until(c, () => c.player('earth').grounded === 1 && Math.abs(c.player('earth').x + 13 - 18.5 * TILE) < 6, 0, 300, 'Earth at the lip');
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT | IN_JUMP, 30, 'a jump');
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 120, "Earth's head");
  c.flag('onHead');
  // keep over Earth all the way down
  for (let t = 0; t < 600 && c.bottom < 16 * TILE; t++) {
    const ex = c.player('earth').x + 13;
    yield c.cx < ex - 3 ? IN_RIGHT : c.cx > ex + 3 ? IN_LEFT : 0;
  }
  if (c.bottom < 16 * TILE) throw new Error(`water never got down the shaft (at y=${(c.bottom / TILE).toFixed(1)})`);
  c.flag('waterDown');
  yield* go(c, 22);
};

// 3. Air needs no landing: Earth keeps the scale (and the room) held, and Air steers out of the
//    shaft into the passage on her way down, over the empty pit.
/** @type {import('../../kit.mjs').Script} */
const earthNeverLetsGo = function* (c) {
  yield* go(c, 18);
  yield* dropDown(c, IN_RIGHT);
  yield* intoGallery(c);
  yield* go(c, 30);
  yield* go(c, 22);
  c.flag('scale');
  yield* waitFlag(c, 'airHall');
  yield* go(c, 20.6);
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 2400, 'the pool to freeze');
  c.flag('earthGo');
  yield* go(c, 2);
};
/** @type {import('../../kit.mjs').Script} */
const airGlidesOut = function* (c) {
  yield* waitFlag(c, 'scale');
  yield* until(c, () => g1Open(c), 0, 600, 'the turbine room door');
  yield* go(c, 33);
  yield* go(c, 36);
  c.flag('airReady');
  yield* waitFlag(c, 'fireReady');
  yield* until(c, () => c.ent('turbine').s.on === 1, IN_RIGHT, 90, 'the turbine');
  yield* run(c, 22);
  yield* until(c, () => galeOff(c), 0, 600, 'the gale to still');
  yield* until(c, () => c.me.grounded === 0, IN_LEFT, 60, 'into the shaft');
  for (let t = 0; t < 600 && !(c.me.grounded === 1 || c.me.dead); t++) {
    yield c.bottom > 15 * TILE ? IN_RIGHT : c.tx > 20.2 ? IN_LEFT : 0;
  }
  if (c.me.dead || c.tx < 23) throw new Error(`air did not get out of the shaft (x=${c.tx.toFixed(1)}, dead=${c.me.dead})`);
  c.flag('airHall');
  c.flag('airOut');
  c.flag('airDown');
  yield* go(c, 30);
  yield* waitFlag(c, 'earthGo');
  yield* intoGallery(c);
  c.flag('airGallery');
  yield* go(c, 3);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'one clock is enough (Fire never presses his button)', scripts: { fire: fireSkipsTheClock, water, earth, air }, maxTicks: 4000 },
        { name: "Water rides down the gale on Earth's head", scripts: { fire, water: waterRidesEarth, earth: earthCarriesWater, air }, maxTicks: 4000 },
        { name: 'Air glides out over the empty pit while Earth keeps the scale', scripts: { fire, water, earth: earthNeverLetsGo, air: airGlidesOut }, maxTicks: 4000 },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      earth: 'Falls through the gale first, holds the turbine room open from the scale below, and lets go in time to put the landing back.',
      air: 'Spins the turbine, one of the two clocks that still the gale, and races out of the room before Earth lets go.',
      fire: 'Wades the lava tunnel and starts the other clock, then races back to the shaft.',
      water: 'Goes down last, then rides the returning gale up to the freeze pad in the alcove, and freezes the pool in the gallery that nobody else can cross.',
    },
  },
};
