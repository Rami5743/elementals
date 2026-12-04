// Well Buckets: two one-tile lifts on one lever, the left one wired inverted, so whenever one is
// up the other is down. The stone has to go up the right-hand lift and Earth up the left-hand one,
// on opposite strokes; the grate in the top floor keeps the stone upstairs when its lift goes down.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, interact, jump, until, wait, waitFlag } from '../../kit.mjs';
import { pushUntilStuck } from '../_lib.mjs';

const B_TOP = 5 * TILE;       // feet of a rider on either lift at the top (flush with the top floor)
const B_LOW = 10 * TILE;      // feet of a rider on the left lift at its bottom stop

/** Earth: climb onto the left lift from the raised floor beside it (it hangs a tile up). */
function* boardLiftB(c) {
  yield* go(c, 3.6);
  yield* until(c, () => c.ent('liftB').s.d === 0, 0, 900, 'the left lift to be down');
  for (let t = 0; ; t++) {
    if (t > 240) throw new Error(`${c.me.element} never got onto the left lift (at ${c.tx.toFixed(2)})`);
    const d = 2.5 * TILE - c.cx;
    if (t > 20 && c.me.grounded && c.bottom === B_LOW && Math.abs(d) < 2 && Math.abs(c.me.vx) < 0.5) break;
    yield (t < 14 ? IN_JUMP : 0) | (Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT);
  }
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // 1. Stand on the left lift (down at the start): the plate at rider height opens Water's hatch.
  yield* boardLiftB(c);
  c.flag('hatch_held');
  yield* waitFlag(c, 'water_in');
  // 2. Step off (the hatch shuts on Water) and push the stone up to the guard door.
  yield* go(c, 8);
  yield* go(c, 9);
  yield* pushUntilStuck(c, 'stone', IN_RIGHT);
  c.flag('stone_at_guard');
  // 3. Water throws the lever: the right lift comes down, the guard opens. Load the stone.
  yield* until(c, () => c.ent('guard').s.open >= 32, 0, 1500, 'the guard to open');
  yield* until(c, () => c.ent('liftA').s.d === 0, 0, 1500, 'the right lift to be down');
  yield* pushUntilStuck(c, 'stone', IN_RIGHT);
  c.flag('stone_loaded');
  yield* wait(c, 150);
  yield* go(c, 19);
  // 4. The lever again: the stone goes up, the left lift comes down. Back to it, and aboard.
  yield* until(c, () => c.ent('stone').s.y < 8 * TILE, 0, 1500, 'the stone to go up');
  yield* go(c, 9.5);
  yield* jump(c, -1, { steerUntil: 8 });
  yield* boardLiftB(c);
  c.flag('earth_aboard');
  // 5. The third throw takes Earth up and the stone's lift down: the stone stays on its grate.
  yield* until(c, () => c.bottom === B_TOP && c.me.grounded, 0, 1500, 'Earth to reach the top');
  yield* go(c, 21);
  yield* until(c, () => c.ent('scale').s.on === 1, IN_RIGHT, 1500, 'the stone onto the scale');
  yield* until(c, () => c.ent('home').s.open >= 96, 0, 600, 'the home door');
  yield* go(c, 35);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* until(c, () => c.ent('hatch').s.open >= 32, 0, 1500, 'the hatch to open');
  yield* go(c, 6);
  yield* until(c, () => c.bottom === 13 * TILE && c.me.grounded, 0, 120, 'Water to land in the gallery');
  yield* go(c, 4);                                  // her gem
  yield* go(c, 1.5);
  c.flag('water_in');
  yield* waitFlag(c, 'stone_at_guard');
  yield* interact(c);                               // right lift down, left lift up, guard open
  yield* waitFlag(c, 'stone_loaded');
  yield* interact(c);                               // stone up, left lift down
  yield* waitFlag(c, 'earth_aboard');
  yield* interact(c);                               // Earth up, the empty right lift down
  yield* until(c, () => c.ent('scale').s.on === 1 && c.ent('hatch').s.open >= 32, 0, 3000, 'the stone to free the hatch');
  yield* go(c, 6);
  yield* jump(c, 1, { delay: 14, steerUntil: 7 });
  yield* go(c, 11);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['earth', 'water'],
      scripts: { earth, water },
      shortcuts: [],
    },
  ],
  roles: {
    'earth,water': {
      earth: 'Loads the stone onto the right-hand lift and rides the left-hand one up on the opposite stroke to push it onto the scale.',
      water: 'Shut in the gallery with the lever, she times the three throws that send the stone up, bring the left lift down for Earth, and take Earth up.',
    },
  },
};
