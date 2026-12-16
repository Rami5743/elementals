// Slingshot: solution and shortcut scripts.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, until, wait } from '../../kit.mjs';
import { climbOnto, rideAlong } from '../_lib.mjs';

const HALL = 19 * TILE;      // hall floor (feet)
export const LIP = 9 * TILE;        // gallery floor (feet)

// --- reading the game -----------------------------------------------------------------------
export const P = (c, e) => c.player(e);
const H = { fire: 30, water: 30, earth: 30, air: 28 };
const W = { fire: 22, water: 22, earth: 26, air: 20 };
const feet = (c, e) => P(c, e).y + H[e];
export const mid = (c, e) => P(c, e).x + W[e] / 2;
export const onHead = (c, top, bottom) => {
  const a = P(c, top), b = P(c, bottom);
  return a.grounded === 1 && Math.abs(feet(c, top) - b.y) <= 1 && Math.abs(mid(c, top) - mid(c, bottom)) < 18;
};
/** Three stacked and settled: everyone in the stack reads this on the same tick. */
const stacked = (c, [lo, mid, top]) => {
  const l = P(c, lo);
  return l.grounded === 1 && feet(c, lo) === HALL && onHead(c, mid, lo) && onHead(c, top, mid) &&
    l.vx === 0 && P(c, mid).vx === 0 && P(c, top).vx === 0 && P(c, top).vy === 0;
};
export const onGalleryOf = (c, e) => P(c, e).grounded === 1 && feet(c, e) === LIP;
export const hatchOpen = (c) => c.ent('hatch').s.open >= 60;
const onGallery = (c, e) => P(c, e).grounded === 1 && feet(c, e) === LIP;

/**
 * The double throw. Everyone in the stack calls this with the same `stack` and their own place in
 * it; they start on the same tick. The bottom jumps at 0, the middle at `d1`, the top at `d2`,
 * and the top steers onto the gallery (to the right) once its feet are above the lip.
 */
export function* doubleThrow(c, stack, d1 = 16, d2 = 34, land = 19, mustLand = true) {
  // The bottom of the stack waits until it has stood settled for a moment, then names the tick the
  // throw starts on; everyone counts from that same tick, whatever order the scripts run in.
  const role = stack.indexOf(c.me.element);
  const key = () => { for (let t = c.state.tick; t <= c.state.tick + 8; t++) if (c.has(`throwAt:${t}`)) return t; return undefined; };
  let startAt;
  if (role === 0) {
    for (let n = 0, t = 0; n < 6; t++) {
      yield 0;
      n = stacked(c, stack) ? n + 1 : 0;
      if (t > 3000) throw new Error(`the stack ${stack.join('<')} never formed`);
    }
    startAt = c.state.tick + 4;
    c.flag(`throwAt:${startAt}`);
  } else {
    yield* until(c, () => key() !== undefined, 0, 3000, `the stack ${stack.join('<')}`);
    startAt = key();
  }
  const at = startAt + [0, d1, d2][role];
  while (c.state.tick < at) yield 0;
  if (role < 2) {
    for (let t = 0; t < 30; t++) yield IN_JUMP;
    yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing after the throw');
    return;
  }
  // the one thrown
  // (Grounded can flicker on for a tick while passing up through the ledges: wait for three.)
  for (let t = 0, g = 0; t < 200 && g < 3; t++) {
    const above = c.bottom <= LIP - 2;
    yield (t < 30 ? IN_JUMP : 0) | (above ? IN_RIGHT : 0);
    g = c.me.grounded === 1 && t > 10 ? g + 1 : 0;
  }
  if (c.bottom !== LIP) {
    if (mustLand) throw new Error(`${c.me.element} was not thrown onto the gallery (bottom ${c.bottom})`);
    return false;
  }
  yield* go(c, land);
  return true;
}

/** Walk right until the wall at x18 stops you: the throw spot, flush under the gallery's lip. */
export function* toWall(c) {
  let last = -1, still = 0;
  for (let t = 0; still < 4; t++) {
    yield IN_RIGHT;
    still = c.me.x === last && c.me.grounded === 1 ? still + 1 : 0;
    last = c.me.x;
    if (t > 900) throw new Error(`${c.me.element} never reached the wall`);
  }
  yield 0;
}
/** Jump straight up where you stand (for a gem overhead). */
export function* hopUp(c) {
  for (let t = 0; t < 4 || c.me.grounded !== 1; t++) { yield t < 30 ? IN_JUMP : 0; if (t > 200) throw new Error('no landing'); }
}
/** Into the gale through the crawl, up to its top, and off it to the right onto the gallery. */
export function* rideGale(c, offAt) {
  yield* go(c, 2);
  yield* until(c, () => c.bottom <= 4 * TILE, 0, 600, 'rising in the gale');
  yield* until(c, () => c.tx >= offAt, IN_RIGHT, 300, 'off the gale onto the gallery');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
}
export const settledOn = (c, e, x0) => P(c, e).grounded === 1 && P(c, e).vx === 0 && mid(c, e) > x0 * TILE;

// --- the solution ---------------------------------------------------------------------------
// Throw 1: Water (bottom), Air, Earth (thrown), with Fire on the hall key.
// Throw 2: Water (bottom), Fire, Air (thrown), with Earth on the gallery's heavy key.
// Then Air keeps the turbine turning, and Fire and Water ride the gale.
export const S1 = ['water', 'air', 'earth'];
export const S2 = ['water', 'fire', 'air'];

// Each player's part, split where recovery.mjs needs to pick it up again.
export const fireToKey = function* (c) {
  yield* go(c, 5);
  yield* hopUp(c);                                   // Fire's gem
  yield* go(c, 8);                                   // hold the hatch from the hall
};
export const fireAfterKey = function* (c) {
  yield* until(c, () => onGallery(c, 'earth') && c.ent('galleryKey').s.on === 1 && c.has('airAside'), 0, 4000, 'Earth on the gallery key');
  yield* go(c, 16);
  yield* climbOnto(c, 'water');
  yield* doubleThrow(c, S2, 16, 32);
  yield* fireUpTheGale(c);
};
export const fireUpTheGale = function* (c) {
  yield* until(c, () => c.ent('gale').s.on === 1, 0, 3000, 'the gale');
  yield* rideGale(c, 4.2);
  yield* go(c, 5);
  c.flag('fireUp');
};
const fire = function* (c) { yield* fireToKey(c); yield* fireAfterKey(c); };

export const waterToWall = function* (c) {
  yield* until(c, () => hatchOpen(c), 0, 600, 'the hatch');
  yield* toWall(c);
};
export const waterAfterThrow1 = function* (c) {
  yield* doubleThrow(c, S2, 16, 32);
  yield* waterUpTheGale(c);
};
export const waterUpTheGale = function* (c) {
  yield* until(c, () => c.has('fireUp'), 0, 3000, 'Fire up the gale');
  yield* rideGale(c, 6.2);
  yield* go(c, 10);
  yield* hopUp(c);                                   // Water's gem
  yield* go(c, 7);
};
const water = function* (c) { yield* waterToWall(c); yield* doubleThrow(c, S1, 16, 36); yield* waterAfterThrow1(c); };

export const airOntoWater = function* (c) {
  yield* until(c, () => hatchOpen(c), 0, 600, 'the hatch');
  yield* go(c, 16);
  yield* until(c, () => settledOn(c, 'water', 16.8), 0, 600, 'Water at the wall');
  yield* climbOnto(c, 'water');
};
export const airAfterThrow1 = function* (c) {
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
  yield* go(c, 12);                                  // step aside while Fire comes over
  c.flag('airAside');
  yield* airSecondThrow(c);
};
export const airSecondThrow = function* (c) {
  yield* until(c, () => onHead(c, 'fire', 'water'), 0, 1500, 'Fire on Water');
  yield* go(c, 16);
  yield* climbOnto(c, 'fire');
  yield* doubleThrow(c, S2, 16, 32, 19);             // onto the gallery
  yield* hopUp(c);                                   // Air's gem, a full jump up
  yield* go(c, 20);                                  // the turbine
  yield* until(c, () => onGallery(c, 'water') && onGallery(c, 'fire'), 0, 4000, 'Fire and Water up');
  yield* go(c, 23);
};
const air = function* (c) { yield* airOntoWater(c); yield* doubleThrow(c, S1, 16, 36); yield* airAfterThrow1(c); };

export const earthOntoAir = function* (c) {
  yield* until(c, () => onHead(c, 'air', 'water'), 0, 1500, 'Air on Water');
  yield* go(c, 16);
  yield* climbOnto(c, 'air');
};
export const earthAfterThrow1 = function* (c) {
  yield* until(c, () => onGallery(c, 'air'), 0, 4000, 'Air on the gallery');
  yield* go(c, 29);
  yield* hopUp(c);                                   // Earth's gem
  yield* go(c, 25);
};
const earth = function* (c) { yield* earthOntoAir(c); yield* doubleThrow(c, S1, 16, 36, 22); yield* earthAfterThrow1(c); };

// --- shortcuts that must fail -----------------------------------------------------------------
// 1. A stack without Air. Air holds the hall key; Water, Fire and Earth do the double throw at its
//    measured best timing (16 and 32 ticks): Earth tops out at 9.6 tiles, short of the 10-tile lip.
const N1 = ['water', 'fire', 'earth'];
const noAir = {
  air: function* (c) { yield* go(c, 8); },
  water: function* (c) { yield* until(c, () => hatchOpen(c), 0, 900, 'the hatch'); yield* toWall(c); yield* doubleThrow(c, N1, 16, 32); },
  fire: function* (c) {
    yield* go(c, 16);
    yield* until(c, () => settledOn(c, 'water', 16.8), 0, 900, 'Water at the wall');
    yield* climbOnto(c, 'water'); yield* doubleThrow(c, N1, 16, 32);
  },
  earth: function* (c) {
    yield* until(c, () => onHead(c, 'fire', 'water'), 0, 900, 'Fire on Water');
    yield* go(c, 16); yield* climbOnto(c, 'fire'); yield* doubleThrow(c, N1, 16, 32, 22);
  },
};

// 2. Air first (she is the one who flies, after all): Earth holds the hall key, Water and Fire throw
//    Air, Air runs the gale, Fire and Water ride it, and Earth walks into the gale after them.
const S0 = ['water', 'fire', 'air'];
const airFirstFire = function* (c) {
  yield* go(c, 16);
  yield* until(c, () => settledOn(c, 'water', 16.8), 0, 900, 'Water at the wall');
  yield* climbOnto(c, 'water'); yield* doubleThrow(c, S0, 16, 32);
  yield* until(c, () => c.ent('gale').s.on === 1, 0, 3000, 'the gale');
  yield* rideGale(c, 4.2); yield* go(c, 5); c.flag('fireUp');
};
const airFirst = {
  earth: function* (c) {
    yield* go(c, 8);
    yield* until(c, () => c.has('fireUp') && onGallery(c, 'water'), 0, 4000, 'Fire and Water up');
    yield* go(c, 2);
    yield* until(c, () => c.bottom <= 8 * TILE, 0, 900, 'Earth rising in the gale');
  },
  water: function* (c) {
    yield* until(c, () => hatchOpen(c), 0, 900, 'the hatch'); yield* toWall(c); yield* doubleThrow(c, S0, 16, 32);
    yield* until(c, () => c.has('fireUp'), 0, 3000, 'Fire up');
    yield* rideGale(c, 6.2); yield* go(c, 7);
  },
  fire: airFirstFire,
  air: function* (c) {
    yield* until(c, () => onHead(c, 'fire', 'water'), 0, 900, 'Fire on Water');
    yield* go(c, 16); yield* climbOnto(c, 'fire'); yield* doubleThrow(c, S0, 16, 32, 20);
    yield* until(c, () => onGallery(c, 'earth'), 0, 5000, 'Earth');
  },
};

// 3. Earth rides up the gale on Water's head: Air goes first as above, and Earth climbs onto Water
//    in the hall and is carried towards the gale. The crawl into its foot is one tile high.
const piggyback = {
  ...airFirst,
  water: function* (c) {
    yield* until(c, () => hatchOpen(c), 0, 900, 'the hatch'); yield* toWall(c); yield* doubleThrow(c, S0, 16, 32);
    yield* until(c, () => c.has('fireUp'), 0, 3000, 'Fire up');
    yield* go(c, 6);
    yield* until(c, () => onHead(c, 'earth', 'water'), 0, 900, 'Earth on Water');
    yield* go(c, 2);
    yield* until(c, () => c.bottom <= 4 * TILE, 0, 600, 'rising in the gale');
  },
  earth: function* (c) {
    yield* go(c, 8);
    yield* until(c, () => c.has('fireUp') && P(c, 'water').grounded === 1 && Math.abs(mid(c, 'water') - 6.5 * TILE) < 4, 0, 4000, 'Water by the crawl');
    yield* go(c, 8);
    yield* climbOnto(c, 'water');
    yield* rideAlong(c, 'water', () => c.bottom <= 8 * TILE, 900);
  },
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [
      { name: 'A stack without Air throws Earth (Air holds the hall key)', scripts: noAir },
      { name: 'Air first; Earth walks into the gale after the others', scripts: airFirst },
      { name: "Earth rides up the gale on Water's head", scripts: piggyback },
    ],
  }],
  roles: {
    'fire,water,earth,air': {
      earth: 'No wind lifts him, and only a stack with Air in it throws him ten tiles: thrown first, he holds the hatch from the gallery for the second throw.',
      air: 'The middle of the first stack (without her nobody goes ten tiles), thrown second, keeps the gale blowing.',
      fire: 'Holds the hatch from the hall for the first throw, then the middle of the second stack; rides the gale.',
      water: 'The bottom of both stacks, flush against the wall under the lip; rides the gale.',
    },
  },
};
