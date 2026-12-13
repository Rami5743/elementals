// Ember Kite — the intended solution. Fire is the kite of the lava gale for Air's crossing, Air's
// far turbine lifts him out over the roof, and Air is the kite of her own breeze for Fire's.
import { IN_LEFT, IN_RIGHT, TILE, go, until, wait, waitFlag } from '../../kit.mjs';

const on = (c, id) => c.ent(id).s.on === 1;
const open = (c, id, px = 90) => c.ent(id).s.open >= px;
const atRoof = (c) => c.bottom <= 5 * TILE + 2;            // pinned under the roof of a shaft

/** Fire: into his lava, up as the kite, out over the roof, through the last gate. */
export const fire = function* (c) {
  yield* go(c, 2);                                          // in the lava, beside the gale column
  c.flag('fireInNook');
  yield* waitFlag(c, 'airOnT1');
  yield* until(c, () => c.tx <= 1.6, IN_LEFT, 120, 'into the gale');
  yield* until(c, () => on(c, 'kiteF'), 0, 400, 'up to the kite plate');
  c.flag('fireKite');
  // Air runs through the gate and keeps the gale from the far turbine, which opens the roof hatch
  yield* until(c, () => open(c, 'hatch', 30) && atRoof(c), 0, 2400, 'the roof hatch');
  yield* until(c, () => c.tx >= 3.5 && c.me.grounded === 1, IN_RIGHT, 120, 'out through the hatch');
  c.flag('fireOut');
  yield* go(c, 21);                                         // along the roof, and down the drop
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * TILE, 0, 300, 'down into the far hall');
  yield* go(c, 32);                                         // wait at the last gate
  c.flag('fireAtGate2');
  yield* until(c, () => open(c, 'gate2'), 0, 900, 'the last gate');
  yield* go(c, 37);
};

/** Air: keeps Fire's gale, runs through, lifts him out, then flies her own kite. */
export const air = function* (c) {
  yield* waitFlag(c, 'fireInNook');
  yield* go(c, 5);                                          // on the near turbine
  c.flag('airOnT1');
  yield* until(c, () => open(c, 'gate'), 0, 400, 'the gate to open under the kite');
  yield* go(c, 18);                                         // off the turbine, the length of the hall
  yield* waitFlag(c, 'fireOut');                            // standing on the far turbine meanwhile
  yield* go(c, 19);
  yield* waitFlag(c, 'fireAtGate2');
  yield* go(c, 27);                                         // touch the breeze turbine...
  yield* until(c, () => c.tx >= 27.9, IN_RIGHT, 60, 'into the breeze');
  yield* until(c, () => on(c, 'kiteA'), 0, 400, 'up to the kite plate');
  yield* until(c, () => !on(c, 'breeze') && c.me.grounded === 1, 0, 900, 'down again');
  yield* go(c, 24);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'air'], scripts: { fire, air } }],
  roles: {
    'fire,air': {
      fire: 'The kite of the lava gale: only he can stand at its foot. Later the runner through the last gate.',
      air: 'Keeps every wind (only Air turns turbines), runs through the first gate, and is the kite of her own breeze at the end.',
    },
  },
};
