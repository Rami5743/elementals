// Slingshot: solution and shortcut scripts.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, until, wait } from '../../kit.mjs';
import { climbAboard, climbOnto } from '../_lib.mjs';

const HALL = 19 * TILE;      // hall floor (feet)
const LIP = 9 * TILE;        // gallery floor (feet)
const SPOT = 17;             // the throw spot, under the right half of the hatch

// --- reading the game -----------------------------------------------------------------------
const P = (c, e) => c.player(e);
const onHead = (c, top, bottom) => {
  const a = P(c, top), b = P(c, bottom);
  return a.grounded === 1 && a.y + 30 >= b.y - 1 && a.y + 30 <= b.y + 1 && Math.abs((a.x + 10) - (b.x + 11)) < 14;
};
/** Three stacked and settled: everyone in the stack reads this on the same tick. */
const stacked = (c, [lo, mid, top]) => {
  const l = P(c, lo);
  return l.grounded === 1 && l.y + 30 === HALL && onHead(c, mid, lo) && onHead(c, top, mid) &&
    l.vx === 0 && P(c, mid).vx === 0 && P(c, top).vx === 0 && P(c, top).vy === 0;
};
export const hatchOpen = (c) => c.ent('hatch').s.open >= 60;
const onGallery = (c, e) => P(c, e).grounded === 1 && P(c, e).y + 30 === LIP;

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

const fire = function* (c) {
  yield* go(c, 7);                                   // hold the hatch from the hall
  yield* until(c, () => onGallery(c, 'earth') && c.ent('galleryKey').s.on === 1, 0, 4000, 'Earth on the gallery key');
  yield* until(c, () => P(c, 'water').grounded === 1 && P(c, 'water').x < 15.6 * TILE, 0, 600, 'Water off the spot');
  yield* go(c, SPOT);
  yield* doubleThrow(c, S2, 16, 32);
  yield* until(c, () => c.has('waterUp'), 0, 4000, 'Water up the gale');
  yield* go(c, 29);                                  // through the crawl to the foot of the gale
  yield* until(c, () => c.bottom <= 4 * TILE, 0, 600, 'rising in the gale');
  yield* until(c, () => c.tx >= 33, IN_RIGHT, 300, 'off the gale onto the gallery');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
  yield* go(c, 34);
};

const water = function* (c) {
  yield* until(c, () => hatchOpen(c), 0, 600, 'the hatch');
  yield* go(c, SPOT);
  yield* doubleThrow(c, S1, 16, 36);
  yield* go(c, 14);                                  // stand aside for Fire
  yield* until(c, () => P(c, 'fire').x > 16.4 * TILE && P(c, 'fire').grounded === 1, 0, 600, 'Fire on the spot');
  yield* climbAboard(c, 'fire');
  yield* doubleThrow(c, S2, 16, 32);
  yield* until(c, () => c.ent('gale').s.on === 1, 0, 3000, 'the gale');
  yield* go(c, 29);
  yield* until(c, () => c.bottom <= 4 * TILE, 0, 600, 'rising in the gale');
  yield* until(c, () => c.tx >= 35, IN_RIGHT, 300, 'off the gale onto the gallery');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
  c.flag('waterUp');
  yield* go(c, 36);
};

const air = function* (c) {
  yield* until(c, () => hatchOpen(c), 0, 600, 'the hatch');
  yield* go(c, 15);
  yield* until(c, () => P(c, 'water').x > 16.4 * TILE && P(c, 'water').grounded === 1, 0, 600, 'Water on the spot');
  yield* climbAboard(c, 'water');
  yield* doubleThrow(c, S1, 16, 36);
  yield* go(c, 13.6);
  yield* until(c, () => onHead(c, 'water', 'fire'), 0, 900, 'Water on Fire');
  yield* go(c, 15.4);
  yield* climbOnto(c, 'water');
  yield* doubleThrow(c, S2, 16, 32, 27);             // onto the gallery and on to the turbine
  yield* until(c, () => c.has('waterUp') && P(c, 'fire').grounded === 1 && P(c, 'fire').y + 30 === LIP, 0, 4000, 'Fire and Water up');
  yield* go(c, 25);
};

const earth = function* (c) {
  yield* until(c, () => onHead(c, 'air', 'water'), 0, 900, 'Air on Water');
  yield* go(c, 15.4);
  yield* climbOnto(c, 'air');
  yield* doubleThrow(c, S1, 16, 36, 22);             // onto the gallery and onto its heavy key
  yield* until(c, () => onGallery(c, 'air'), 0, 4000, 'Air on the gallery');
  yield* go(c, 24);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [],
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
