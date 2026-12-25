// Snuffer: solution scripts (see docs/SOLUTIONS.md).
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';
import { climbOnto, rideAlong } from '../_lib.mjs';

const gone = (c, id) => c.ent(id).s.gone === 1;
const open = (c, id) => c.ent(id).s.open >= 60;
const stoneX = (c) => c.ent('stone').s.x / TILE;
const waterBelow = (c) => c.player('water').y > 15 * TILE;

/** Air jumps off the edge and glides, a rider or not, until she lands past tile `x`. */
export function* glideTo(c, x, dir = 1, max = 600) {
  for (let t = 0; t < max; t++) {
    const past = dir > 0 ? c.tx >= x : c.tx <= x;
    if (t > 4 && c.me.grounded === 1 && past) return;
    yield (past ? 0 : dir > 0 ? IN_RIGHT : IN_LEFT) | IN_JUMP;
  }
  throw new Error(`air could not glide to ${x} (at ${c.tx.toFixed(1)})`);
}

/** Earth fetches the stone off Water's door and parks it on the bridge's plate. */
export function* earthParks(c) {
  yield* go(c, 25.5);                                    // over the bridge, up to the stone
  yield* jump(c, 1, { steerUntil: 28.6 });               // over it
  yield* go(c, 29);
  yield* jump(c, 0);                                     // gem
  yield* until(c, () => stoneX(c) <= 18.6, IN_LEFT, 900, 'the stone onto the bridge plate');
  yield* go(c, 24);                                      // and onto the far plate himself
  c.flag('earthSet');
}

export const earth = function* (c) {
  yield* earthParks(c);
  yield* until(c, () => open(c, 'gate'), 0, 3000, 'the gate');
  yield* go(c, 33);
};

export const fire = function* (c) {
  yield* waitFlag(c, 'earthSet');
  yield* go(c, 2);                                       // into the lava pocket, onto the plate
  yield* until(c, () => waterBelow(c), 0, 3000, 'Water through the window');
  yield* go(c, 14.5);
  yield* jump(c, 0);                                     // gem, while Air comes
  yield* until(c, () => c.has('airAtEdge'), 0, 1200, 'Air at the edge');
  yield* climbOnto(c, 'air');
  c.flag('fireAboard');
  yield* rideAlong(c, 'air', () => c.has('airLanded'));
  yield* go(c, 35);
};

export const air = function* (c) {
  yield* until(c, () => gone(c, 'pillar') && waterBelow(c), 0, 3000, 'the bridge to go out');
  yield* until(c, () => c.player('fire').x > 10 * TILE, 0, 600, 'Fire past');
  yield* go(c, 16);
  c.flag('airAtEdge');
  yield* waitFlag(c, 'fireAboard');
  yield* wait(c, 10);
  yield* glideTo(c, 23);
  c.flag('airLanded');
  yield* wait(c, 30);
  yield* go(c, 29);
  yield* jump(c, 0);                                     // gem
  yield* go(c, 37);
};

export const water = function* (c) {
  yield* until(c, () => open(c, 'window'), 0, 3000, 'the window');
  yield* until(c, () => gone(c, 'pillar'), IN_RIGHT, 300, 'the flames to go out');
  yield* until(c, () => c.me.y > 17 * TILE && c.me.grounded === 1, IN_RIGHT, 300, 'the drop into the vault');
  yield* go(c, 14);
  yield* jump(c, 0);                                     // gem
  yield* go(c, 23);                                      // her plate in the pocket: the far gate
  yield* until(c, () => ['fire', 'earth', 'air'].every((e) => c.player(e).inDoor === 1), 0, 3000, 'the others home');
  yield* go(c, 25.5);
  yield* until(c, () => open(c, 'nookdoor'), 0, 3000, 'her door');
  yield* jump(c, 1, { steerUntil: 29 });
  yield* go(c, 29);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [],
  }],
};
