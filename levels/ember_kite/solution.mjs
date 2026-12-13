// Ember Kite — the intended solution. Fire is the kite of the lava gale for Air's crossing, Air's
// far button blows both winds, so she hangs in her breeze (opening his roof hatch) while he goes
// out to the torch and back, and he is the kite once more for her way home.
import { IN_LEFT, IN_RIGHT, TILE, go, interact, jump, until, wait, waitFlag } from '../../kit.mjs';

export const on = (c, id) => c.ent(id).s.on === 1;
export const open = (c, id, px = 90) => c.ent(id).s.open >= px;
export const atRoof = (c) => c.bottom <= 5 * TILE + 2;            // pinned under the roof of a shaft

export const inLava = (c) => c.me.grounded === 1 && c.bottom === 18 * TILE && c.tx < 3;

/** Fire: the kite for Air's crossing, out over the roof to the torch and back, the kite again. */
export const fire = function* (c) {
  yield* go(c, 2);                                          // in the lava, beside the gale column
  c.flag('fireInNook');
  yield* waitFlag(c, 'airOnT1');
  yield* until(c, () => c.tx <= 1.6, IN_LEFT, 120, 'into the gale');
  yield* until(c, () => on(c, 'kiteF'), 0, 400, 'up to the kite plate');
  // Air's far button blows his gale and her breeze; her kite opens his hatch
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
  yield* go(c, 33);                                         // the far button: both winds
  yield* interact(c);
  yield* until(c, () => c.tx >= 33.9, IN_RIGHT, 60, 'into the breeze');
  yield* until(c, () => on(c, 'kiteA'), 0, 400, 'up to the kite plate');
  yield* until(c, () => !on(c, 'breeze') && c.me.grounded === 1, 0, 900, 'down again');
  yield* waitFlag(c, 'fireBack');
  yield* go(c, 33);                                         // the button once more: his gale, not her breeze
  yield* interact(c);
  yield* go(c, 13);                                         // home through the gate he holds
  yield* jump(c, 0);                                        // her gem, in the notch in the roof
  c.flag('airHome');
  yield* until(c, () => c.bottom === 21 * TILE && c.me.grounded === 1, IN_LEFT, 300, 'into the pit');
  yield* go(c, 8);
};

// ---- cheats that must not work ------------------------------------------------------------------
// 1. Air keeps her own wind and rides the gale herself, so that Fire can be the one who crosses.
//    The gale rises out of Fire's lava at the end of a crawl one tile high: Air cannot jump into
//    the column from the crawl, and walking on dies in the lava.
const airRidesTheGale = function* (c) {
  yield* go(c, 5);                                          // the near turbine: the gale blows
  yield* until(c, () => c.tx <= 1.6 || c.me.dead, IN_LEFT, 300, 'into the gale');
  yield* until(c, () => on(c, 'kiteF'), 0, 400, 'up to the kite plate');
};
const fireRunsForTheGate = function* (c) {
  yield* go(c, 14);
  yield* until(c, () => open(c, 'gate'), 0, 3000, 'the gate');
  yield* go(c, 33);
};

// 2. Fire rides up and waits under the roof for the hatch while Air keeps his gale from the
//    ground, pressing the far button again and again instead of flying: the hatch answers only to
//    Air hanging at the top of her own breeze.
const airKeepsHisWindOnly = function* (c) {
  yield* waitFlag(c, 'fireInNook');
  yield* go(c, 5);
  c.flag('airOnT1');
  yield* until(c, () => open(c, 'gate'), 0, 400, 'the gate to open under the kite');
  yield* go(c, 33);
  for (let k = 0; k < 12; k++) {                            // press it again and again, never fly
    yield* interact(c);
    yield* wait(c, 200);
  }
};
const fireWaitsForTheHatch = function* (c) {
  yield* go(c, 2);
  c.flag('fireInNook');
  yield* waitFlag(c, 'airOnT1');
  yield* until(c, () => c.tx <= 1.6, IN_LEFT, 120, 'into the gale');
  yield* until(c, () => open(c, 'hatch', 30), 0, 3000, 'the roof hatch');
  yield* until(c, () => c.ent('torch').s.on === 1, IN_RIGHT, 300, 'out to the torch');
};

// 3. Air stands in the gateway as the gale runs out, so the gate comes down on her head, and Fire
//    walks across under it behind her. Air is 28 px tall and Fire 30: the gate she holds is too
//    low for him.
const airHoldsTheGate = function* (c) {
  yield* waitFlag(c, 'fireInNook');
  yield* go(c, 5);
  c.flag('airOnT1');
  yield* until(c, () => open(c, 'gate'), 0, 400, 'the gate to open under the kite');
  yield* go(c, 16);
  yield* until(c, () => !on(c, 'kiteF'), 0, 600, 'the gale to stop');
  yield* wait(c, 1200);                                     // stays under the gate
};
const fireFollowsUnderIt = function* (c) {
  yield* go(c, 2);
  c.flag('fireInNook');
  yield* waitFlag(c, 'airOnT1');
  yield* until(c, () => c.tx <= 1.6, IN_LEFT, 120, 'into the gale');
  yield* until(c, () => on(c, 'kiteF'), 0, 400, 'up to the kite plate');
  yield* until(c, () => inLava(c), 0, 900, 'down into the lava');
  yield* go(c, 15);
  yield* until(c, () => c.tx >= 17.5, IN_RIGHT, 300, 'under the gate behind Air');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'air'],
    scripts: { fire, air },
    shortcuts: [
      { name: 'Air keeps her own wind and rides the gale', scripts: { fire: fireRunsForTheGate, air: airRidesTheGale } },
      { name: 'Fire waits under the roof while Air keeps his wind from the ground', scripts: { fire: fireWaitsForTheHatch, air: airKeepsHisWindOnly } },
      { name: 'Air holds the gate on her head for Fire', scripts: { fire: fireFollowsUnderIt, air: airHoldsTheGate } },
    ],
  }],
  roles: {
    'fire,air': {
      fire: 'The kite of the lava gale (only he can stand at its foot), both ways; the only one who can light the torch over the doors.',
      air: 'Turns the turbine that keeps the gale, crosses while Fire hangs, and is the kite of her own breeze (only she rides it) so that Fire can get out on the roof.',
    },
  },
};
