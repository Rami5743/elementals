// Foot of the Gale: a gale lifts everyone but Earth, and blows only while something stays on the
// plate at its foot (only Earth can: a little gust over the plate lifts anybody else off it) or
// while a partner's clock upstairs runs. So Earth keeps each gale for the others and goes up last
// on someone's head, inside the clock a partner starts from his or her own liquid: Water's for the
// first gale, with Air carrying; Air's for the second, which is strong enough for Fire to carry
// Earth from the lava under it.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, FOREVER, go, jump, runJump, until, interact, gone, goHome } from '../../kit.mjs';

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
  yield* until(c, () => c.tx >= 19.3, IN_RIGHT, 400, 'onto the water');
  yield* jump(c, 0); // a hop on her own water for the gem
  yield* until(c, () => c.tx >= 21.9, IN_RIGHT, 400, 'over the water');
  yield* until(c, () => c.has('carry1') && c.player('earth').y < c.player('air').y, 0, 900, 'Earth on Air');
  yield* interact(c);
  yield* until(c, () => c.has('inGallery'), 0, 600, 'Air and Earth in the gallery');
  yield* go(c, 17.5, { tol: 4 });
  yield* runJump(c, 17.5, 16.2, 12.6); // back across the top of gale 1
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


// ---- the same solution as each player's steps (computer partners) ------------------------------

const H = { fire: 30, water: 30, earth: 30, air: 28 };
const feet = (c, el) => (c.player(el).y + H[el]) / TILE; // feet, in tiles
const upstairs = (c, el) => feet(c, el) < 11.15 && !(midX(c, el) > 13.9 && midX(c, el) < 16.05); // anywhere above gale 1, out of its shaft
const loft = (c, el) => feet(c, el) < 4.15 && ((midX(c, el) > 6 && midX(c, el) < 23.9) || midX(c, el) < 3.6); // loft or mist nook, not a shaft
const vault = (c, el) => feet(c, el) > 16.5 && c.player(el).x > 20.5 * TILE;
const homeFree = (c, el) => vault(c, el) && c.player(el).x > 27 * TILE;
const onHead = (c, top, bottom) => Math.abs(c.player(top).y + H[top] - c.player(bottom).y) < 4 && Math.abs(midX(c, top) - midX(c, bottom)) < 0.7;
const grounded = (c) => c.me.grounded === 1;

/** Into the gale under me, wait for it to lift me, then off at the top onto `land`. */
function* rideWhenBlowing(c, galeId, floorRow, land) {
  yield* until(c, () => on(c, galeId) || c.bottom / TILE < floorRow, 0, FOREVER, 'the gale');
  yield* ride(c, floorRow, land, FOREVER);
}

/** Drop into the down-gale's column `col`, hover until Earth stills it, then land in the vault. */
function* hoverAndDrop(c, col) {
  if (!vault(c, c.me.element)) {
    yield* until(c, () => c.tx >= col || vault(c, c.me.element), IN_RIGHT, FOREVER, `the down-gale at ${col}`);
    yield* until(c, () => !on(c, 'gale3') && grounded(c) && c.bottom >= 19 * TILE, 0, FOREVER, 'the vault floor');
  }
}

/** @type {import('../../kit.mjs').Companion} */
const earthSteps = [
  {
    say: 'Holding the first gale for you',
    done: (c) => (upstairs(c, 'fire') && upstairs(c, 'water')) || upstairs(c, 'earth') || loft(c, 'earth') || vault(c, 'earth'),
    *run(c) {
      yield* go(c, 16, { tol: 3 });
      yield* until(c, () => upstairs(c, 'fire') && upstairs(c, 'water'), 0, FOREVER, 'Fire and Water upstairs');
    },
  },
  {
    say: 'Climbing onto Air: work your clock, Water',
    done: (c) => upstairs(c, 'earth') || loft(c, 'earth') || vault(c, 'earth'),
    *run(c) {
      if (!onHead(c, 'earth', 'air')) {
        yield* go(c, 15, { tol: 3 });
        yield* until(c, () => feet(c, 'air') > 19.8 && midX(c, 'air') < 15 && midX(c, 'air') > 13.8, 0, FOREVER, 'Air under the gale');
        yield* climbOnto(c, 'air');
      }
      yield* until(c, () => upstairs(c, 'earth') || !onHead(c, 'earth', 'air'), 0, FOREVER, 'Air to carry me up');
    },
  },
  {
    say: 'Holding the second gale for you',
    done: (c) => (loft(c, 'air') && loft(c, 'water')) || loft(c, 'earth') || vault(c, 'earth'),
    *run(c) {
      yield* go(c, 6, { tol: 3 });
      yield* until(c, () => loft(c, 'air') && loft(c, 'water'), 0, FOREVER, 'Air and Water in the loft');
    },
  },
  {
    say: 'Climbing onto Fire: work your clock, Air',
    done: (c) => loft(c, 'earth') || vault(c, 'earth'),
    *run(c) {
      if (!onHead(c, 'earth', 'fire')) {
        yield* until(c, () => feet(c, 'fire') > 10.8 && midX(c, 'fire') > 4.9 && midX(c, 'fire') < 6, 0, FOREVER, 'Fire on the lava');
        yield* climbOnto(c, 'fire');
      }
      yield* until(c, () => loft(c, 'earth') || !onHead(c, 'earth', 'fire'), 0, FOREVER, 'Fire to carry me up');
    },
  },
  {
    say: 'Stilling the down-gale for you',
    done: (c) => vault(c, 'earth') && homeFree(c, 'fire') && homeFree(c, 'water') && homeFree(c, 'air'),
    *run(c) {
      if (!vault(c, 'earth')) {
        yield* until(c, () => c.tx >= 24.4, IN_RIGHT, FOREVER, 'the down-gale');
        yield* until(c, () => grounded(c) && c.bottom >= 19 * TILE, 0, 600, 'the vault floor');
      }
      if (!gone(c, 'gem_earth')) {
        yield* go(c, 21.3);
        yield* jump(c, -1);
      }
      yield* go(c, 23, { tol: 3 });
      yield* until(c, () => homeFree(c, 'fire') && homeFree(c, 'water') && homeFree(c, 'air'), 0, FOREVER, 'everyone in the vault');
    },
  },
  goHome(29),
];

/** @type {import('../../kit.mjs').Companion} */
const airSteps = [
  {
    say: 'Staying down to carry Earth',
    done: (c) => (upstairs(c, 'fire') && upstairs(c, 'water')) || upstairs(c, 'air') || loft(c, 'air') || vault(c, 'air'),
    *run(c) {
      yield* go(c, 9);
      yield* until(c, () => upstairs(c, 'fire') && upstairs(c, 'water'), 0, FOREVER, 'the others upstairs');
    },
  },
  {
    say: 'Carrying Earth up the gale',
    done: (c) => upstairs(c, 'earth') || loft(c, 'air') || vault(c, 'air'),
    *run(c) {
      yield* until(c, () => !on(c, 'gale1') && midX(c, 'earth') < 16, 0, FOREVER, 'Earth off the plate');
      yield* go(c, 14, { tol: 4 });
      yield* until(c, () => onHead(c, 'earth', 'air'), 0, FOREVER, 'Earth on my head');
      yield* rideWhenBlowing(c, 'gale1', 11, 11.5);
    },
  },
  {
    say: 'Riding up to the mist for the clock',
    done: (c) => loft(c, 'air') || vault(c, 'air'),
    *run(c) {
      yield* go(c, 9.5, { tol: 4 });
      yield* until(c, () => on(c, 'gale2') && midX(c, 'earth') < 7.2 && feet(c, 'water') > 5 && !(midX(c, 'water') < 9 && midX(c, 'water') > 3), 0, FOREVER, 'Earth on the second plate');
      yield* go(c, 7.5, { tol: 4 });
      for (let t = 0; c.tx > 4.6; t++) {
        if (t > 120) throw new Error('air could not get into the second gale');
        yield IN_LEFT | (t < 12 ? IN_JUMP : 0);
      }
      yield* until(c, () => c.bottom / TILE < 1.95, 0, 300, 'the top of the second gale');
      yield* until(c, () => c.tx <= 1.7, IN_LEFT, 200, 'the mist nook');
      yield* until(c, () => grounded(c), 0, 200, 'landing on the mist');
    },
  },
  {
    say: 'Working the clock for Fire and Earth',
    done: (c) => loft(c, 'earth') || vault(c, 'earth'),
    *run(c) {
      if (!gone(c, 'gem_air')) {
        yield* go(c, 1);
        yield* jump(c, 0);
      }
      while (!(loft(c, 'earth') || vault(c, 'earth'))) {
        if (onHead(c, 'earth', 'fire') && !on(c, 'gale2c')) yield* interact(c);
        else yield 0;
      }
    },
  },
  {
    say: 'Waiting in the down-gale for Earth',
    done: (c) => vault(c, 'air'),
    *run(c) {
      if (c.tx < 4) {
        for (let t = 0; c.tx < 6.6; t++) { // out through the slot and across the top of the shaft
          if (t > 240) throw new Error('air could not leave the mist nook');
          yield IN_RIGHT | (t < 20 ? IN_JUMP : 0);
        }
        yield* until(c, () => grounded(c), IN_RIGHT, 300, 'the loft');
      }
      yield* hoverAndDrop(c, 25.2);
    },
  },
  goHome(33),
];

/** @type {import('../../kit.mjs').Companion} */
const fireSteps = [
  {
    say: 'Riding the gale while Earth holds it',
    done: (c) => upstairs(c, 'fire') || loft(c, 'fire') || vault(c, 'fire'),
    *run(c) {
      yield* until(c, () => on(c, 'gale1'), 0, FOREVER, 'Earth on the foot plate');
      yield* go(c, 14, { tol: 4 });
      yield* rideWhenBlowing(c, 'gale1', 11, 12.5);
    },
  },
  {
    say: 'Waiting on the lava to carry Earth',
    done: (c) => loft(c, 'fire') || vault(c, 'fire'),
    *run(c) {
      if (!gone(c, 'gem_fire')) {
        yield* go(c, 10);
        yield* jump(c, 0);
      }
      yield* go(c, 5, { tol: 4 });
      yield* until(c, () => onHead(c, 'earth', 'fire') && on(c, 'gale2c'), 0, FOREVER, 'Earth on my head, and the clock');
      yield* ride(c, 4, 6.6);
    },
  },
  {
    say: 'Waiting in the down-gale for Earth',
    done: (c) => vault(c, 'fire'),
    *run(c) { yield* hoverAndDrop(c, 24.4); },
  },
  goHome(31),
];

/** @type {import('../../kit.mjs').Companion} */
const waterSteps = [
  {
    say: 'Riding the gale while Earth holds it',
    done: (c) => upstairs(c, 'water') || loft(c, 'water') || vault(c, 'water'),
    *run(c) {
      yield* until(c, () => on(c, 'gale1'), 0, FOREVER, 'Earth on the foot plate');
      yield* go(c, 15, { tol: 4 });
      yield* rideWhenBlowing(c, 'gale1', 11, 16.2);
    },
  },
  {
    say: 'Working the clock for Air and Earth',
    done: (c) => upstairs(c, 'earth') || loft(c, 'earth') || vault(c, 'earth') || loft(c, 'water') || vault(c, 'water'),
    *run(c) {
      if (c.tx < 17) {
        yield* until(c, () => c.tx >= 19.3, IN_RIGHT, 400, 'onto the water');
        if (!gone(c, 'gem_water')) yield* jump(c, 0);
        yield* until(c, () => c.tx >= 21.9, IN_RIGHT, 400, 'over the water');
      }
      while (!upstairs(c, 'earth')) {
        if (onHead(c, 'earth', 'air') && !on(c, 'gale1') && feet(c, 'air') > 19) yield* interact(c);
        else yield 0;
      }
    },
  },
  {
    say: 'Riding the second gale while Earth holds it',
    done: (c) => loft(c, 'water') || vault(c, 'water'),
    *run(c) {
      if (c.tx > 13.5) {
        yield* go(c, 17.5, { tol: 4 });
        yield* runJump(c, 17.5, 16.2, 12.6);
        yield* until(c, () => grounded(c) && c.bottom <= 11 * TILE, IN_LEFT, 300, 'the gallery');
      }
      yield* go(c, 8.5, { tol: 4 });
      yield* until(c, () => on(c, 'gale2') && midX(c, 'earth') < 7.2 && (loft(c, 'air') || feet(c, 'air') < 7), 0, FOREVER, 'Earth on the plate, and Air gone up');
      yield* intoGale2(c);
    },
  },
  {
    say: 'Waiting in the down-gale for Earth',
    done: (c) => vault(c, 'water'),
    *run(c) { yield* hoverAndDrop(c, 26.2); },
  },
  goHome(35),
];

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      companions: { fire: fireSteps, water: waterSteps, earth: earthSteps, air: airSteps },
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
