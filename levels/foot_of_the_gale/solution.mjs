// Foot of the Gale: two gales lift everyone but Earth, and blow only while something stays on the
// plate at their foot (only Earth can: the wind lifts anybody else off it) or while a partner's
// clock upstairs runs. So Earth keeps each gale for the others and rides up last on Air's head,
// inside the clock Water (first gale) or Fire (second) starts from her or his own liquid.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, interact, wait } from '../../kit.mjs';

const on = (c, id) => !!c.ent(id).s.on;
const rowOf = (c, el) => (c.player(el).y + 28) / TILE; // feet, in tiles
const at = (c, el, x, tol = 0.6) => Math.abs((c.player(el).x + 11) / TILE - (x + 0.5)) < tol;

/** Ride a gale up from where I stand, then steer right at the top onto the floor at `land`. */
function* ride(c, floorRow, land, max = 600) {
  yield* until(c, () => c.bottom / TILE < floorRow - 0.4, 0, max, 'the gale to carry me up');
  yield* until(c, () => c.tx >= land, IN_RIGHT, 300, `the ledge at ${land}`);
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
}

/** Climb onto a partner's head from beside them. */
function* climbOnto(c, el) {
  for (let t = 0; t < 160; t++) {
    const p = c.player(el);
    const pcx = p.x + 10;
    if (c.me.grounded === 1 && Math.abs(c.bottom - p.y) < 3) return;
    const high = c.bottom < p.y - 2;
    const dir = !high ? (pcx > c.cx ? 0 : 0) : pcx > c.cx + 2 ? IN_RIGHT : pcx < c.cx - 2 ? IN_LEFT : 0;
    yield dir | (t < 16 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not climb onto ${el}`);
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 14, { tol: 3 }); // the foot of the first gale
  c.flag('foot1');
  yield* until(c, () => c.has('waterUp') && c.has('fireUp'), 0, 2000, 'Fire and Water upstairs');
  yield* go(c, 13, { tol: 3 }); // off the plate: the gale dies
  yield* until(c, () => c.has('airAtFoot1'), 0, 600, 'Air under the gale');
  yield* climbOnto(c, 'air');
  c.flag('earthOnAir1');
  yield* until(c, () => c.has('inGallery'), 0, 900, 'Air to carry me up');
  yield* until(c, () => c.tx >= 22.2, IN_RIGHT, 300, 'the foot of the second gale');
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 100, 'landing on the foot');
  yield* go(c, 22, { tol: 3 });
  c.flag('foot2');
  yield* until(c, () => c.has('waterUp2') && c.has('fireUp2'), 0, 2000, 'Fire and Water in the loft');
  yield* go(c, 21, { tol: 3 });
  yield* until(c, () => c.has('airAtFoot2'), 0, 600, 'Air under the second gale');
  yield* climbOnto(c, 'air');
  c.flag('earthOnAir2');
  yield* until(c, () => c.has('inLoft'), 0, 900, 'Air to carry me up again');
  yield* until(c, () => c.tx <= 25.5, IN_LEFT, 300, 'my door');
  yield* go(c, 25);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 9);
  yield* until(c, () => c.has('waterUp') && c.has('fireUp'), 0, 2000, 'the others upstairs');
  yield* until(c, () => !on(c, 'gale1') && c.player('earth').x < 14 * TILE, 0, 300, 'Earth off the plate');
  yield* go(c, 14, { tol: 4 });
  c.flag('airAtFoot1');
  yield* until(c, () => c.has('earthOnAir1'), 0, 600, 'Earth on my head');
  c.flag('carry1');
  yield* ride(c, 11, 18.3);
  c.flag('inGallery');
  yield* until(c, () => c.has('waterUp2') && c.has('fireUp2'), 0, 3000, 'the others in the loft');
  yield* until(c, () => !on(c, 'gale2') && c.player('earth').x < 22 * TILE, 0, 300, 'Earth off the second plate');
  yield* go(c, 22, { tol: 4 });
  c.flag('airAtFoot2');
  yield* until(c, () => c.has('earthOnAir2'), 0, 600, 'Earth on my head');
  c.flag('carry2');
  yield* ride(c, 5, 26.5);
  c.flag('inLoft');
  yield* go(c, 26);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* until(c, () => c.has('waterUp'), 0, 900, 'Water upstairs');
  yield* go(c, 15, { tol: 4 });
  yield* ride(c, 11, 18.5);
  c.flag('fireUp');
  yield* go(c, 23, { tol: 4 });
  yield* until(c, () => c.has('foot2') && on(c, 'gale2'), 0, 3000, 'the second gale');
  yield* ride(c, 5, 30.5);
  c.flag('fireUp2');
  yield* go(c, 32);
  yield* until(c, () => c.tx >= 37.9, IN_RIGHT, 300, 'over the lava');
  yield* until(c, () => c.has('carry2') && c.player('earth').y < c.player('air').y, 0, 900, 'Earth on Air');
  yield* interact(c);
  yield* until(c, () => c.has('inLoft'), 0, 600, 'Air and Earth in the loft');
  yield* go(c, 28);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* until(c, () => c.has('foot1') && on(c, 'gale1'), IN_RIGHT, 600, 'Earth on the foot plate');
  yield* go(c, 15, { tol: 4 });
  yield* ride(c, 11, 17.5);
  c.flag('waterUp');
  yield* go(c, 24);
  yield* until(c, () => c.tx >= 28.9, IN_RIGHT, 300, 'over the water');
  yield* until(c, () => c.has('carry1') && c.player('earth').y < c.player('air').y, 0, 900, 'Earth on Air');
  yield* interact(c);
  yield* until(c, () => c.has('inGallery'), 0, 600, 'Air and Earth in the gallery');
  yield* go(c, 23, { tol: 4 });
  yield* until(c, () => on(c, 'gale2') && c.has('fireUp2'), 0, 900, 'the second gale');
  yield* ride(c, 5, 27.5);
  c.flag('waterUp2');
  yield* go(c, 27);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    { elements: ['fire', 'water', 'earth', 'air'], scripts: { fire, water, earth, air } },
  ],
  roles: {
    'fire,water,earth,air': {
      earth: 'Holds both foot plates (the wind lifts anyone else off them) and rides up last, twice, on Air.',
      air: 'Stays behind at each gale to carry Earth up it.',
      water: 'Starts the first clock from her water nook while Air carries Earth.',
      fire: 'Starts the second clock from his lava basin while Air carries Earth.',
    },
  },
};
