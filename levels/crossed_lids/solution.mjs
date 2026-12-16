// Crossed Lids: each pit's lid is shut by the plate at the bottom of the OTHER pit.
// Fire's plate (lava end of the crawl, x15) shuts the water lid; Water's plate (x17) shuts the
// lava lid. Only the crate, floated onto the sludge seam at x16, touches both plates.
import { go, jump, until, wait, waitFlag, TILE, IN_LEFT, IN_RIGHT, IN_DOWN, IN_JUMP } from '../../kit.mjs';

export const BANK = 14 * TILE;
export const shut = (c, id) => c.ent(id).s.open === 0;          // a lid that is a floor
export const crate = (c) => c.ent('crate').s;
export const crateDown = (c) => crate(c).y > 17 * TILE;        // floating in the crawl
export const onSeam = (c) => crate(c).x >= 15.75 * TILE && crate(c).x <= 16.25 * TILE && crateDown(c);

/** Drop through the grating above the stairwell at tile x, and walk down to the crawl. */
export function* downStairs(c, x, dir) {
  yield* go(c, x);
  yield* until(c, () => c.bottom > BANK + 8, IN_DOWN, 60, 'through the grating');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * TILE, dir, 300, 'the crawl');
}

/** From the crawl, up the stairwell at x (step tiles s1 nearer the crawl, s2 nearer the bank). */
export function* upStairs(c, s1, s2, dir) {
  yield* go(c, s1 + (dir > 0 ? -1 : 1), { tol: 6 });          // the beach
  yield* jump(c, dir, { hold: 14, steerUntil: s1 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on the low step');
  yield* jump(c, dir, { hold: 30, steerUntil: s2 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on the high step');
  yield* jump(c, 0, { hold: 30 });                             // up through the grating
  yield* until(c, () => c.me.grounded === 1 && c.bottom === BANK, 0, 120, 'the grating');
}

/** Fire: wait for the lava lid, cross it to the pillar, knock the crate into the water pit. */
export function* fireToPillar(c) {
  yield* go(c, 10);
  yield* until(c, () => shut(c, 'lidL'), 0, 3000, 'the lava lid to shut');
  yield* go(c, 15.6, { tol: 4 });                              // against the crate, on the lid
  yield* until(c, () => c.tx >= 16.2 && c.me.grounded === 1, IN_RIGHT, 120, 'onto the pillar');
  c.flag('fireOnPillar');
}
export function* fireKnock(c) {
  yield* waitFlag(c, 'waterClear');
  yield* until(c, () => crate(c).y > 13.5 * TILE, IN_RIGHT, 300, 'the crate to fall');
  yield* until(c, () => crateDown(c), 0, 120, 'the crate to land');
}
export function* fireHome(c) {
  yield* until(c, () => shut(c, 'lidL') && shut(c, 'lidW'), 0, 3000, 'both lids');
  yield* go(c, 37);
}

/** Water: down into her crawl and onto her plate, which shuts the lava lid. */
export function* waterPier(c) {
  yield* go(c, 30);
  yield* downStairs(c, 23, IN_LEFT);
  yield* go(c, 17);
  c.flag('waterPier');
}
export function* waterClear(c) {
  yield* waitFlag(c, 'fireOnPillar');
  yield* go(c, 19);                                            // out from under the shaft
  c.flag('waterClear');
}
export function* waterPush(c) {
  yield* until(c, () => crateDown(c), 0, 600, 'the crate in the water');
  yield* go(c, 18.5, { tol: 4 });
  // push it left onto the sludge seam: as far as she can go without touching the sludge
  yield* until(c, () => c.me.x <= 16 * TILE + 30, IN_LEFT, 600, 'the crate onto the seam');
}
export function* waterHome(c) {
  yield* until(c, () => shut(c, 'lidL') && shut(c, 'lidW'), 0, 600, 'both lids');
  yield* until(c, () => c.player('fire').x > 26 * TILE, 0, 3000, 'Fire past the stairwell');
  yield* upStairs(c, 23, 24, IN_RIGHT);
  yield* go(c, 2);
}

const fire = function* (c) {
  yield* fireToPillar(c);
  yield* fireKnock(c);
  yield* fireHome(c);
};
const water = function* (c) {
  yield* waterPier(c);
  yield* waterClear(c);
  yield* waterPush(c);
  yield* waterHome(c);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water'],
    scripts: { fire, water },
  }],
  roles: {
    'fire,water': {
      fire: 'Walks the lava lid Water shuts for him, knocks the crate off the pillar into the open water pit.',
      water: 'Stands on her plate at the bottom of her own pit to shut the lava lid, then floats the crate onto the seam.',
    },
  },
};
