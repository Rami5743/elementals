import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE } from '../../kit.mjs';
import { go, until, wait, waitFlag } from '../../kit.mjs';
import { climbAboard } from '../_lib.mjs';

const HALL = 13 * TILE;   // feet on the hall floor, the bridge and the east bank
const LEDGE = 3 * TILE;   // feet on the launch ledge

/** The lift is at its top stop. */
const liftUp = (c) => c.ent('lift').s.y <= LEDGE + 0.5;

/** Air, carrying whoever is on her head: off the end of the ledge and glide east until landing. */
export function* glideEast(c, stopAt = 40) {
  yield* until(c, () => !c.me.grounded, IN_RIGHT, 300, 'off the ledge');
  yield* until(c, () => c.me.grounded === 1 || c.tx >= stopAt, IN_RIGHT | IN_JUMP, 600, 'the glide to land');
}

/** A runner: from the near span, east through the shadow onto the far bank. */
export function* runTheShadow(c, home) {
  yield* go(c, 21.5, { tol: 6 });
  yield* until(c, () => c.ent('span2').s.open === 0, 0, 3000, 'the shadow to reach the first span');
  yield* until(c, () => c.tx >= 29.5 && c.me.grounded === 1, IN_RIGHT, 300, 'over the shadow onto the far bank');
  yield* go(c, home);
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 5.3);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 11 * TILE, IN_JUMP | IN_RIGHT, 120, 'up onto the grating');
  // push the stone off the end of the grating, onto the keeper plate below
  yield* until(c, () => c.ent('keep').s.on === 1, IN_RIGHT, 400, 'the stone onto the keeper plate');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === HALL, IN_LEFT, 200, 'down off the grating');
  yield* go(c, 5);
  c.flag('stoneKept');
  yield* waitFlag(c, 'airWaits');
  yield* climbAboard(c, 'air');
  c.flag('earthOn');
  yield* until(c, () => c.me.x <= 2 * TILE + 0.5 || c.has('aboard'), IN_LEFT, 300, 'square over the shaft');
  yield* waitFlag(c, 'landed');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === HALL, IN_JUMP | IN_LEFT, 120, 'off Air’s head');
  yield* go(c, 32);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'stoneKept');
  yield* go(c, 4.2);
  c.flag('airWaits');
  yield* waitFlag(c, 'earthOn');
  yield* until(c, () => c.me.x <= 2 * TILE + 0.5, IN_LEFT, 200, 'onto the lift');
  yield* until(c, () => c.player('earth').x <= 2 * TILE + 0.5, IN_LEFT, 60, 'Earth square on the lift');
  c.flag('aboard');
  yield* until(c, () => liftUp(c), 0, 1200, 'the lift to the ledge');
  yield* go(c, 8);
  c.flag('onLedge');
  yield* waitFlag(c, 'ready');
  yield* glideEast(c);
  c.flag('landed');
  yield* go(c, 34);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* waitFlag(c, 'aboard');
  yield* go(c, 12);
  yield* waitFlag(c, 'onLedge');
  yield* waitFlag(c, 'waterGone');
  yield* runTheShadow(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'aboard');
  yield* go(c, 14);
  yield* waitFlag(c, 'onLedge');
  yield* go(c, 22);
  c.flag('waterGone');
  yield* until(c, () => c.player('fire').x / TILE > 19, 0, 600, 'fire behind her');
  c.flag('ready');
  yield* runTheShadow(c, 38);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [],
  }],
  roles: {
    'fire,water,earth,air': {
      fire: 'One of the two hands on the lift, then a runner in the shadow.',
      water: 'The other hand on the lift, then a runner in the shadow.',
      earth: 'Puts the stone on the ground span, then rides Air as the weight in the sky.',
      air: 'The only flier: carries Earth over the pit so his shadow holds the bridge.',
    },
  },
};
