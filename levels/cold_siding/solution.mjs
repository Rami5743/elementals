// Cold Siding — Water + Earth + Air.
//
// The stone corks the tunnel and, standing on the post, holds the loft door and the gallery door
// open. Air flies Water over the gallery to the loft; Water freezes the pool; Earth pushes the stone
// over the ice to its berth, which shuts Water in. Air touches the turbine at the tunnel's west end
// (the loft door opens for 8 s) and walks back over the ice; only then does Water step off her pad.
import { FOREVER, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';
import { climbAboard } from '../_lib.mjs';

const T = TILE;
const stone = (c) => c.ent('stone').s;
const iceOn = (c) => c.ent('ice').s.on === 1;
const open = (c, id, px = 64) => c.ent(id).s.open >= px;

// hop (over the stone, the step, the sludge) until past tile x, then land
export function* hopTo(c, x, max = 400) {
  const dir = x * T + T / 2 > c.cx ? 1 : -1;
  const past = () => (dir > 0 ? c.cx >= x * T + 8 : c.cx <= x * T + 24);
  let held = 0;
  for (let t = 0; t < max; t++) {
    if (past() && c.me.grounded === 1) return;
    if (c.me.grounded === 1 && held <= 0) held = 14;
    yield (past() ? 0 : dir > 0 ? IN_RIGHT : IN_LEFT) | (held-- > 0 ? IN_JUMP : 0);
    if (c.me.grounded === 1 && held < -2) held = 0;
  }
  throw new Error(`${c.me.element} could not hop to ${x} (at ${c.tx.toFixed(2)})`);
}

// Air, with or without Water on her head: up the thermal at x=1 and onto the gallery
export function* flyUp(c) {
  yield* until(c, () => c.cx < 1.7 * T, IN_LEFT, 300, 'into the thermal');
  yield* until(c, () => c.bottom <= 5 * T, 0, 900, 'rising in the thermal');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 6 * T, IN_RIGHT, 300, 'onto the gallery');
}

/** @type {import('../../kit.mjs').Script} */
export const air = function* (c) {
  yield* go(c, 3);
  c.flag('airReady');
  yield* waitFlag(c, 'waterAboard');
  yield* flyUp(c);
  yield* go(c, 32);
  c.flag('ferried');
  yield* waitFlag(c, 'waterOff');
  // back west over the gallery while the stone still holds its door, and down the drop
  yield* go(c, 3);
  yield* until(c, () => c.cx <= 2.6 * T, IN_LEFT, 120, 'over the west drop');
  for (let t = 0; !(c.me.grounded === 1 && c.bottom === 20 * T); t++) {
    if (t > 400) throw new Error('air never got down the west drop');
    const d = 2.5 * T - c.cx;
    yield Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
  yield* go(c, 5);
  yield* jump(c, 0); // her gem, high in the west hall
  c.flag('airWest');
  yield* waitFlag(c, 'stoneHome');
  yield* go(c, 10); // the turbine: the loft door opens for 8 s
  c.flag('released');
  yield* go(c, 22);
  c.flag('airAcross');
  yield* go(c, 23);
  yield* hopTo(c, 26);
  yield* until(c, () => open(c, 'homeGate', 96), 0, 300, 'the home gate');
  yield* go(c, 29);
  yield* hopTo(c, 31);
  yield* go(c, 31);
};

/** @type {import('../../kit.mjs').Script} */
export const water = function* (c) {
  yield* waitFlag(c, 'airReady');
  yield* climbAboard(c, 'air');
  c.flag('waterAboard');
  yield* waitFlag(c, 'ferried');
  // off Air's head into the east drop
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * T, IN_RIGHT, 300, 'down the east drop');
  c.flag('waterOff');
  yield* go(c, 37); // through the loft door (the stone holds it)
  yield* jump(c, 0); // her gem, under the loft roof
  yield* go(c, 38); // onto the pad
  yield* waitFlag(c, 'airAcross'); // the door opened a while ago: wait for Air to be over the ice
  yield* go(c, 33);
};

/** @type {import('../../kit.mjs').Script} */
export const earth = function* (c) {
  yield* until(c, () => iceOn(c), 0, FOREVER, 'the ice');
  yield* waitFlag(c, 'airWest');
  yield* go(c, 8);
  yield* until(c, () => stone(c).x >= 25 * T, IN_RIGHT, 1200, 'pushing the stone onto its berth');
  c.flag('stoneHome');
  yield* hopTo(c, 26);
  yield* go(c, 27);
  yield* jump(c, 0); // his gem, over the antechamber
  yield* until(c, () => open(c, 'homeGate', 96), 0, 300, 'the home gate');
  yield* go(c, 29);
  yield* hopTo(c, 31);
  yield* go(c, 32);
};


// ---- cheats that must not work ------------------------------------------------------------------
const loftOpen = (c) => c.ent('loftGate').s.open >= 64;
// Air's ferry, then she drops into the east hall instead of going back west
function* airFerryThenEast(c) {
  yield* go(c, 3);
  c.flag('airReady');
  yield* waitFlag(c, 'waterAboard');
  yield* flyUp(c);
  yield* go(c, 32);
  c.flag('ferried');
  yield* waitFlag(c, 'waterOff');
  yield* until(c, () => c.cx >= 33.2 * T, IN_RIGHT, 120, 'over the east drop');
  for (let t = 0; !(c.me.grounded === 1 && c.bottom === 19 * T); t++) {
    if (t > 400) throw new Error('air never got down the east drop');
    const d = 33.4 * T - c.cx;
    yield Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
}
// Water rides over, drops, walks onto her pad, and walks out the moment the loft door opens
function* waterOutAtOnce(c) {
  yield* waitFlag(c, 'airReady');
  yield* climbAboard(c, 'air');
  c.flag('waterAboard');
  yield* waitFlag(c, 'ferried');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * T, IN_RIGHT, 300, 'down the east drop');
  c.flag('waterOff');
  yield* go(c, 38);
  yield* until(c, () => c.has('stoneHome'), 0, FOREVER, 'the stone home');
  yield* until(c, () => loftOpen(c), 0, FOREVER, 'the loft door');
  yield* go(c, 33);
}
// 1. Earth frees Water by walking back over her ice to the post, then races home.
const earthFreesHerFromThePost = function* (c) {
  yield* until(c, () => iceOn(c), 0, FOREVER, 'the ice');
  yield* go(c, 8);
  yield* until(c, () => stone(c).x >= 25 * T, IN_RIGHT, 1200, 'pushing the stone onto its berth');
  c.flag('stoneHome');
  yield* go(c, 9); // back over the ice, onto the post: the loft door opens
  yield* until(c, () => c.player('water').x < 34 * T, 0, 1200, 'Water out of the loft');
  yield* go(c, 24); // and home before the ice goes
  yield* hopTo(c, 26);
  yield* go(c, 29);
  yield* hopTo(c, 31);
  yield* go(c, 32);
};
const airHomeAfterThePush = function* (c) {
  yield* airFerryThenEast(c);
  c.flag('airWest'); // (only so Earth's script starts pushing)
  yield* go(c, 31);
};
// 2. Water walks out the moment Air's turbine opens her door; Air then crosses.
// (uses the intended Air and Earth, and waterOutAtOnce)
// 3. Air stands in the loft doorway as the stone leaves its post, so the door rests on her head.
const airPropsTheLoftDoor = function* (c) {
  yield* airFerryThenEast(c);
  yield* until(c, () => c.cx >= 35.3 * T && c.me.grounded === 1, IN_RIGHT, 300, 'into the loft doorway');
  yield* go(c, 35);
  c.flag('airWest'); // (only so Earth's script starts pushing)
  yield* until(c, () => c.has('stoneHome'), 0, FOREVER, 'the stone home');
  yield* wait(c, 600);
  yield* go(c, 31);
};
const waterSqueezesOut = function* (c) {
  yield* waitFlag(c, 'airReady');
  yield* climbAboard(c, 'air');
  c.flag('waterAboard');
  yield* waitFlag(c, 'ferried');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * T, IN_RIGHT, 300, 'down the east drop');
  c.flag('waterOff');
  yield* go(c, 38);
  yield* until(c, () => c.has('stoneHome'), 0, FOREVER, 'the stone home');
  yield* go(c, 33);
};
// 4. Water steps off her pad as soon as Earth starts pushing, and the push lives on leftover ice.
const waterStepsOffEarly = function* (c) {
  yield* waitFlag(c, 'airReady');
  yield* climbAboard(c, 'air');
  c.flag('waterAboard');
  yield* waitFlag(c, 'ferried');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * T, IN_RIGHT, 300, 'down the east drop');
  c.flag('waterOff');
  yield* go(c, 38);
  yield* until(c, () => stone(c).x > 9 * T + 2, 0, FOREVER, 'the push to start');
  yield* go(c, 33);
};
// 5. Air spins the turbine and goes home the high way, so nobody needs the ice afterwards.
const airHomeOverTheGallery = function* (c) {
  yield* go(c, 3);
  c.flag('airReady');
  yield* waitFlag(c, 'waterAboard');
  yield* flyUp(c);
  yield* go(c, 32);
  c.flag('ferried');
  yield* waitFlag(c, 'waterOff');
  yield* go(c, 3);
  yield* until(c, () => c.cx <= 2.6 * T, IN_LEFT, 120, 'over the west drop');
  for (let t = 0; !(c.me.grounded === 1 && c.bottom === 20 * T); t++) {
    if (t > 400) throw new Error('air never got down the west drop');
    const d = 2.5 * T - c.cx;
    yield Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
  c.flag('airWest');
  yield* waitFlag(c, 'stoneHome');
  yield* go(c, 10); // the turbine
  yield* go(c, 3);
  yield* flyUp(c);
  yield* go(c, 32); // the gallery door shut when the stone left its post
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['water', 'earth', 'air'],
      scripts: { water, earth, air },
      shortcuts: [
        { name: 'Earth frees Water from his post and races the thaw home', scripts: { water: waterOutAtOnce, earth: earthFreesHerFromThePost, air: airHomeAfterThePush } },
        { name: 'Water walks out the moment the turbine opens her door', scripts: { water: waterOutAtOnce, earth, air } },
        { name: 'Air props the loft door with her head as the stone leaves', scripts: { water: waterSqueezesOut, earth, air: airPropsTheLoftDoor } },
        { name: 'Water steps off her pad as the push starts', scripts: { water: waterStepsOffEarly, earth, air } },
        { name: 'Air spins the turbine and flies home over the gallery', scripts: { water: waterOutAtOnce, earth, air: airHomeOverTheGallery } },
      ],
    },
  ],
  roles: {
    'water,earth,air': {
      water: 'Freezes the pool from a loft the stone holds open, and stays on her pad after it opens again.',
      earth: 'Pushes the stone off its post, over the ice, onto its berth.',
      air: 'Flies Water over the gallery, and lets her out with the turbine from the far side of her ice.',
    },
  },
};
