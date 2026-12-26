import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE } from '../../kit.mjs';
import { go, until, wait, waitFlag } from '../../kit.mjs';
import { climbAboard, hop } from '../_lib.mjs';

// The shaft is x=20-21 (a 1.54 thermal, stilled while something heavy is on the calm plate at x=22).
// Its foot is one tile below the two one-tile-high doorways beside it: the boarding ledge B (x=19)
// and the calm ledge (x=22). Nobody fits through either doorway with a rider on their head.
const T = TILE;
export const HOLE = 30;       // the hole at the end of the stone's slot, down to the sealed corridor

export const calm = (c) => c.ent('calm').s.on === 1;
export const inFoot = (c) => c.me.grounded === 1 && c.bottom === 19 * T;

/** Down off the boarding ledge into the shaft foot, then up onto the calm ledge (one-tile roof). */
export function* crossShaft(c) {
  yield* until(c, () => c.tx >= 20.3 && inFoot(c), IN_RIGHT, 300, 'down into the shaft foot');
  for (let t = 0; t < 120; t++) {
    yield IN_RIGHT | (t < 12 ? IN_JUMP : 0);
    if (t > 5 && c.me.grounded === 1 && c.bottom === 18 * T && c.tx >= 22.2) break;
  }
  yield* go(c, 22);
}

/** Up out of the shaft foot onto the calm ledge (from wherever in the foot). */
export function* footToCalm(c) {
  for (let t = 0; t < 160; t++) {
    yield IN_RIGHT | (t % 40 < 12 ? IN_JUMP : 0);
    if (t > 5 && c.me.grounded === 1 && c.bottom === 18 * T && c.tx >= 22.2) break;
  }
  yield* go(c, 22);
}

/** Hop right over the one-tile gap at `gx`, taking off at `takeoff`, then walk on to `toX`. */
export function* hopOver(c, gx, toX, takeoff) {
  yield* go(c, gx - 2);
  let at = -1;
  for (let t = 0; t < 120; t++) {
    if (at < 0 && c.tx >= takeoff) at = t;
    yield IN_RIGHT | (at >= 0 && t - at < 7 ? IN_JUMP : 0);
    if (at >= 0 && t - at > 5 && c.me.grounded === 1) break;
  }
  if (c.tx < gx + 0.9) throw new Error(`${c.me.element} fell short of x=${gx} (${c.tx.toFixed(2)})`);
  yield* go(c, toX);
}

/** Air: ride the wind to the top and step out on side `dir` (-1 the pad nook, +1 the loft). */
export function* rideUp(c, what, dir) {
  yield* until(c, () => c.me.y < 3 * T, 0, 900, what);
  yield* until(c, () => c.me.grounded === 1 && (dir > 0 ? c.tx >= 21.9 : c.tx <= 20.1), dir > 0 ? IN_RIGHT : IN_LEFT, 300, 'out of the wind');
  yield* go(c, dir > 0 ? 22 : 19, { tol: 2 });
}

/** Air: step back into the wind, keep over the tile beside the calm ledge until it is stilled, drop to the foot. */
export function* hoverThenDrop(c) {
  for (let t = 0; !inFoot(c); t++) {
    const d = c.cx - 21.5 * T;
    yield d > 2 ? IN_LEFT : d < -2 ? IN_RIGHT : 0;
    if (t > 6000) throw new Error('air never came down the shaft');
  }
}

/** Earth, on the calm plate with Air in the shaft foot: step off onto Air's head and ride up. */
export function* boardFromTheCalm(c) {
  yield* until(c, () => c.player('air').y > 18 * T && c.player('air').vy === 0, 0, 1200, 'Air to land below');
  const airCx = () => c.player('air').x + 10;
  for (let t = 0; c.bottom >= 3 * T; t++) {
    const d = c.cx - airCx();
    yield d > 2 ? IN_LEFT : d < -2 ? IN_RIGHT : 0;
    if (t > 900) throw new Error(`earth never rode up (at ${c.tx.toFixed(2)}, ${(c.bottom / T).toFixed(2)})`);
  }
}

/** Earth, set down in the loft: the stone along the slot, over the ice and down the hole. */
export function* stoneDownTheHole(c) {
  yield* until(c, () => c.tx >= 23.4, IN_RIGHT, 200, 'off Air');
  yield* until(c, () => c.ent('stone').s.y > 6 * T, IN_RIGHT, 900, 'the stone down the hole');
}

/** Earth: follow the stone down the hole, step off it, push it onto the key plate, walk back to the calm. */
export function* followAndDeliver(c) {
  yield* go(c, 29);
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 16 * T, IN_RIGHT, 300, 'down the hole after it');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * T && c.tx < 29.6, IN_LEFT, 200, 'off the stone');
  yield* until(c, () => c.ent('key').s.on === 1, IN_RIGHT, 600, 'the stone onto the key plate');
  yield* until(c, () => c.ent('hatch').s.open >= 30, 0, 200, 'the corridor door');
  yield* go(c, 22);
}

/** Earth's walk home from where Air sets him down. */
export function* earthHome(c) {
  yield* until(c, () => c.tx >= 23.4, IN_RIGHT, 200, 'off Air');
  yield* hopOver(c, HOLE, 31, 29.5);
  yield* go(c, 38);
  yield* hop(c);                                     // Earth's gem, up in the corner
  yield* go(c, 37);
}

/** Air's walk home once Earth is off. */
export function* airHome(c) {
  yield* until(c, () => c.player('earth').x > 24 * T, 0, 300, 'Earth to step off');
  yield* go(c, 28);
  yield* hopOver(c, HOLE, 31, 29.5);
  yield* go(c, 34);
  yield* hop(c);                                     // Air's gem, over the loft floor
  yield* go(c, 35);
}

/** Water: from the boarding ledge onto Air's head in the foot, ride up, step off onto the pad. */
export function* waterBoardsAndFreezes(c) {
  yield* go(c, 18);
  yield* until(c, () => c.player('air').y > 18 * T && c.player('air').vy === 0 && calm(c), 0, 3000, 'Air in the stilled foot');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === c.player('air').y, IN_RIGHT, 200, 'onto Air');
  yield* wait(c, 5);
  c.flag('aboard');
  yield* until(c, () => c.bottom < 4 * T, 0, 900, 'the ride up');
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 5 * T && c.tx < 19.5, IN_LEFT, 300, 'off Air onto the pad');
  yield* go(c, 18);                                  // the freeze pad: the pool in the slot is ice for good
}

/** Water: wait for the gate and Air, then over the shaft top, along the slot and home. */
export function* waterHome(c) {
  yield* until(c, () => c.ent('gate').s.open >= 120 && c.player('air').x > 24 * T, 0, 6000, 'the loft gate');
  yield* go(c, 18);
  let at = -1;
  for (let t = 0; t < 150; t++) {
    if (at < 0 && c.tx >= 19.3) at = t;
    yield IN_RIGHT | (at >= 0 && t - at < 14 ? IN_JUMP : 0);
    if (at >= 0 && t - at > 5 && c.me.grounded === 1) break;
  }
  if (c.tx < 21.9) throw new Error(`water fell into the shaft (${c.tx.toFixed(2)})`);
  yield* go(c, 28);
  yield* hopOver(c, HOLE, 31, 29.5);
  yield* go(c, 36);
}

/** Air: from the start hall down into the left tile of the shaft foot (the calm has to be on). */
export function* airIntoFoot(c) {
  yield* go(c, 19);
  yield* until(c, () => c.tx >= 19.9 && c.me.grounded === 1, IN_RIGHT, 200, 'into the shaft foot');
  yield* go(c, 20, { tol: 2 });
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // 1. still the wind so Water can board Air; stepping off the calm is what launches them
  yield* go(c, 19);
  yield* crossShaft(c);
  c.flag('calm1');
  yield* waitFlag(c, 'aboard');
  yield* go(c, 23);
  // 2. once the pool is ice: back onto the calm, call Air down, board her from the plate
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 2000, 'the pool to freeze');
  yield* go(c, 22);
  yield* boardFromTheCalm(c);
  yield* waitFlag(c, 'air_out');
  // 3. the stone down the hole, and Earth after it: it opens the corridor door and the loft gate
  yield* stoneDownTheHole(c);
  yield* followAndDeliver(c);
  // 4. on the calm again: call Air down, board her, ride up and go home
  yield* boardFromTheCalm(c);
  yield* waitFlag(c, 'air_out_last');
  yield* earthHome(c);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'calm1');
  yield* airIntoFoot(c);
  yield* rideUp(c, 'the ride with Water', -1);
  yield* until(c, () => c.player('water').x < 19 * T, 0, 200, 'Water to step off');
  yield* hoverThenDrop(c);
  yield* rideUp(c, 'the ride with Earth', 1);
  c.flag('air_out');
  yield* until(c, () => c.player('earth').x > 23 * T, 0, 200, 'Earth to step off');
  yield* hoverThenDrop(c);
  yield* rideUp(c, 'the last ride', 1);
  c.flag('air_out_last');
  yield* airHome(c);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 17);
  yield* hop(c);                                     // Water's gem, by the doorway
  yield* go(c, 9);
  yield* waitFlag(c, 'calm1');
  yield* waterBoardsAndFreezes(c);
  yield* waterHome(c);
};

// ---- cheats that must not work ------------------------------------------------------------------
// 1. Water climbs onto Air in the start hall and Air walks her into the wind. The doorway onto the
//    boarding ledge is one tile high: it scrapes Water off, Air goes up alone, and Water is left below.
const airCarriesWaterIn = function* (c) {
  yield* until(c, () => Math.abs(c.player('water').y + 30 - c.me.y) <= 1 && c.player('water').vy === 0, 0, 600, 'Water on her head');
  yield* until(c, () => c.tx >= 20.3, IN_RIGHT, 300, 'into the shaft with Water aboard');
  yield* wait(c, 600);
};
const waterRidesIn = function* (c) {
  yield* until(c, () => c.player('earth').x < 6 * T, 0, 600, 'Earth out of the way');
  yield* go(c, 11.2);
  yield* climbAboard(c, 'air');
  yield* until(c, () => c.bottom < 6 * T, IN_RIGHT, 900, 'riding Air up the shaft');
};
const earthWaits = function* (c) { yield* go(c, 3); yield* wait(c, 3000); };

// 2. With the wind stilled, Water stands on Air in the foot and they boost (Air jumps, Water jumps off
//    her at the top). The loft is fourteen tiles up and the shaft has no ledge: Water falls back.
const earthStills = function* (c) {
  yield* go(c, 19);
  yield* crossShaft(c);
  yield* wait(c, 3000);
};
const airBoosts = function* (c) {
  yield* waitFlag(c, 'calm_on');
  yield* airIntoFoot(c);
  yield* until(c, () => c.player('water').y + 30 === c.me.y && c.player('water').grounded === 1, 0, 900, 'Water aboard');
  for (let k = 0; k < 4; k++) {
    for (let t = 0; t < 30; t++) yield t < 20 ? IN_JUMP : 0;
    yield* until(c, () => inFoot(c), 0, 300, 'back down');
    yield* wait(c, 30);
  }
};
const waterBoosts = function* (c) {
  yield* until(c, () => calm(c), 0, 600, 'the calm');
  c.flag('calm_on');
  yield* until(c, () => c.player('air').y > 18 * T && c.player('air').vy === 0 && c.player('air').x < 21 * T, 0, 900, 'Air in the foot');
  yield* go(c, 18);
  const airCx = () => c.player('air').x + 10;
  for (let t = 0; !(c.me.grounded === 1 && c.bottom === c.player('air').y); t++) {
    yield c.cx < airCx() - 2 ? IN_RIGHT : 0;
    if (t > 300) throw new Error('water never got onto Air');
  }
  for (let t = 0; t < 1200; t++) {
    const air = c.player('air');
    yield air.vy < -1 && air.vy > -4 ? IN_JUMP : 0;    // jump off her near the top of her jump
    if (c.bottom < 6 * T) return;
  }
  throw new Error('water never got above row 6 by boosting');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['water', 'earth', 'air'],
    scripts: { water, earth, air },
    shortcuts: [
      { name: 'Air carries Water into the wind on her head', scripts: { water: waterRidesIn, earth: earthWaits, air: airCarriesWaterIn }, maxTicks: 3000 },
      { name: 'Water boosts off Air up the stilled shaft', scripts: { water: waterBoosts, earth: earthStills, air: airBoosts }, maxTicks: 3000 },
    ],
  }],
  roles: {
    'water,earth,air': {
      air: 'The only lift: the thermal carries her and one rider, and nobody else.',
      water: 'Rides up first to the freeze pad that turns the pool in the stone\'s slot to ice.',
      earth: 'Keeps the calm so riders can board, launches each ride by stepping off it, and moves the stone.',
    },
  },
};
