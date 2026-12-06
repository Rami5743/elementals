// Light Porter. The stone that opens Earth's gate can be pushed only by Earth and carried only as a
// hat (a stone on a grating goes onto the head of whoever jumps up under it): over the mist by Air,
// who alone can stand in the mist pocket under the first grating, and over the water by Water, who
// alone can reach the pocket under the second. Earth has to load it at both gratings, so he must
// stay behind while Air carries the stone, and be ferried over after it.
import { IN_LEFT, IN_RIGHT, IN_DOWN, IN_JUMP, TILE, go, jump, drop, until, wait, waitFlag, climbOnto } from '../../kit.mjs';

const stoneX = (c) => c.ent('stone').s.x / TILE;
const stoneY = (c) => c.ent('stone').s.y / TILE;
const on = (c, row) => c.me.grounded === 1 && Math.abs(c.bottom - row * TILE) < 2;

/** Climb a ladder of gratings straight up, one jump per rung. */
function* climb(c, rows) {
  for (const r of rows) {
    yield* jump(c, 0);
    yield* until(c, () => on(c, r), 0, 120, `${c.me.element} onto the rung at row ${r}`);
  }
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 10);
  yield* drop(c); // into the mist pocket
  yield* until(c, () => on(c, 15), 0, 300, 'Air to land in the mist');
  c.flag('airIn');
  yield* waitFlag(c, 'pushed');
  yield* go(c, 11);
  yield* jump(c, 0); // up under the stone: it goes onto her head
  yield* until(c, () => stoneY(c) < 12 && on(c, 13), 0, 300, 'Air to wear the stone');
  c.flag('worn');
  yield* jump(c, 1, { steerUntil: 12.6 });
  yield* go(c, 21);
  yield* drop(c); // the stone stays on the grating over her cell
  yield* until(c, () => on(c, 15), 0, 300, 'Air to land in her cell');
  c.flag('delivered');
  yield* go(c, 20);
  yield* climb(c, [13, 12]);
  yield* go(c, 13.6);
  c.flag('ferry');
  yield* waitFlag(c, 'aboard');
  yield* go(c, 19);
  c.flag('landed');
  yield* waitFlag(c, 'pushed2');
  yield* go(c, 21);
  yield* drop(c);
  yield* until(c, () => on(c, 15), 0, 300, 'Air home');
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'airIn');
  yield* until(c, () => stoneX(c) >= 10.98, IN_RIGHT, 900, 'the stone onto the mist grating');
  c.flag('pushed');
  yield* go(c, 9);
  yield* waitFlag(c, 'ferry');
  yield* go(c, 11);
  yield* jump(c, 1, { steerUntil: 12.4 }); // up the step into the mist road
  yield* until(c, () => on(c, 12), 0, 120, 'Earth up the step');
  yield* climbOnto(c, 'air', -1);
  c.flag('aboard');
  yield* waitFlag(c, 'landed');
  yield* until(c, () => on(c, 12) && c.tx >= 19.8, IN_RIGHT, 200, 'Earth off Air at the far end');
  yield* until(c, () => stoneX(c) >= 22.98, IN_RIGHT, 600, 'the stone onto the water grating');
  c.flag('pushed2');
  yield* go(c, 23);
  yield* until(c, () => c.player('water').x > 31 * TILE, 0, 900, 'Water to wade the stone over');
  yield* jump(c, 1, { steerUntil: 24.4 }); // onto the step
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Earth to land');
  yield* go(c, 25);
  yield* waitFlag(c, 'back');
  yield* jump(c, 1, { steerUntil: 26.3 }); // up onto Water, standing in the water
  yield* until(c, () => c.me.grounded === 1 && c.bottom < 12 * TILE - 20, 0, 60, 'Earth on Water');
  c.flag('aboard2');
  yield* until(c, () => c.player('water').x >= 29.8 * TILE, 0, 3000, 'Water to carry him over');
  yield* until(c, () => on(c, 12) && c.tx >= 32.6, IN_RIGHT, 300, 'Earth over the stone');
  yield* go(c, 38);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* drop(c); // down into her tunnel
  yield* until(c, () => on(c, 18), 0, 300, 'Water to land in her tunnel');
  yield* go(c, 23);
  yield* climb(c, [16, 14]);
  yield* waitFlag(c, 'pushed2');
  yield* jump(c, 0); // up under the stone
  yield* until(c, () => stoneY(c) < 11 && on(c, 12), 0, 300, 'Water to wear the stone');
  yield* jump(c, 1, { steerUntil: 25.2 });
  yield* go(c, 31);
  yield* drop(c); // the stone stays on the key
  yield* until(c, () => on(c, 15), 0, 300, 'Water to land under the key');
  yield* go(c, 32);
  yield* climb(c, [13, 12]);
  yield* jump(c, -1, { steerUntil: 30 }); // hop the stone, back into the water
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Water to land');
  yield* go(c, 26);
  c.flag('back');
  yield* waitFlag(c, 'aboard2');
  yield* go(c, 30);
  yield* until(c, () => c.player('earth').x > 32 * TILE, 0, 600, 'Earth to get off');
  yield* jump(c, 1, { steerUntil: 32 }); // hop the stone
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Water to land');
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['earth', 'water', 'air'],
      scripts: { earth, water, air },
      shortcuts: [],
    },
  ],
  roles: {
    'earth,water,air': {
      earth: 'Loads the stone onto both gratings, so he stays behind for the first and is ferried over for the second.',
      water: 'Wears the stone over the water to the key, then comes back to wade Earth over.',
      air: 'Wears the stone over the mist, then comes back to carry Earth.',
    },
  },
};
