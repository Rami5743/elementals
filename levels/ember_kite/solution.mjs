// Ember Kite — the intended solution. Fire is the kite of the lava gale for Air's crossing, Air's
// far turbine lifts him out over the roof, and Air is the kite of her own breeze for Fire's.
import { IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const on = (c, id) => c.ent(id).s.on === 1;
const open = (c, id, px = 90) => c.ent(id).s.open >= px;
const atRoof = (c) => c.bottom <= 5 * TILE + 2;            // pinned under the roof of a shaft

const inLava = (c) => c.me.grounded === 1 && c.bottom === 18 * TILE && c.tx < 3;

/** Fire: the kite for Air's crossing, out over the roof to the torch and back, the kite again. */
export const fire = function* (c) {
  yield* go(c, 2);                                          // in the lava, beside the gale column
  c.flag('fireInNook');
  yield* waitFlag(c, 'airOnT1');
  yield* until(c, () => c.tx <= 1.6, IN_LEFT, 120, 'into the gale');
  yield* until(c, () => on(c, 'kiteF'), 0, 400, 'up to the kite plate');
  // Air keeps his gale from the far turbine and flies her own kite, which opens his hatch
  yield* until(c, () => open(c, 'hatch', 30) && atRoof(c), 0, 2400, 'the roof hatch');
  yield* until(c, () => c.ent('torch').s.on === 1, IN_RIGHT, 300, 'out to the torch');
  yield* go(c, 9);                                          // his gem, two tiles on: it costs clock
  yield* until(c, () => c.tx <= 1.6, IN_LEFT, 300, 'back into the shaft');
  c.flag('fireBack');
  // down into his lava when the gale stops, up again when Air restarts it: the kite once more
  yield* until(c, () => on(c, 'kiteF') && c.has('airHome'), 0, 2400, 'Air to come back through');
  yield* until(c, () => inLava(c), 0, 900, 'down into the lava');
  yield* go(c, 4);
  yield* until(c, () => c.bottom === 21 * TILE && c.me.grounded === 1, IN_RIGHT, 300, 'into the pit');
  yield* go(c, 11);
};

/** Air: keeps Fire's gale, crosses, starts his wind again, flies her own kite, comes home. */
export const air = function* (c) {
  yield* waitFlag(c, 'fireInNook');
  yield* go(c, 5);                                          // on the near turbine
  c.flag('airOnT1');
  yield* until(c, () => open(c, 'gate'), 0, 400, 'the gate to open under the kite');
    yield* go(c, 33);                                         // the breeze turbine...
  yield* until(c, () => c.tx >= 33.9, IN_RIGHT, 60, 'into the breeze');
  yield* until(c, () => on(c, 'kiteA'), 0, 400, 'up to the kite plate');
  yield* until(c, () => !on(c, 'breeze') && c.me.grounded === 1, 0, 900, 'down again');
  yield* waitFlag(c, 'fireBack');
  yield* go(c, 33);                                         // the turbine once more: his gale, not her breeze
  yield* go(c, 13);                                         // home through the gate he holds
  yield* jump(c, 0);                                        // her gem, in the notch in the roof
  c.flag('airHome');
  yield* until(c, () => c.bottom === 21 * TILE && c.me.grounded === 1, IN_LEFT, 300, 'into the pit');
  yield* go(c, 8);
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
