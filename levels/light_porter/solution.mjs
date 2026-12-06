// Light Porter: Earth pushes the stone onto the grating over the mist pocket, Air (standing in
// the mist under it) jumps up and wears it, Earth goes down to the plate that opens the mist gate,
// Air carries the stone over the mist and drops it on the key grating, and Water wades Earth over
// the water to the gate the stone opens.
import { IN_LEFT, IN_RIGHT, IN_DOWN, IN_JUMP, TILE, go, jump, drop, until, wait, waitFlag, climbOnto } from '../../kit.mjs';

const stoneX = (c) => c.ent('stone').s.x / TILE;
const stoneY = (c) => c.ent('stone').s.y / TILE;
const worn = (c) => stoneY(c) < 12; // lifted off the grating onto Air's head

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 10);
  yield* drop(c); // through the grating into the mist pocket
  yield* until(c, () => c.bottom >= 15 * TILE && c.me.grounded === 1, 0, 300, 'Air to land in the mist');
  c.flag('airIn');
  yield* waitFlag(c, 'pushed');
  yield* go(c, 11);
  yield* jump(c, 0); // up under the stone: it goes onto her head
  yield* until(c, () => worn(c) && c.me.grounded === 1, 0, 300, 'Air to wear the stone');
  c.flag('worn');
  yield* until(c, () => c.ent('mistgate').s.open >= 60, 0, 3000, 'the mist gate');
  yield* jump(c, 1, { steerUntil: 12.6 });
  yield* go(c, 22);
  c.flag('airOver');
  yield* drop(c); // through the key grating: the stone stays on it
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 15 * TILE, 0, 300, 'Air to land in her room');
  yield* go(c, 23);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'airIn');
  yield* until(c, () => stoneX(c) >= 10.98, IN_RIGHT, 900, 'the stone onto the grating');
  c.flag('pushed');
  yield* waitFlag(c, 'worn');
  yield* go(c, 2);
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE, 0, 300, 'Earth to land in the lower hall');
  yield* go(c, 5); // the plate that opens the mist gate
  yield* until(c, () => c.has('airOver'), 0, 3000, 'Air past the mist gate');
  yield* climbOnto(c, 'water', 1);
  c.flag('aboard');
  yield* until(c, () => c.player('water').x >= 30 * TILE, 0, 3000, 'Water to carry him over');
  yield* go(c, 33);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'pushed');
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE, 0, 300, 'Water to land in the lower hall');
  yield* go(c, 3);
  yield* waitFlag(c, 'aboard');
  yield* until(c, () => c.ent('watergate').s.open >= 60, 0, 3000, 'the water gate');
  yield* go(c, 31);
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
      earth: 'Pushes the stone over Air, holds the plate that opens the mist gate, and rides Water over the water.',
      water: 'Wades Earth over the water to the gate the stone opens.',
      air: 'Wears the stone over the mist and leaves it on the key grating.',
    },
  },
};
