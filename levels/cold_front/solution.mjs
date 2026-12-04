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
  yield* go(c, 20);
  yield* ride(c, 6, 17);                       // straight onto the spot: ice below, still air
  c.flag('ice1');
  yield* waitFlag(c, 'fireAtFoot');
  yield* go(c, 18);                            // step off: wind over the ice for Fire
  yield* until(c, () => c.player('fire').y + 30 < 8 * TILE && c.player('fire').x > 21 * TILE, 0, 900, 'Fire up');
  // 2. Back on: ice again for Air, and the forge door opens for Fire.
  yield* go(c, 17);
  c.flag('ice2');
  yield* waitFlag(c, 'airAtFoot');
  yield* waitFlag(c, 'fireInForge');
  yield* go(c, 18);                            // off: Air rides, and the forge shuts on Fire
  yield* waitFlag(c, 'airUp');
  // 3. On again: Fire can come home, and come down onto ice in still air.
  yield* go(c, 17);
  c.flag('ice3');
  yield* waitFlag(c, 'fireDown');
  // 4. Hand the spot to Air (no ice now, but she needs none), then drop into her own pool.
  yield* go(c, 18);
  c.flag('swap');
  yield* until(c, () => c.ent('spot').s.on === 1, 0, 600, 'Air on the spot');
  yield* go(c, 20);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE, 0, 600, 'the bottom');
  yield* go(c, 8);                             // the hall's frost pad
  c.flag('waterDown');
  yield* until(c, () => c.player('fire').x < 4 * TILE && c.player('air').x < 4 * TILE + 4, 0, 1500, 'both at the foot');
  yield* go(c, 9);                             // off the pad: wind over the ice
  yield* until(c, () => c.player('air').y + 30 <= 8 * TILE && c.player('air').x > 4 * TILE, 0, 900, 'Air in');
  yield* go(c, 3);
  yield* ride(c, 8.3, 5);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* waitFlag(c, 'ice1');
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 300, 'ice');
  yield* go(c, 20);
  c.flag('fireAtFoot');
  yield* ride(c, 6, 22);
  yield* until(c, () => c.ent('forge').s.open >= 4 * TILE, 0, 900, 'the forge door');
  yield* go(c, 32);
  c.flag('fireInForge');
  yield* go(c, 36);
  yield* interact(c);                          // the lever: the exit room's door
  yield* until(c, () => c.ent('forge').s.open >= 4 * TILE && c.has('ice3'), 0, 1500, 'the forge door again');
  yield* go(c, 21);
  yield* until(c, () => c.ent('pool').s.on === 1 && c.ent('gale').s.on === 0, 0, 600, 'ice and still air');
  yield* go(c, 20);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE, 0, 600, 'the bottom');
  yield* go(c, 15);
  c.flag('fireDown');
  yield* go(c, 7);
  yield* waitFlag(c, 'waterDown');
  yield* until(c, () => c.ent('pool2').s.on === 1, 0, 300, 'ice 2');
  yield* go(c, 2);
  yield* ride(c, 8.3, 7);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'ice2');
  yield* until(c, () => c.ent('pool').s.on === 1 && c.player('fire').y < 12 * TILE, 0, 600, 'ice');
  yield* go(c, 20);
  c.flag('airAtFoot');
  yield* ride(c, 6, 16);
  c.flag('airUp');
  yield* waitFlag(c, 'swap');
  yield* go(c, 17);                            // the spot: still air for Water, but no ice
  yield* until(c, () => c.player('water').x < 16 * TILE, 0, 900, 'Water out of the shaft');
  yield* go(c, 11);                            // through her own mist, and down the hole
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE, 0, 600, 'the hall');
  yield* until(c, () => c.ent('pool2').s.on === 1, 0, 600, 'ice 2');
  yield* go(c, 3);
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
