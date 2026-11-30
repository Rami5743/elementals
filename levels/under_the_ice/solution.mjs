// Under the Ice: the only freeze pad is in a pit only Water can reach, so the bridge-maker is
// stranded under her own bridge, and the party has to come round under the lake to fetch her.
import { IN_JUMP, IN_RIGHT, TILE, go, jump, leap, until, wait, waitFlag } from '../../kit.mjs';

const T = (c, id) => c.ent(id).s;
const across = (c) => ['fire', 'earth', 'air'].every((e) => c.player(e).x >= 28 * TILE);
const inCellar = (c, e) => c.player(e).y >= 15 * TILE && c.player(e).grounded;
const liftDown = (c) => T(c, 'lift').y >= 19 * TILE - 1;
const onLift = (c) => c.me.grounded && Math.abs(c.bottom - T(c, 'lift').y) < 2;
const liftUp = (c) => T(c, 'lift').y <= 12 * TILE + 1;
/** Jump up the one-tile step onto the parked lift, then walk to this rider's place on it. */
function* board(c, x) {
  while (!onLift(c)) yield* leap(c, x, 12);
  yield* go(c, x, { noHop: true, max: 120 });
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 20);                                   // gem: out over the lake on her own water
  yield* go(c, 1, { tol: 4 });                        // along her own water, under the lintel, into the drop
  yield* until(c, () => c.me.grounded && c.me.y > 17 * TILE, 0, 400, 'the cell floor');
  yield* go(c, 4);                                    // the freeze pad: the lake turns to ice
  yield* until(c, () => T(c, 'lake').on === 1, 0, 60, 'the lake to freeze');
  c.flag('frozen');
  yield* until(c, () => across(c), 0, 3000, 'everyone across');
  yield* go(c, 24);
  yield* until(c, () => T(c, 'cell_door').open >= 90, 0, 3000, 'Earth to open the cell');
  yield* go(c, 26);
  c.flag('waterOut');
  yield* until(c, () => liftDown(c) && c.has('earth aboard') && c.has('fire aboard'), 0, 3000, 'the lift');
  yield* board(c, 29.5);
  c.flag('water aboard');
  yield* until(c, () => liftUp(c), 0, 3000, 'the lift to rise');
  yield* until(c, () => c.player('fire').x > 34 * TILE, 0, 600, 'Fire ahead');
  yield* go(c, 35);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* waitFlag(c, 'frozen');
  yield* go(c, 34);                                   // over the trapdoor and the lift; light the torch
  yield* until(c, () => T(c, 'torch').on === 1, 0, 60, 'the torch');
  yield* until(c, () => inCellar(c, 'air'), 0, 1200, 'Earth and Air down');
  yield* go(c, 28, { tol: 4 });                       // last through the trapdoor
  yield* until(c, () => inCellar(c, 'fire'), 0, 300, 'landing');
  yield* go(c, 27);
  c.flag('fireDown');
  yield* until(c, () => liftDown(c) && c.has('earth aboard'), 0, 3000, 'the lift');
  yield* board(c, 30.5);
  c.flag('fire aboard');
  yield* until(c, () => liftUp(c), 0, 3000, 'the lift to rise');
  yield* until(c, () => c.player('earth').x > 35 * TILE, 0, 600, 'Earth ahead');
  yield* go(c, 33);                                   // gem
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'frozen');
  yield* until(c, () => inCellar(c, 'earth') && c.player('earth').x > 30 * TILE, 0, 1200, 'Earth down and clear');
  yield* go(c, 28, { tol: 4 });
  yield* until(c, () => inCellar(c, 'air'), 0, 300, 'landing');
  c.flag('airDown');
  yield* go(c, 38);
  yield* until(c, () => c.has('earthOff'), 0, 3000, 'Earth off the scale');
  yield* jump(c, 0);                                  // gem and turbine: the lift comes down
  yield* until(c, () => liftDown(c) && c.has('water aboard'), 0, 3000, 'the lift');
  yield* board(c, 32.6);
  yield* until(c, () => liftUp(c), 0, 3000, 'the lift to rise');
  yield* go(c, 38);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'frozen');
  yield* until(c, () => T(c, 'hatch').open >= 30, 0, 1200, 'Fire to open the trapdoor');
  yield* go(c, 28, { tol: 4 });
  yield* until(c, () => inCellar(c, 'earth'), 0, 300, 'landing');
  yield* go(c, 31);                                   // the scale, under the lift's landing: the cell opens
  yield* waitFlag(c, 'waterOut');
  yield* go(c, 28);                                   // off the scale, or the lift lands on his head
  c.flag('earthOff');
  yield* until(c, () => liftDown(c), 0, 3000, 'the lift');
  yield* board(c, 31.5);
  c.flag('earth aboard');
  yield* until(c, () => liftUp(c), 0, 3000, 'the lift to rise');
  yield* until(c, () => c.player('air').x > 36 * TILE, 0, 600, 'Air ahead');
  yield* go(c, 37);
};

// ---- Shortcuts that must fail ----
const idle = function* (c) { yield* wait(c, 6000); };
/** Water dives and freezes the lake as intended, then waits by her cell door. */
const waterFreezes = function* (c) {
  yield* go(c, 1, { tol: 4 });
  yield* until(c, () => c.me.grounded && c.me.y > 17 * TILE, 0, 400, 'the cell floor');
  yield* go(c, 4);
  c.flag('frozen');
  yield* wait(c, 900);
  yield* go(c, 24);
  yield* until(c, () => T(c, 'cell_door').open >= 90, 0, 5000, 'the cell door');
  yield* go(c, 30);
};
/** Air takes a running jump off the bank and glides for the far shore over the thawed lake. */
const airGlides = function* (c) {
  yield* until(c, () => c.player('water').x < 5 * TILE, 0, 600, 'Water out of the way');
  yield* go(c, 11);
  yield* wait(c, 2, IN_RIGHT);
  yield* until(c, () => c.me.grounded && c.me.x > 12 * TILE, IN_RIGHT | IN_JUMP, 600, 'the far shore');
  yield* go(c, 34);
};
const waterDives = function* (c) {
  yield* go(c, 1, { tol: 4 });
  yield* wait(c, 6000);
};
/** Fire crosses, opens the trapdoor, and stands on the scale himself. */
const fireOnScale = function* (c) {
  yield* waitFlag(c, 'frozen');
  yield* go(c, 34);
  yield* until(c, () => c.player('air').x > 33 * TILE, 0, 900, 'Air across');
  yield* go(c, 28, { tol: 4 });
  yield* until(c, () => inCellar(c, 'fire'), 0, 300, 'landing');
  yield* go(c, 31);
  yield* wait(c, 5000);
};
const airFollowsDown = function* (c) {
  yield* waitFlag(c, 'frozen');
  yield* until(c, () => c.player('fire').x > 20 * TILE, 0, 600, 'Fire ahead');
  yield* go(c, 36);
  yield* until(c, () => inCellar(c, 'fire'), 0, 900, 'Fire down');
  yield* go(c, 28, { tol: 4 });
  yield* wait(c, 60);
  yield* go(c, 37);
  yield* jump(c, 0);
  yield* wait(c, 5000);
};
/** Without the lift: Earth stands under the trapdoor and Fire climbs up the shaft from his head. */
const earthLadder = function* (c) {
  yield* waitFlag(c, 'frozen');
  yield* go(c, 36);
  yield* until(c, () => inCellar(c, 'fire') && c.player('fire').x < 27 * TILE, 0, 900, 'Fire down');
  yield* go(c, 28, { tol: 4 });
  yield* until(c, () => inCellar(c, 'earth'), 0, 300, 'landing');
  yield* go(c, 28, { tol: 3 });
  yield* wait(c, 5000);
};
const fireClimbs = function* (c) {
  yield* waitFlag(c, 'frozen');
  yield* go(c, 34);
  yield* go(c, 28, { tol: 4 });
  yield* until(c, () => inCellar(c, 'fire'), 0, 300, 'landing');
  yield* go(c, 26);
  yield* until(c, () => inCellar(c, 'earth') && Math.abs(c.player('earth').x + 13 - 28.5 * TILE) < 6, 0, 900, 'Earth under the shaft');
  for (let i = 0; i < 6 && c.me.y > 12 * TILE; i++) {
    yield* leap(c, 28);                               // onto Earth's head
    yield* jump(c, 0);                                // and up the shaft
  }
  yield* until(c, () => c.me.y < 11 * TILE, 0, 60, 'the far bank');
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Air glides over the thawed lake', scripts: { fire: idle, water: waterDives, earth: idle, air: airGlides }, maxTicks: 1500 },
        { name: 'Fire weighs the scale instead of Earth', scripts: { fire: fireOnScale, water: waterFreezes, earth: idle, air: airFollowsDown } },
        { name: 'Fire climbs out of the cellar from Earth\'s head, no lift', scripts: { fire: fireClimbs, water: waterFreezes, earth: earthLadder, air: idle } },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      water: 'Walks her own water into the pit under the bank and freezes the lake from there, stranding herself under the bridge.',
      fire: 'Lights the torch that opens the trapdoor into the cellar under the far bank.',
      earth: 'Weighs down the scale that opens Water\'s cell, then gives the spot up to the lift.',
      air: 'Spins the turbine that brings the lift down for everyone, and rides it last.',
    },
  },
};
