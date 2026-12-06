// Foot of the Gale: a gale lifts everyone but Earth, and blows only while something stays on the
// plate at its foot (only Earth can: a little gust over the plate lifts anybody else off it) or
// while a partner's clock upstairs runs. So Earth keeps each gale for the others and goes up last
// on someone's head, inside the clock a partner starts from his or her own liquid: Water's for the
// first gale, with Air carrying; Air's for the second, which is strong enough for Fire to carry
// Earth from the lava under it.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, interact } from '../../kit.mjs';

const on = (c, id) => !!c.ent(id).s.on;
const WIDTH = { fire: 22, water: 22, earth: 26, air: 20 };
const midX = (c, el) => (c.player(el).x + WIDTH[el] / 2) / TILE;

/** Rise in a gale until my feet are above the floor at `floorRow`, then steer onto it at `land`. */
function* ride(c, floorRow, land, max = 600) {
  yield* until(c, () => c.bottom / TILE < floorRow - 0.4, 0, max, 'the gale to carry me up');
  const dir = land > c.tx ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => (dir === IN_RIGHT ? c.tx >= land : c.tx <= land), dir, 300, `the floor at ${land}`);
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
}

/** Climb onto a partner's head from beside them. */
function* climbOnto(c, el) {
  for (let t = 0; t < 160; t++) {
    const p = c.player(el);
    const pcx = p.x + WIDTH[el] / 2;
    if (c.me.grounded === 1 && Math.abs(c.bottom - p.y) < 3) return;
    const high = c.bottom < p.y - 2;
    const dir = !high ? 0 : pcx > c.cx + 2 ? IN_RIGHT : pcx < c.cx - 2 ? IN_LEFT : 0;
    yield dir | (t < 16 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not climb onto ${el}`);
}

/** From the gallery, over Earth on the second foot plate and into the rider's column of gale 2. */
function* intoGale2(c) {
  yield* go(c, 7.5, { tol: 4 });
  for (let t = 0; c.tx > 5.5; t++) {
    if (t > 120) throw new Error(`${c.me.element} could not get into the second gale`);
    yield IN_LEFT | (t < 12 ? IN_JUMP : 0);
  }
  yield* ride(c, 4, c.me.element === 'air' ? 8.5 : 10);
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 16, { tol: 3 }); // the plate under the little gust at the foot of gale 1
  c.flag('foot1');
  yield* until(c, () => c.has('waterUp') && c.has('fireUp'), 0, 2000, 'Fire and Water upstairs');
  yield* go(c, 15, { tol: 3 }); // off the plate: the gale dies
  yield* until(c, () => c.has('airAtFoot1'), 0, 600, 'Air under the gale');
  yield* climbOnto(c, 'air');
  c.flag('earthOnAir1');
  yield* until(c, () => c.has('inGallery'), 0, 900, 'Air to carry me up');
  yield* go(c, 6, { tol: 3 }); // off Air's head and on to the second foot plate
  c.flag('foot2');
  yield* until(c, () => c.has('airUp2') && c.has('waterUp2'), 0, 3000, 'Air and Water in the loft');
  yield* go(c, 5, { tol: 3 });
  yield* climbOnto(c, 'fire');
  c.flag('earthOnFire');
  yield* until(c, () => c.has('inLoft'), 0, 900, 'Fire to carry me up');
  yield* go(c, 8);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 9);
  yield* until(c, () => c.has('waterUp') && c.has('fireUp'), 0, 2000, 'the others upstairs');
  yield* until(c, () => !on(c, 'gale1') && midX(c, 'earth') < 16, 0, 300, 'Earth off the plate');
  yield* go(c, 14, { tol: 4 });
  c.flag('airAtFoot1');
  yield* until(c, () => c.has('earthOnAir1'), 0, 600, 'Earth on my head');
  c.flag('carry1');
  yield* ride(c, 11, 11.5);
  c.flag('inGallery');
  yield* until(c, () => c.has('foot2') && on(c, 'gale2'), 0, 900, 'Earth on the second plate');
  yield* intoGale2(c);
  yield* go(c, 13);
  yield* until(c, () => c.tx >= 19.9, IN_RIGHT, 300, 'over the mist');
  c.flag('airUp2');
  yield* until(c, () => c.has('earthOnFire'), 0, 1200, 'Earth on Fire');
  yield* interact(c);
  yield* until(c, () => c.has('inLoft'), 0, 600, 'Fire and Earth in the loft');
  yield* go(c, 9);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* until(c, () => c.has('waterUp'), 0, 900, 'Water upstairs');
  yield* go(c, 14, { tol: 4 });
  yield* ride(c, 11, 12.5);
  c.flag('fireUp');
  yield* go(c, 4, { tol: 4 }); // through the little gust, down onto the lava under gale 2
  yield* until(c, () => c.has('earthOnFire') && on(c, 'gale2c'), 0, 3000, 'Earth on my head, and the clock');
  yield* ride(c, 4, 6.6);
  c.flag('inLoft');
  yield* go(c, 7);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* until(c, () => c.has('foot1') && on(c, 'gale1'), IN_RIGHT, 600, 'Earth on the foot plate');
  yield* go(c, 15, { tol: 4 });
  yield* ride(c, 11, 16.2);
  c.flag('waterUp');
  yield* until(c, () => c.tx >= 21.9, IN_RIGHT, 400, 'over the water');
  yield* until(c, () => c.has('carry1') && c.player('earth').y < c.player('air').y, 0, 900, 'Earth on Air');
  yield* interact(c);
  yield* until(c, () => c.has('inGallery'), 0, 600, 'Air and Earth in the gallery');
  yield* go(c, 16, { tol: 4 });
  yield* jump(c, -1, { steerUntil: 12.6 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 11 * TILE, IN_LEFT, 300, 'the gallery');
  yield* until(c, () => c.has('foot2') && on(c, 'gale2') && c.has('airUp2'), 0, 900, 'Air in the loft');
  yield* intoGale2(c);
  c.flag('waterUp2');
  yield* go(c, 10);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    { elements: ['fire', 'water', 'earth', 'air'], scripts: { fire, water, earth, air } },
  ],
  roles: {
    'fire,water,earth,air': {
      earth: 'Keeps both gales blowing from their foot plates (the little gusts lift anyone else off them) and goes up last each time.',
      air: 'Stays behind to carry Earth up the first gale, then works the second clock from the mist.',
      water: 'Works the first clock from her water nook while Air carries Earth.',
      fire: 'Carries Earth up the strong second gale from the lava under it.',
    },
  },
};
