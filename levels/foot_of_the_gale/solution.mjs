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
  for (let t = 0; c.tx > 4.6; t++) {
    if (t > 120) throw new Error(`${c.me.element} could not get into the second gale`);
    yield IN_LEFT | (t < 12 ? IN_JUMP : 0);
  }
  yield* ride(c, 4, c.me.element === 'air' ? 8.5 : 10);
}

const inVault = (c, el) => c.player(el).x > 29.6 * TILE && c.player(el).y > 16 * TILE;

/** Walk into the down-gale and hover at its top until Earth stills it, then drop to my door. */
function* descend(c, col, door) {
  yield* until(c, () => c.tx >= col, IN_RIGHT, 900, `the down-gale at ${col}`);
  yield* until(c, () => !on(c, 'gale3'), 0, 3000, 'Earth to still the down-gale');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE, 0, 300, 'the vault floor');
  yield* go(c, door);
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
  yield* climbOnto(c, 'fire');
  c.flag('earthOnFire');
  yield* until(c, () => c.has('inLoft'), 0, 900, 'Fire to carry me up');
  yield* until(c, () => c.tx >= 24.4, IN_RIGHT, 600, 'the down-gale'); // under the others, straight through it
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE, 0, 300, 'the vault floor');
  yield* go(c, 21.3);
  yield* jump(c, -1); // the gem at the far end of the vault
  yield* go(c, 23, { tol: 3 }); // the plate that stills the down-gale
  c.flag('foot3');
  yield* until(c, () => inVault(c, 'water') && inVault(c, 'air') && inVault(c, 'fire'), 0, 3000, 'everyone in the vault');
  yield* go(c, 29);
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
  yield* go(c, 7.5, { tol: 4 });
  for (let t = 0; c.tx > 4.6; t++) {
    if (t > 120) throw new Error('air could not get into the second gale');
    yield IN_LEFT | (t < 12 ? IN_JUMP : 0);
  }
  yield* until(c, () => c.bottom / TILE < 1.95, 0, 300, 'the top of the second gale');
  yield* until(c, () => c.tx <= 1.7, IN_LEFT, 200, 'the mist nook'); // through the slot at the top
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing on the mist');
  yield* go(c, 1);
  yield* jump(c, 0); // the gem over the mist
  c.flag('airUp2');
  yield* until(c, () => c.has('earthOnFire'), 0, 1200, 'Earth on Fire');
  yield* interact(c);
  for (let t = 0; c.tx < 4.3; t++) { // back out through the slot into the blowing gale
    if (t > 120) throw new Error('air could not leave the mist nook');
    yield IN_RIGHT | (t < 20 ? IN_JUMP : 0);
  }
  yield* ride(c, 4, 9);
  yield* descend(c, 25.2, 33);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* until(c, () => c.has('waterUp'), 0, 900, 'Water upstairs');
  yield* go(c, 14, { tol: 4 });
  yield* ride(c, 11, 12.5);
  c.flag('fireUp');
  yield* go(c, 10);
  yield* jump(c, 0); // the gem under the gallery roof
  yield* go(c, 5, { tol: 4 }); // through the little gust, down onto the lava under gale 2
  yield* until(c, () => c.has('earthOnFire') && on(c, 'gale2c'), 0, 3000, 'Earth on my head, and the clock');
  yield* ride(c, 4, 6.6);
  c.flag('inLoft');
  yield* go(c, 12);
  yield* descend(c, 24.4, 31);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* until(c, () => c.has('foot1') && on(c, 'gale1'), IN_RIGHT, 600, 'Earth on the foot plate');
  yield* go(c, 15, { tol: 4 });
  yield* ride(c, 11, 16.2);
  c.flag('waterUp');
  yield* until(c, () => c.tx >= 18.3, IN_RIGHT, 400, 'onto the water');
  yield* jump(c, 1, { steerUntil: 20.5 }); // a hop over her own water for the gem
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
  yield* descend(c, 26.2, 35);
};


const idle = function* (c) { yield* until(c, () => false, 0, 6000, 'nothing'); };

// ---- shortcuts that must fail ----------------------------------------------------------------

/** Fire tries to keep the first gale blowing from its foot plate in Earth's place. */
const fireHoldsFoot1 = function* (c) {
  yield* go(c, 16, { tol: 4 }); // into the little gust over the plate: it lifts him off it
  yield* until(c, () => false, 0, 6000, 'nothing');
};
/** ...while Water waits in the gale to be carried up. */
const waterWaitsInGale1 = function* (c) {
  yield* until(c, () => c.player('fire').x > 15.5 * TILE, 0, 600, 'Fire in the alcove');
  yield* go(c, 15, { tol: 4 });
  yield* until(c, () => c.bottom < 10.6 * TILE, 0, 1200, 'the gale to lift water');
};

/** Fire tries to carry Earth up the first (2.0) gale while Water runs the clock. */
const earthOnFire1 = function* (c) {
  yield* go(c, 16, { tol: 3 });
  c.flag('foot1');
  yield* until(c, () => c.has('waterUp'), 0, 2000, 'Water upstairs');
  yield* go(c, 15, { tol: 3 });
  yield* until(c, () => c.has('fireAtFoot1'), 0, 600, 'Fire under the gale');
  yield* climbOnto(c, 'fire');
  c.flag('carry1');
};
const fireCarries1 = function* (c) {
  yield* until(c, () => c.has('waterUp') && !on(c, 'gale1') && midX(c, 'earth') < 16, 0, 2000, 'Earth off the plate');
  yield* go(c, 14, { tol: 4 });
  c.flag('fireAtFoot1');
  yield* until(c, () => c.has('carry1'), 0, 600, 'Earth on my head');
  yield* until(c, () => on(c, 'gale1'), 0, 600, 'the clock');
  yield* until(c, () => c.bottom < 10.6 * TILE, 0, 400, 'the gale to lift fire carrying earth');
};
const waterClock1 = function* (c) {
  yield* until(c, () => c.has('foot1') && on(c, 'gale1'), IN_RIGHT, 600, 'Earth on the foot plate');
  yield* go(c, 15, { tol: 4 });
  yield* ride(c, 11, 16.2);
  c.flag('waterUp');
  yield* until(c, () => c.tx >= 21.9, IN_RIGHT, 400, 'over the water');
  yield* until(c, () => c.has('carry1') && c.player('earth').y < c.player('fire').y, 0, 900, 'Earth on Fire');
  yield* interact(c);
  yield* until(c, () => false, 0, 600, 'nothing');
};

/** Fire tries to work the second clock himself (so Air could carry Earth): the nook is mist. */
const fireToMist = function* (c) {
  yield* until(c, () => c.has('waterUp'), 0, 900, 'Water upstairs');
  yield* go(c, 14, { tol: 4 });
  yield* ride(c, 11, 12.5);
  c.flag('fireUp');
  yield* go(c, 10);
  yield* go(c, 5, { tol: 4 });
  yield* until(c, () => c.has('foot2') && on(c, 'gale2'), 0, 3000, 'Earth on the second plate');
  for (let t = 0; c.tx > 4.6; t++) {
    if (t > 120) throw new Error('fire could not get into the second gale');
    yield IN_LEFT | (t < 12 ? IN_JUMP : 0);
  }
  yield* until(c, () => c.bottom / TILE < 2.95, 0, 300, 'the top of the second gale');
  yield* until(c, () => c.tx <= 1.7, IN_LEFT, 200, 'the mist nook');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing in the nook');
  yield* interact(c);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Fire holds the first foot plate instead of Earth', maxTicks: 2000, scripts: { fire: fireHoldsFoot1, water: waterWaitsInGale1, earth: idle, air: idle } },
        { name: 'Fire carries Earth up the first gale on Water\'s clock', maxTicks: 3000, scripts: { fire: fireCarries1, water: waterClock1, earth: earthOnFire1, air: idle } },
        { name: 'Fire works the second clock so Air can carry again', maxTicks: 4000, scripts: { fire: fireToMist, water, earth, air } },
      ],
    },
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
