// Call the Ferry: Air is the only way over the pit. Earth's cell opens only while Water stands in her
// post and Air holds the plate in the key cell, which Air cannot climb out of; Earth's weight on the
// call plate opens the key cell's hatch, and only then can Air come back for him.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait, waitFlag, climbOnto } from '../../kit.mjs';

export const gateOpen = (c) => c.ent('gate').s.open >= 90;
export const hatchOpen = (c) => c.ent('hatch').s.open >= 60;

/** Ride along on Air's head without pressing anything until Air has landed. */
export function* ride(c) {
  yield* until(c, () => c.player('air').grounded !== 1, 0, 1200, 'the take-off');
  yield* until(c, () => c.player('air').grounded === 1 && c.me.grounded === 1, 0, 600, 'the landing');
}

/** Air, at the near lip: jump with the rider and glide east, dropping onto the far bank at x. */
export function* ferryOver(c, x = 25) {
  yield* go(c, 12.6, { noHop: true });
  yield* until(c, () => c.me.grounded !== 1, IN_RIGHT | IN_JUMP, 60, 'air to take off');
  yield* until(c, () => c.tx >= x || c.me.grounded === 1, IN_RIGHT | IN_JUMP, 600, 'air over the pit');
  yield* until(c, () => c.me.grounded === 1, IN_JUMP, 300, 'air to land on the far bank');
  yield* go(c, x, { noHop: true });
}

/** Air: up the breeze, east through the keyhole and down the shaft onto the key. */
export function* intoTheKeyCell(c) {
  yield* go(c, 29, { noHop: true });
  yield* until(c, () => c.bottom <= 5 * TILE + 2, 0, 600, 'the breeze to lift air');
  yield* until(c, () => c.tx >= 33, IN_RIGHT, 200, 'air through the keyhole');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'air down the shaft');
  yield* go(c, 35, { noHop: true });
}

/** Air: out through the hatch, up the breeze, and glide home to the near lip. */
export function* homeFromTheKeyCell(c) {
  yield* until(c, () => hatchOpen(c), 0, 3000, 'the hatch');
  yield* go(c, 31, { noHop: true });
  yield* until(c, () => c.tx < 29.6, IN_LEFT, 200, 'air into the breeze');
  yield* until(c, () => c.bottom <= 5 * TILE + 2, 0, 600, 'the breeze to lift air');
  yield* until(c, () => c.tx <= 12 || c.me.grounded === 1, IN_LEFT | IN_JUMP, 900, 'air back over the pit');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'air to land on the near bank');
}

const water = function* (c) {
  yield* climbOnto(c, 'air');
  c.flag('water-aboard');
  yield* ride(c);
  yield* go(c, 37, { noHop: true });
  c.flag('water-on-post');
  yield* until(c, () => c.player('earth').x > 5 * TILE, 0, 4000, 'earth out of the cell');
  yield* go(c, 27, { noHop: true });
};

const earth = function* (c) {
  yield* until(c, () => gateOpen(c), 0, 4000, 'the gate');
  yield* go(c, 7, { noHop: true });
  c.flag('earth-calls');
  yield* waitFlag(c, 'air-home');
  yield* climbOnto(c, 'air');
  c.flag('earth-aboard');
  yield* ride(c);
  yield* go(c, 24, { noHop: true });
  c.flag('earth-off');
};

const air = function* (c) {
  yield* waitFlag(c, 'water-aboard');
  yield* ferryOver(c, 25);
  yield* until(c, () => c.has('water-on-post'), 0, 1200, 'water to her post');
  yield* intoTheKeyCell(c);
  yield* homeFromTheKeyCell(c);
  yield* go(c, 11, { noHop: true });
  c.flag('air-home');
  yield* waitFlag(c, 'earth-aboard');
  yield* ferryOver(c, 25.4);
  yield* until(c, () => c.has('earth-off'), 0, 300, 'earth off');
  yield* go(c, 25, { noHop: true });
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['water', 'earth', 'air'],
    scripts: { water, earth, air },
    shortcuts: [],
  }],
  roles: {
    'water,earth,air': {
      water: 'Rides over first and holds her post in her own water: one of the two keys to Earth\'s cell.',
      earth: 'Locked in until both far keys are held; then his weight on the call plate opens the key cell for Air.',
      air: 'The only ferry. Shuts herself in the key cell as the second key, and comes back only when Earth calls.',
    },
  },
};
