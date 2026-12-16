// Slingshot: solution and shortcut scripts.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, until, wait } from '../../kit.mjs';
import { climbOnto, rideAlong } from '../_lib.mjs';

const HALL = 19 * TILE;      // hall floor (feet)
const LIP = 9 * TILE;        // gallery floor (feet)
const SPOT = 16.5;           // the throw spot, under the right part of the hatch

// --- reading the game -----------------------------------------------------------------------
const P = (c, e) => c.player(e);
const H = { fire: 30, water: 30, earth: 30, air: 28 };
const W = { fire: 22, water: 22, earth: 26, air: 20 };
const feet = (c, e) => P(c, e).y + H[e];
const mid = (c, e) => P(c, e).x + W[e] / 2;
const onHead = (c, top, bottom) => {
  const a = P(c, top), b = P(c, bottom);
  return a.grounded === 1 && Math.abs(feet(c, top) - b.y) <= 1 && Math.abs(mid(c, top) - mid(c, bottom)) < 18;
};
/** Three stacked and settled: everyone in the stack reads this on the same tick. */
const stacked = (c, [lo, mid, top]) => {
  const l = P(c, lo);
  return l.grounded === 1 && feet(c, lo) === HALL && onHead(c, mid, lo) && onHead(c, top, mid) &&
    l.vx === 0 && P(c, mid).vx === 0 && P(c, top).vx === 0 && P(c, top).vy === 0;
};
export const hatchOpen = (c) => c.ent('hatch').s.open >= 92;
const onGallery = (c, e) => P(c, e).grounded === 1 && feet(c, e) === LIP;

/**
 * The double throw. Everyone in the stack calls this with the same `stack` and their own place in
 * it; they start on the same tick. The bottom jumps at 0, the middle at `d1`, the top at `d2`,
 * and the top steers onto the gallery (to the right) once its feet are above the lip.
 */
export function* doubleThrow(c, stack, d1 = 16, d2 = 34, land = 19) {
  yield* until(c, () => stacked(c, stack), 0, 3000, `the stack ${stack.join('<')}`);
  const role = stack.indexOf(c.me.element);
  const at = [0, d1, d2][role];
  for (let t = 0; t < at; t++) yield 0;
  if (role < 2) {
    for (let t = 0; t < 30; t++) yield IN_JUMP;
    yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing after the throw');
    return;
  }
  // the one thrown
  let t = 0;
  for (; t < 200; t++) {
    const above = c.bottom <= LIP - 2;
    yield (t < 30 ? IN_JUMP : 0) | (above ? IN_RIGHT : 0);
    if (c.me.grounded === 1 && t > 10) break;
  }
  if (c.bottom !== LIP) throw new Error(`${c.me.element} was not thrown onto the gallery (bottom ${c.bottom})`);
  yield* go(c, land);
}

// --- the solution ---------------------------------------------------------------------------
const S1 = ['water', 'air', 'earth'];
const S2 = ['fire', 'water', 'air'];

/** Jump straight up where you stand (for a gem overhead). */
function* hopUp(c) {
  for (let t = 0; t < 4 || c.me.grounded !== 1; t++) { yield t < 30 ? IN_JUMP : 0; if (t > 200) throw new Error('no landing'); }
}

const fire = function* (c) {
  yield* go(c, 1);
  yield* hopUp(c);                                   // Fire's gem
  yield* go(c, 7);                                   // hold the hatch from the hall
  yield* until(c, () => onGallery(c, 'earth') && c.ent('galleryKey').s.on === 1, 0, 4000, 'Earth on the gallery key');
  yield* until(c, () => c.has('clear1'), 0, 900, 'Water and Air off the spot');
  yield* go(c, SPOT);
  yield* doubleThrow(c, S2, 16, 32);
  yield* until(c, () => c.has('waterUp'), 0, 4000, 'Water up the gale');
  yield* go(c, 30);                                  // through the crawl into the foot of the gale
  yield* until(c, () => c.bottom <= 4 * TILE, 0, 600, 'rising in the gale');
  yield* until(c, () => c.tx >= 33, IN_RIGHT, 300, 'off the gale onto the gallery');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
  yield* go(c, 34);
};

const water = function* (c) {
  yield* until(c, () => hatchOpen(c), 0, 600, 'the hatch');
  yield* go(c, SPOT);
  yield* doubleThrow(c, S1, 16, 36);
  yield* go(c, 19);                                  // stand aside (right) for Fire
  yield* until(c, () => mid(c, 'fire') > 16.3 * TILE && P(c, 'fire').grounded === 1 && P(c, 'fire').vx === 0, 0, 900, 'Fire on the spot');
  yield* go(c, 18);
  yield* climbOnto(c, 'fire');
  yield* doubleThrow(c, S2, 16, 32);
  yield* until(c, () => c.ent('gale').s.on === 1, 0, 3000, 'the gale');
  yield* go(c, 26);
  yield* hopUp(c);                                   // Water's gem
  yield* go(c, 30);
  yield* until(c, () => c.bottom <= 4 * TILE, 0, 600, 'rising in the gale');
  yield* until(c, () => c.tx >= 35, IN_RIGHT, 300, 'off the gale onto the gallery');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
  c.flag('waterUp');
  yield* go(c, 36);
};

const air = function* (c) {
  yield* until(c, () => hatchOpen(c), 0, 600, 'the hatch');
  yield* go(c, 15);
  yield* until(c, () => mid(c, 'water') > 16.3 * TILE && P(c, 'water').grounded === 1 && P(c, 'water').vx === 0, 0, 600, 'Water on the spot');
  yield* climbOnto(c, 'water');
  yield* doubleThrow(c, S1, 16, 36);
  yield* go(c, 20.5);
  c.flag('clear1');
  yield* until(c, () => onHead(c, 'water', 'fire'), 0, 900, 'Water on Fire');
  yield* go(c, 18);
  yield* climbOnto(c, 'water');
  yield* doubleThrow(c, S2, 16, 32, 20);             // onto the gallery
  yield* hopUp(c);                                   // Air's gem, a full jump up
  yield* go(c, 27);                                  // the turbine
  yield* until(c, () => c.has('waterUp') && onGallery(c, 'fire'), 0, 4000, 'Fire and Water up');
  yield* go(c, 25);
};

const earth = function* (c) {
  yield* until(c, () => onHead(c, 'air', 'water'), 0, 900, 'Air on Water');
  yield* go(c, 15);
  yield* climbOnto(c, 'air');
  yield* doubleThrow(c, S1, 16, 36, 22);             // onto the gallery and onto its heavy key
  yield* until(c, () => onGallery(c, 'air'), 0, 4000, 'Air on the gallery');
  yield* go(c, 23);
  yield* hopUp(c);                                   // Earth's gem
  yield* go(c, 24);
};


// --- shortcuts that must fail -----------------------------------------------------------------
// 1. A stack without Air. Air holds the hall key; Fire, Water and Earth do the double throw at its
//    measured best timing (16 and 32 ticks): Earth tops out at 9.63 tiles, short of the 10-tile lip.
const N1 = ['fire', 'water', 'earth'];
const noAir = {
  air: function* (c) { yield* go(c, 7); },
  fire: function* (c) { yield* until(c, () => hatchOpen(c), 0, 900, 'the hatch'); yield* go(c, SPOT); yield* doubleThrow(c, N1, 16, 32); },
  water: function* (c) {
    yield* until(c, () => mid(c, 'fire') > 16.3 * TILE && P(c, 'fire').grounded === 1 && P(c, 'fire').vx === 0, 0, 900, 'Fire on the spot');
    yield* go(c, 15); yield* climbOnto(c, 'fire'); yield* doubleThrow(c, N1, 16, 32);
  },
  earth: function* (c) {
    yield* until(c, () => onHead(c, 'water', 'fire'), 0, 900, 'Water on Fire');
    yield* go(c, 14.6); yield* climbOnto(c, 'water'); yield* doubleThrow(c, N1, 16, 32, 22);
  },
};

// 2. Air first (she is the one who flies, after all): Earth holds the hall key, Fire and Water throw
//    Air, Air runs the gale, Fire and Water ride it, and Earth walks into the gale after them.
const S0 = ['fire', 'water', 'air'];
const airFirst = {
  earth: function* (c) {
    yield* go(c, 7);
    yield* until(c, () => c.has('fwUp'), 0, 4000, 'Fire and Water up');
    yield* go(c, 30);
    yield* until(c, () => c.bottom <= 8 * TILE, 0, 900, 'Earth rising in the gale');
  },
  fire: function* (c) {
    yield* until(c, () => hatchOpen(c), 0, 900, 'the hatch'); yield* go(c, SPOT); yield* doubleThrow(c, S0, 16, 32);
    yield* until(c, () => c.has('wUp'), 0, 3000, 'Water up');
    yield* go(c, 30);
    yield* until(c, () => c.bottom <= 4 * TILE, 0, 600, 'rising in the gale');
    yield* until(c, () => c.tx >= 33, IN_RIGHT, 300, 'off the gale'); yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
    yield* go(c, 34); c.flag('fwUp');
  },
  water: function* (c) {
    yield* until(c, () => mid(c, 'fire') > 16.3 * TILE && P(c, 'fire').grounded === 1 && P(c, 'fire').vx === 0, 0, 900, 'Fire on the spot');
    yield* go(c, 18); yield* climbOnto(c, 'fire'); yield* doubleThrow(c, S0, 16, 32);
    yield* until(c, () => c.ent('gale').s.on === 1, 0, 3000, 'the gale');
    yield* go(c, 30);
    yield* until(c, () => c.bottom <= 4 * TILE, 0, 600, 'rising in the gale');
    yield* until(c, () => c.tx >= 35, IN_RIGHT, 300, 'off the gale'); yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
    c.flag('wUp');
    yield* go(c, 36);
  },
  air: function* (c) {
    yield* until(c, () => onHead(c, 'water', 'fire'), 0, 900, 'Water on Fire');
    yield* go(c, 18); yield* climbOnto(c, 'water'); yield* doubleThrow(c, S0, 16, 32, 27);
    yield* until(c, () => onGallery(c, 'earth'), 0, 5000, 'Earth');
  },
};

// 3. Earth rides up the gale on Water's head: Air goes first as above, and Earth climbs onto Water
//    in the hall and is carried towards the gale. The crawl into its foot is one tile high.
const piggyback = {
  ...airFirst,
  water: function* (c) {
    yield* until(c, () => mid(c, 'fire') > 16.3 * TILE && P(c, 'fire').grounded === 1 && P(c, 'fire').vx === 0, 0, 900, 'Fire on the spot');
    yield* go(c, 18); yield* climbOnto(c, 'fire'); yield* doubleThrow(c, S0, 16, 32);
    yield* until(c, () => c.ent('gale').s.on === 1, 0, 3000, 'the gale');
    yield* go(c, 25);
    yield* until(c, () => onHead(c, 'earth', 'water'), 0, 900, 'Earth on Water');
    yield* go(c, 30);
    yield* until(c, () => c.bottom <= 4 * TILE, 0, 600, 'rising in the gale');
  },
  fire: function* (c) {
    yield* until(c, () => hatchOpen(c), 0, 900, 'the hatch'); yield* go(c, SPOT); yield* doubleThrow(c, S0, 16, 32);
    yield* go(c, 12);
  },
  earth: function* (c) {
    yield* go(c, 7);
    yield* until(c, () => c.ent('gale').s.on === 1 && P(c, 'water').grounded === 1 && Math.abs(mid(c, 'water') - 25.5 * TILE) < 4, 0, 4000, 'Water at the crawl');
    yield* go(c, 23.5);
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
      { name: 'Earth rides up the gale on Water\'s head', scripts: piggyback },
    ],
  }],
  roles: {
    'fire,water,earth,air': {
      earth: 'Too heavy for any wind: thrown first, and holds the hatch from the gallery for the second throw.',
      air: 'The middle of the first stack (without her nobody goes ten tiles), thrown second, runs the gale.',
      fire: 'Holds the hatch from the hall for the first throw, then the bottom of the second stack; rides the gale.',
      water: 'The bottom of the first stack and the middle of the second; rides the gale.',
    },
  },
};
