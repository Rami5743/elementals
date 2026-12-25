// Root Cellar: the bridge over the cellar stands only while someone holds the plate down below.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, drop, go, jump, until, wait } from '../../kit.mjs';
import { climbAboard, rideAlong } from '../_lib.mjs';

export const lidShut = (c) => c.ent('lid').s.open === 0;
export const liftAtBottom = (c) => c.ent('lift').s.y === 18 * TILE;

/** Drop down the lift shaft from its top at x=15 and get off at the bottom. */
export function* downTheShaft(c) {
  yield* go(c, 15);
  for (let tries = 0; tries < 4 && c.bottom < 18 * TILE; tries++) {
    // wait until the lift has just left the top on its way down, then drop onto it and ride
    let last = c.ent('lift').s.y;
    yield* until(c, () => {
      const y = c.ent('lift').s.y, down = y > last;
      last = y;
      return down && y > 8.5 * TILE && y < 10 * TILE;
    }, 0, 1200, 'the lift to start down');
    yield* drop(c);
    yield* until(c, () => c.me.grounded === 1 && (c.bottom >= 18 * TILE || c.bottom <= 8 * TILE), 0, 1200, 'the bottom of the shaft');
  }
  if (c.bottom < 18 * TILE) throw new Error(`${c.me.element} never got down the shaft`);
}

/** Ride the loop lift up from the cellar to the top of the shaft. */
export function* upTheShaft(c) {
  yield* go(c, 16);
  yield* until(c, () => liftAtBottom(c), 0, 1200, 'the lift to come down');
  yield* go(c, 15, { noHop: true });
  yield* until(c, () => c.bottom <= 8 * TILE && c.me.grounded === 1, 0, 1200, 'the top of the shaft');
}

/** @type {import('../../kit.mjs').Script} */
export const fire = function* (c) {
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 3000, 'the pool to freeze');
  yield* go(c, 14);
  yield* until(c, () => lidShut(c), 0, 3000, 'the bridge');
  yield* go(c, 31); // the torch: it lights the gale that is Fire's own way out of the cellar
  yield* until(c, () => c.ent('torch').s.on === 1, IN_RIGHT, 120, 'the torch');
  yield* go(c, 32);
  yield* jump(c, 0); // the gem over the torch
  yield* go(c, 31);
  yield* until(c, () => lidShut(c), 0, 3000, 'the bridge');
  yield* downTheShaft(c);
  yield* go(c, 20);
  c.flag('relieved');
  yield* until(c, () => c.has('waterAcross'), 0, 6000, 'Water to cross');
  yield* go(c, 27); // into the lava crawl, where the gale takes him
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 8 * TILE && c.tx >= 28, IN_RIGHT, 900, 'out of the gale');
  yield* go(c, 34);
};

/** @type {import('../../kit.mjs').Script} */
export const water = function* (c) {
  yield* go(c, 18); // over her pool, off the edge into the cellar, onto the freeze pad
  yield* jump(c, -1, { steerUntil: 17.5, hold: 12 }); // the gem beside the pad (the ice lasts five seconds after she steps off)
  yield* go(c, 18);
  yield* until(c, () => c.player('fire').x >= 13 * TILE, 0, 3000, 'Fire across the pool');
  yield* go(c, 21); // the plate: the bridge goes up
  yield* until(c, () => c.has('relieved'), 0, 6000, 'Fire to take over');
  yield* upTheShaft(c);
  for (let t = 0; t < 1200 && c.tx < 23.6; t++) yield IN_RIGHT;
  c.flag('waterAcross');
  yield* go(c, 37);
};


// ---- shortcuts that must fail ----

/** Fire rides on Water's head through the pool tunnel instead of waiting for the ice. */
export const fireRidesTheSwimmer = function* (c) {
  yield* until(c, () => c.has('ferryReady'), 0, 600, 'Water at the pool');
  yield* go(c, 5);
  yield* climbAboard(c, 'water');
  c.flag('aboard');
  yield* rideAlong(c, 'water', () => c.tx >= 13.5, 1200);
  yield* go(c, 14);
};
export const waterFerries = function* (c) {
  yield* go(c, 6);
  c.flag('ferryReady');
  yield* until(c, () => c.has('aboard'), 0, 600, 'Fire aboard');
  yield* until(c, () => c.tx >= 14, IN_RIGHT, 900, 'the far side of the pool');
};

/** Both drop into the cellar and try to throw one of them up onto the far bank (a boost). */
export const waterThrows = function* (c) {
  yield* go(c, 18);
  yield* until(c, () => c.player('fire').x >= 13 * TILE, 0, 3000, 'Fire across the pool');
  yield* go(c, 21);
  yield* until(c, () => c.has('fireOnHead'), 0, 3000, 'Fire on her head');
  for (let i = 0; i < 6; i++) {
    yield* wait(c, 20);
    for (let t = 0; t < 30; t++) yield IN_JUMP; // straight up, so Fire jumps off at the top of her jump
    yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
  }
  yield* wait(c, 600);
};
export const fireThrown = function* (c) {
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 3000, 'the pool to freeze');
  yield* downTheShaft(c);
  yield* until(c, () => c.player('water').x >= 21 * TILE, 0, 600, 'Water at the east end');
  yield* go(c, 20);
  yield* climbAboard(c, 'water');
  c.flag('fireOnHead');
  // jump off her head each time she jumps (a boost), steering for the far bank once high enough
  let best = c.bottom;
  for (let t = 0; t < 900; t++) {
    if (c.bottom <= 8 * TILE && c.me.grounded === 1) break;
    best = Math.min(best, c.bottom);
    const w = c.player('water');
    yield (w.vy < -4 ? IN_JUMP : 0) | (c.bottom < 9 * TILE ? IN_RIGHT : 0);
  }
  if (c.bottom > 8 * TILE) throw new Error(`the boost never lifted Fire's feet above row ${(best / TILE).toFixed(1)}; the far bank is row 8`);
  yield* go(c, 34);
};

/** Water rides Fire's head up the gale out of the cellar, so nobody has to hold the bridge for her. */
export const waterRidesTheGale = function* (c) {
  yield* go(c, 18);
  yield* until(c, () => c.player('fire').x >= 13 * TILE, 0, 3000, 'Fire across the pool');
  yield* go(c, 21);
  yield* until(c, () => c.has('relieved'), 0, 6000, 'Fire back');
  yield* climbAboard(c, 'fire');
  c.flag('aboard');
  for (let t = 0; t < 1500 && c.bottom > 8 * TILE; t++) {
    const f = c.player('fire');
    if (c.me.grounded === 1 && c.bottom !== f.y) throw new Error(`Water was knocked off Fire's head at x=${c.tx.toFixed(1)} (the crawl is one tile high)`);
    const d = f.x + 11 - c.cx;
    yield Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
  yield* go(c, 37);
};
export const fireCarriesUpTheGale = function* (c) {
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 3000, 'the pool to freeze');
  yield* go(c, 14);
  yield* until(c, () => lidShut(c), 0, 3000, 'the bridge');
  yield* go(c, 31);
  yield* until(c, () => lidShut(c), 0, 3000, 'the bridge');
  yield* downTheShaft(c);
  yield* go(c, 20);
  c.flag('relieved');
  yield* until(c, () => c.has('aboard'), 0, 600, 'Water aboard');
  yield* go(c, 27);
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 8 * TILE && c.tx >= 28, IN_RIGHT, 900, 'out of the gale');
  yield* go(c, 34);
};

/** Fire holds the bridge first: Water crosses, but nobody can light Fire's way out. */
export const waterCrossesFirst = function* (c) {
  yield* go(c, 18);
  yield* until(c, () => c.has('fireHolds'), 0, 3000, 'Fire on the plate');
  yield* upTheShaft(c);
  yield* go(c, 31); // she walks past the torch: only Fire can light it
  yield* go(c, 37);
};
export const fireHoldsFirst = function* (c) {
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 3000, 'the pool to freeze');
  yield* go(c, 14);
  yield* downTheShaft(c);
  yield* go(c, 20);
  c.flag('fireHolds');
  yield* until(c, () => c.player('water').inDoor === 1, 0, 3000, 'Water home');
  yield* go(c, 27);
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 8 * TILE && c.tx >= 28, IN_RIGHT, 900, 'out of the gale');
  yield* go(c, 34);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water'],
    scripts: { fire, water },
    shortcuts: [
      { name: 'Fire rides on Water through the pool tunnel', scripts: { fire: fireRidesTheSwimmer, water: waterFerries } },
      { name: 'Water throws Fire out of the cellar onto the far bank', scripts: { fire: fireThrown, water: waterThrows } },
      { name: 'Water rides Fire up the gale', scripts: { fire: fireCarriesUpTheGale, water: waterRidesTheGale } },
      { name: 'Fire holds the bridge first', scripts: { fire: fireHoldsFirst, water: waterCrossesFirst } },
    ],
  }],
  roles: {
    'fire,water': {
      fire: 'Crosses on the ice and the bridge, lights the torch that starts his own way out, comes back and holds the bridge.',
      water: 'Freezes the pool from the cellar, holds the bridge for Fire, then climbs out and crosses it.',
    },
  },
};
