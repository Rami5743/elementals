// Cold Front: the frost pad in the loft stills the gale for whoever stands on it, and freezes the
// pool at the gale's foot only for Water. Ice + wind together exist only in the thaw lag after
// Water steps off. Coming down needs still air; for Fire and Air it also needs ice.
import { IN_LEFT, IN_RIGHT, IN_INTERACT, TILE, go, until, wait, waitFlag, interact } from '../../kit.mjs';

const onSpot = (c, el) => {
  const p = c.player(el);
  return Math.abs(p.x + 11 - (17 * TILE + 16)) < 14 && p.y + 30 <= 8 * TILE && p.y + 30 > 7 * TILE;
};

// ride a gale until the feet are above `row`, then steer to tile x
function* ride(c, row, x) {
  yield* until(c, () => c.bottom < row * TILE, 0, 900, `the gale to lift ${c.me.element}`);
  yield* go(c, x);
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // 1. Up alone: the pool is water, which only she can wade, and the spot is empty so the gale blows.
  yield* go(c, 24);
  yield* ride(c, 6, 17);                       // straight onto the spot: ice below, still air
  c.flag('ice1');
  yield* waitFlag(c, 'fireAtFoot');
  yield* go(c, 18);                            // step off: wind over the ice for Fire
  yield* until(c, () => c.player('fire').y + 30 < 8 * TILE && c.player('fire').x > 25 * TILE, 0, 900, 'Fire up');
  // 2. Air holds the hall pad, which opens the forge; once Fire is back out, ice again for Air.
  yield* waitFlag(c, 'fireBack');
  yield* go(c, 17);
  c.flag('ice2');
  yield* waitFlag(c, 'airAtFoot');
  yield* go(c, 18);                            // off: Air rides
  yield* waitFlag(c, 'airUp');
  // 3. On again: Fire can come home, and come down onto ice in still air.
  yield* go(c, 17);
  c.flag('ice3');
  yield* waitFlag(c, 'fireDown');
  // 4. Hand the spot to Air (no ice now, but she needs none), then drop into her own pool.
  yield* go(c, 18);
  c.flag('swap');
  yield* until(c, () => c.ent('spot').s.on === 1, 0, 600, 'Air on the spot');
  yield* go(c, 24);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE, 0, 600, 'the bottom');
  yield* go(c, 14);                            // the hall's frost pad: ice at the exit gale's foot
  c.flag('waterDown');
  yield* until(c, () => c.has('fireAtFoot2'), 0, 1500, 'Fire at the foot');
  yield* go(c, 15);                            // off the pad: wind over the ice
  yield* until(c, () => c.player('fire').y + 30 <= 8 * TILE && c.player('fire').x > 4 * TILE, 0, 900, 'Fire in');
  yield* go(c, 14);                            // on again for Air
  c.flag('ice5');
  yield* until(c, () => c.has('airAtFoot2'), 0, 1500, 'Air at the foot');
  yield* go(c, 15);
  yield* until(c, () => c.player('air').y + 28 <= 8 * TILE && c.player('air').x > 4 * TILE, 0, 900, 'Air in');
  yield* go(c, 3);                             // her own pool: she rides last, alone
  yield* ride(c, 8.3, 5);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* waitFlag(c, 'ice1');
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 300, 'ice');
  yield* go(c, 24);
  c.flag('fireAtFoot');
  yield* ride(c, 6, 26);
  yield* until(c, () => c.ent('forge').s.open >= 4 * TILE, 0, 900, 'the forge door');
  yield* go(c, 34);
  c.flag('fireInForge');
  yield* go(c, 37);
  yield* interact(c);                          // the lever: the exit room's door
  yield* until(c, () => c.ent('forge').s.open >= 4 * TILE, 0, 1500, 'the forge door again');
  yield* go(c, 26);
  c.flag('fireBack');
  yield* waitFlag(c, 'ice3');
  yield* go(c, 25);
  yield* until(c, () => c.ent('pool').s.on === 1 && c.ent('gale').s.on === 0, 0, 600, 'ice and still air');
  yield* go(c, 24);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE, 0, 600, 'the bottom');
  yield* go(c, 15);
  c.flag('fireDown');
  yield* go(c, 7);
  yield* waitFlag(c, 'waterDown');
  yield* until(c, () => c.ent('pool2').s.on === 1, 0, 300, 'ice 2');
  yield* go(c, 3);
  c.flag('fireAtFoot2');
  yield* ride(c, 8.3, 7);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'fireAtFoot');
  yield* go(c, 14);                            // the hall pad: it holds the forge door open up in the loft
  yield* waitFlag(c, 'fireBack');
  yield* waitFlag(c, 'ice2');
  yield* until(c, () => c.ent('pool').s.on === 1 && c.player('fire').y < 12 * TILE, 0, 600, 'ice');
  yield* go(c, 24);
  c.flag('airAtFoot');
  yield* ride(c, 6, 16);
  c.flag('airUp');
  yield* waitFlag(c, 'swap');
  yield* go(c, 17);                            // the spot: still air for Water, but no ice
  yield* until(c, () => c.player('water').x < 16 * TILE, 0, 900, 'Water out of the shaft');
  yield* go(c, 11);                            // through her own mist, and down the hole
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE, 0, 600, 'the hall');
  yield* go(c, 9);
  yield* waitFlag(c, 'ice5');
  yield* until(c, () => c.ent('pool2').s.on === 1, 0, 600, 'ice 2');
  yield* go(c, 3);
  c.flag('airAtFoot2');
  yield* ride(c, 8.3, 6);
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
      water: 'The only one who makes ice: rides up first, holds the frost pad for every crossing, and comes down second.',
      fire: 'Throws the lever behind the lava; can only come down while Water herself holds the pad.',
      air: 'Goes up to be the last one in the loft: holds the pad for Water, then leaves through her own mist.',
    },
  },
};
