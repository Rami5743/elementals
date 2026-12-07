// Sent Up — both start in the loft, the doors are downstairs, and the lift goes down only while
// its seat (a plate over a one-tile lava pocket at the top of the shaft) is held. Only Fire, in
// his own lava, or the crate, floating on it, can hold the seat. So Fire sends Water down, Water
// fetches the crate from beyond her pool and sends it UP, and the crate sends Fire down.
import { IN_LEFT, IN_RIGHT, TILE, go, jump, leap, until, wait, waitFlag } from '../../kit.mjs';

const TOP = 7 * TILE;
const BOTTOM = 19 * TILE;
const liftY = (c) => c.ent('lift').s.y;
const crateCx = (c) => c.ent('crate').s.x + 14;
const seatOn = (c) => c.ent('seat').s.on === 1;
const downstairs = (c) => c.me.grounded === 1 && c.bottom >= BOTTOM - 2;

/** Fire: the gem, the seat until the crate is aboard below, then the crate onto the seat. */
const fire = function* (c) {
  yield* go(c, 8); // the gem at the far end of the loft
  yield* jump(c, 0, { hold: 20 });
  yield* go(c, 17.6); // beside the seat, till Water is aboard
  yield* waitFlag(c, 'aboard');
  yield* go(c, 19); // into the lava pocket: the seat
  c.flag('seated');
  yield* waitFlag(c, 'loaded');
  yield* go(c, 17.5); // off the seat: the lift brings the crate up
  yield* until(c, () => liftY(c) <= TOP, 0, 900, 'the lift to come up');
  yield* wait(c, 10);
  yield* go(c, 18.6);
  yield* leap(c, 20.5); // up onto the crate
  yield* go(c, 21.6, { noHop: true }); // and down off its far side
  yield* until(c, () => seatOn(c), IN_LEFT, 600, 'the crate to land on the seat');
  yield* until(c, () => downstairs(c), 0, 900, 'riding down');
  yield* go(c, 30);
  yield* until(c, () => false, 0, 1200, 'home');
};

/** Water: down first, then over her pool for the crate, and the crate onto the lift. */
const water = function* (c) {
  yield* until(c, () => c.player('fire').x < 19 * TILE, 0, 900, 'Fire to cross the shaft');
  yield* go(c, 21); // onto the lift
  c.flag('aboard');
  yield* until(c, () => downstairs(c), 0, 900, 'riding down');
  yield* go(c, 6.6); // over the pool to the crate
  yield* leap(c, 3); // over it
  yield* go(c, 2); // her gem
  yield* jump(c, 0, { hold: 20 });
  yield* go(c, 3.5);
  yield* until(c, () => crateCx(c) >= 20.5 * TILE, IN_RIGHT, 1500, 'ferrying the crate onto the lift');
  yield* go(c, 18.5);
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
      fire: 'Sits in the lava to send the lift down, then puts the crate on the seat in his place.',
      water: 'Rides down, ferries the crate over her pool and loads it so that the lift takes it up to Fire.',
    },
  },
};
