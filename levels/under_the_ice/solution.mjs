// Under the Ice: Water freezes the lake from the cell beneath it, and the ice is her lid.
import { TILE, go, jump, leap, until, waitFlag } from '../../kit.mjs';

const T = (c, id) => c.ent(id).s;
const across = (c) => ['fire', 'earth', 'air'].every((e) => c.player(e).x >= 28 * TILE);
const inCellar = (c, e) => c.player(e).y >= 15 * TILE && c.player(e).grounded;
const liftDown = (c) => T(c, 'lift').y >= 19 * TILE - 1;
const onLift = (c) => c.me.grounded && Math.abs(c.bottom - T(c, 'lift').y) < 2;
/** Jump up the one-tile step onto the parked lift, landing on tile x. */
function* board(c, x) {
  while (!onLift(c)) yield* leap(c, x, 12);
  yield* go(c, x, { noHop: true, max: 120 });
}
const liftUp = (c) => T(c, 'lift').y <= 12 * TILE + 1;

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 1, { tol: 4 });                        // along her water, under the lintel, into the drop
  yield* until(c, () => c.me.grounded && c.me.y > 17 * TILE, 0, 400, 'the cell floor');
  yield* go(c, 4);                                    // the freeze pad
  yield* until(c, () => T(c, 'lake').on === 1, 0, 60, 'the lake to freeze');
  c.flag('frozen');
  yield* until(c, () => across(c), 0, 3000, 'everyone across');
  yield* go(c, 14);                                   // gem
  yield* go(c, 24);                                   // off the pad; the ice is now her lid
  yield* until(c, () => T(c, 'cell_door').open >= 90, 0, 3000, 'Earth to open the cell');
  yield* go(c, 34);
  c.flag('waterOut');
  yield* until(c, () => liftDown(c) && c.has('air aboard'), 0, 3000, 'the lift');
  yield* board(c, 30);
  c.flag('water aboard');
  yield* until(c, () => liftUp(c), 0, 3000, 'the lift to rise');
  yield* until(c, () => c.player('fire').x > 34 * TILE, 0, 600, 'Fire ahead');
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'frozen');
  yield* go(c, 34);
  yield* until(c, () => T(c, 'hatch').gone === 1 && inCellar(c, 'fire') && c.player('fire').x > 31 * TILE, 0, 3000, 'Fire through the hatch');
  yield* go(c, 28, { tol: 4 });
  yield* until(c, () => inCellar(c, 'earth'), 0, 300, 'landing');
  c.flag('earthDown');
  yield* go(c, 37);                                   // the scale: Water's cell opens
  yield* waitFlag(c, 'waterOut');
  yield* go(c, 36);                                   // off the scale: the cell can shut now
  yield* until(c, () => liftDown(c) && c.has('fire aboard'), 0, 3000, 'the lift');
  yield* board(c, 32.5);
  yield* until(c, () => liftUp(c), 0, 3000, 'the lift to rise');
  yield* go(c, 38);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* waitFlag(c, 'frozen');
  yield* until(c, () => c.player('air').x > 22 * TILE, 0, 600, 'Air ahead');
  yield* go(c, 28);
  yield* until(c, () => T(c, 'hatch').gone === 1, 0, 300, 'the hatch to melt');
  yield* until(c, () => inCellar(c, 'fire'), 0, 300, 'landing');
  yield* go(c, 35);
  yield* until(c, () => liftDown(c) && c.has('water aboard'), 0, 3000, 'the lift');
  yield* board(c, 31);
  c.flag('fire aboard');
  yield* until(c, () => liftUp(c), 0, 3000, 'the lift to rise');
  yield* until(c, () => c.player('earth').x > 35 * TILE, 0, 600, 'Earth ahead');
  yield* go(c, 33);                                   // gem
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'frozen');
  yield* until(c, () => c.player('earth').x > 20 * TILE, 0, 600, 'Earth ahead');
  yield* go(c, 31);
  yield* waitFlag(c, 'earthDown');
  yield* go(c, 28, { tol: 4 });
  yield* until(c, () => inCellar(c, 'air'), 0, 300, 'landing');
  yield* go(c, 27);
  yield* waitFlag(c, 'waterOut');
  yield* go(c, 26.5);
  yield* jump(c, 0);                                  // gem and turbine: the lift comes down
  yield* until(c, () => liftDown(c), 0, 3000, 'the lift');
  yield* board(c, 29);
  c.flag('air aboard');
  yield* until(c, () => liftUp(c), 0, 3000, 'the lift to rise');
  yield* go(c, 35);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      water: 'Swims down into the cell under the lake and freezes it from below, shutting herself in under the ice.',
      fire: 'Melts the ice hatch into the cellar.',
      earth: 'Weighs down the scale that opens Water\'s cell.',
      air: 'Spins the turbine that brings the lift down for everyone.',
    },
  },
};
