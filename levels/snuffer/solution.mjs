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

/** Hop a one-tile bump on the way to tile `x`. */
export function* hopTo(c, x) {
  yield* jump(c, Math.sign(x - c.tx), { steerUntil: x });
}

/** Earth pushes the stone over the bridge into the sludge notch, then stands on the bridge's plate. */
export function* earthParks(c) {
  yield* jump(c, 0);                                     // gem
  yield* until(c, () => stoneX(c) >= 21.95, IN_RIGHT, 900, 'the stone into the notch');
  yield* go(c, 18);                                      // back onto the bridge's own plate
  c.flag('earthSet');
}

/** Up the stairwell of one-way ledges from the vault to the start side. */
export function* climbStairs(c) {
  yield* go(c, 6);
  for (let i = 0; i < 12 && c.bottom > 9 * TILE + 1; i++) {
    yield* jump(c, 0);
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on a ledge');
  }
  if (c.bottom > 9 * TILE + 1) throw new Error(`${c.me.element} did not climb the stairwell (bottom ${c.bottom}, x ${c.tx.toFixed(2)})`);
}

export const earth = function* (c) {
  yield* earthParks(c);
  yield* until(c, () => gone(c, 'pillar') && c.bottom === 19 * TILE && c.me.grounded === 1, 0, 3000, 'the fall into the vault');
  yield* go(c, 18);                                      // the vault plate: Water's door
  yield* until(c, () => c.player('water').inDoor === 1, 0, 3000, 'Water home');
  yield* climbStairs(c);                                 // home is on the start side
  yield* go(c, 11);
};

export const fire = function* (c) {
  yield* waitFlag(c, 'earthSet');
  yield* go(c, 2);                                       // into the lava pocket, onto the plate
  yield* until(c, () => waterBelow(c), 0, 3000, 'Water through the window');
  yield* go(c, 11);
  yield* hopTo(c, 14);
  yield* go(c, 14);
  yield* jump(c, 0);                                     // gem, while Air comes
  yield* until(c, () => c.has('airAtEdge'), 0, 1200, 'Air at the edge');
  yield* climbOnto(c, 'air');
  c.flag('fireAboard');
  yield* rideAlong(c, 'air', () => c.has('airLanded'));
  yield* go(c, 34);
};

export const air = function* (c) {
  yield* until(c, () => gone(c, 'pillar') && waterBelow(c), 0, 3000, 'the bridge to go out');
  yield* go(c, 11);
  yield* hopTo(c, 15);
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
  yield* go(c, 23);                                      // over Earth on the vault plate                                      // her plate in the pocket: the far gate
  yield* until(c, () => ['fire', 'air'].every((e) => c.player(e).inDoor === 1), 0, 3000, 'the others home');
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
