// Sent Up — Fire is upstairs, the doors are downstairs, and the lift goes down only while its
// seat (a plate over a one-tile lava pocket at the top of the shaft) is held. Only Fire or the
// crate can hold the seat, so the crate has to be ferried over Water's pool and sent UP.
import { IN_LEFT, IN_RIGHT, TILE, go, jump, leap, until, wait, waitFlag } from '../../kit.mjs';

const TOP = 7 * TILE;
const BOTTOM = 20 * TILE;
const liftY = (c) => c.ent('lift').s.y;
const crateCx = (c) => c.ent('crate').s.x + 14;
const seatOn = (c) => c.ent('seat').s.on === 1;

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 8); // the gem over the far end of the loft
  yield* jump(c, 0, { hold: 20 });
  yield* go(c, 19); // into the lava pocket: the seat
  c.flag('seated');
  yield* waitFlag(c, 'loaded');
  yield* go(c, 17.5); // off the seat: the lift brings the crate up
  yield* until(c, () => liftY(c) <= TOP, 0, 900, 'the lift to come up');
  yield* wait(c, 10);
  yield* leap(c, 23); // over the crate, to its far side
  yield* until(c, () => seatOn(c), IN_LEFT, 600, 'the crate to land on the seat');
  // the lift is held down for good now: ride it or drop down the open shaft
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= BOTTOM, c.tx < 20.4 ? IN_RIGHT : 0, 900, 'reaching the bottom');
  yield* go(c, 30);
  yield* until(c, () => false, 0, 1200, 'home');
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // push the crate into the pool: it floats, and only Water can walk out after it
  yield* until(c, () => crateCx(c) >= 11 * TILE + 16, IN_RIGHT, 1200, 'floating the crate out');
  yield* go(c, 10.2, { tol: 3 }); // step back off the crate's heels
  yield* jump(c, 0, { hold: 20 }); // her gem hangs over the pool
  yield* until(c, () => crateCx(c) >= 18.6 * TILE, IN_RIGHT, 1200, 'ferrying the crate over the pool');
  yield* waitFlag(c, 'seated');
  yield* until(c, () => liftY(c) >= BOTTOM, 0, 900, 'the lift to come down');
  yield* until(c, () => crateCx(c) >= 20.5 * TILE, IN_RIGHT, 900, 'loading the crate');
  yield* go(c, 17.5);
  c.flag('loaded');
  yield* until(c, () => liftY(c) <= BOTTOM - 3 * TILE, 0, 900, 'the lift to leave');
  yield* go(c, 36, { noHop: true });
  yield* until(c, () => false, 0, 3000, 'home');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water': {
      fire: 'Holds the seat to call the lift down, then sends the crate onto the seat in his place.',
      water: 'Ferries the crate over her pool and loads it on the lift so that it goes up to Fire.',
    },
  },
};
