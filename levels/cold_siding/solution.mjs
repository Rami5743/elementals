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

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['water', 'earth', 'air'],
      scripts: { water, earth, air },
      shortcuts: [],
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
