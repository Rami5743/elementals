// Mud and Moat: the solution, as plain scripts (one per player), sequenced with flags.
// Phases are exported so recovery.mjs can replay them around a mistake.
import { IN_DOWN, IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, wait, waitFlag, climbOnto } from '../../kit.mjs';

const LOFT = 7 * TILE;            // the loft floor's top
const BANK = 19 * TILE;           // the start bank's top
export const lit = (c) => c.ent('torch').s.on === 1;
export const stoneOn = (c, plate) => c.ent(plate).s.on === 1;
export const onLoft = (c, el) => { const p = el ? c.player(el) : c.me; return p.y + (el === 'air' || (!el && c.me.element === 'air') ? 28 : 30) <= LOFT && p.grounded === 1; };
const inLoft = (c) => c.bottom <= LOFT && c.me.grounded === 1;

/** Ride a partner's head until the wind takes you off it, then into the shaft at `shaftX`, up, and off onto the loft towards `dir`. */
export function* rideUp(c, carrier, shaftX, dir) {
  yield* until(c, () => c.bottom < c.player(carrier).y - 3, 0, 3000, `the wind to lift ${c.me.element} off ${carrier}`);
  const into = shaftX > c.tx ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => Math.abs(c.tx - shaftX) < 0.35 || c.bottom < 15 * TILE, into, 200, 'into the shaft');
  yield* until(c, () => c.bottom < 6 * TILE, 0, 600, 'the top of the shaft');
  yield* until(c, () => inLoft(c), dir > 0 ? IN_RIGHT : IN_LEFT, 300, 'onto the loft');
}

/** Wait to be standing in the exit pocket, then step to the middle of the door at x. */
export function* settle(c, x) {
  yield* until(c, () => c.bottom === 10 * TILE && c.me.grounded === 1, 0, 3000, 'the trapdoor to open');
  yield* go(c, x);
}

/** Hop over the stone (or anything a tile high) towards x. */
export function* hopTo(c, x) {
  yield* jump(c, x > c.tx ? 1 : -1, { steerUntil: x });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  yield* go(c, x);
}

// ---- Air: keeps the mud wind blowing, then rides the moat wind last, on Water's head ----
export function* airTurbine(c) {
  yield* go(c, 14.4);                                          // on the turbine: the mud wind blows
  yield* until(c, () => onLoft(c, 'fire'), 0, 3000, 'Fire on the loft');
  yield* go(c, 16.5);                                          // off it, out of Water's way
}
export function* airRide(c) {
  yield* waitFlag(c, 'waterBack');                             // Water is back on the bank, by the moat
  yield* climbOnto(c, 'water', 1);
  c.flag('airOn');
  yield* rideUp(c, 'water', 1.5, 1);
  c.flag('airUp');
}
export function* airHome(c) { yield* go(c, 16); yield* settle(c, 16); }
const air = function* (c) { yield* airTurbine(c); yield* airRide(c); yield* airHome(c); };

// ---- Fire: thrown first, lights the torch that drops the stone onto the wind plate ----
export function* fireThrown(c) {
  yield* climbOnto(c, 'earth', -1);
  c.flag('fireOn');
  yield* rideUp(c, 'earth', 38.5, -1);
}
export function* fireTorch(c) {
  yield* go(c, 32.5);                                          // past the torch: it lights
  yield* until(c, () => stoneOn(c, 'wind_plate'), 0, 300, 'the stone on the wind plate');
  yield* go(c, 29.6);
  yield* hopTo(c, 26.5);                                       // over the stone
}
export function* fireHome(c) { yield* go(c, 18); yield* settle(c, 18); }
const fire = function* (c) { yield* fireThrown(c); yield* fireTorch(c); yield* fireHome(c); };

// ---- Earth: throws Fire up the mud wind, rides the moat wind on Water, moves the stone last ----
export function* earthThrows(c) {
  yield* waitFlag(c, 'fireOn');
  yield* until(c, () => c.tx >= 38.2, IN_RIGHT, 900, 'the foot of the mud wind');
  yield* until(c, () => onLoft(c, 'fire'), 0, 900, 'Fire up the shaft');   // stays under him until he is up
}
export function* earthBoards(c) {
  yield* go(c, 14.2);
  yield* waitFlag(c, 'waterReady');
  yield* climbOnto(c, 'water', 1);
  c.flag('earthOn');
  yield* until(c, () => c.bottom <= LOFT + 2 && c.player('water').grounded === 1 && c.player('water').y + 30 <= LOFT, 0, 3000, 'the moat wind');
  yield* until(c, () => c.tx >= 6, IN_RIGHT, 200, 'off Water');
  c.flag('earthUp');
}
export function* earthStone(c) {
  yield* go(c, 26.4);                                          // left of the stone
  yield* waitFlag(c, 'airUp');                                 // the moat wind is nobody's way up any more
  yield* until(c, () => c.ent('stone').s.x >= 31 * TILE, IN_RIGHT, 600, 'the stone onto the gate plate');
  yield* until(c, () => c.ent('trapdoor').s.open >= 8 * TILE - 4, 0, 300, 'the trapdoor');
}
export function* earthHome(c) {
  yield* until(c, () => c.bottom > LOFT + 8, IN_LEFT, 600, 'into the pocket');
  yield* settle(c, 20);
}
const earth = function* (c) { yield* earthThrows(c); yield* earthBoards(c); yield* earthStone(c); yield* earthHome(c); };

// ---- Water: Earth's only ride; up with him, back down the drop, up again with Air ----
export function* waterFirstRide(c) {
  yield* go(c, 12.5);
  c.flag('waterReady');
  yield* waitFlag(c, 'earthOn');
  yield* until(c, () => c.tx <= 2, IN_LEFT, 900, 'the island at the foot of the moat wind');
  yield* until(c, () => c.bottom < 6 * TILE, 0, 3000, 'the moat wind');
  yield* until(c, () => inLoft(c) && c.tx >= 3.6, IN_RIGHT, 300, 'onto the loft');
  yield* waitFlag(c, 'earthUp');
}
export function* waterBack(c) {
  yield* until(c, () => c.player('earth').x > 25.5 * TILE, 0, 900, 'Earth past the drop');
  yield* go(c, 25);
  yield* until(c, () => c.bottom > LOFT + 8, IN_DOWN, 60, 'through the drop');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === BANK, 0, 300, 'the bank');
  yield* go(c, 12.5);
  c.flag('waterBack');
}
export function* waterSecondRide(c) {
  yield* waitFlag(c, 'airOn');
  yield* until(c, () => c.tx <= 2, IN_LEFT, 900, 'the island');
  yield* until(c, () => c.bottom < 6 * TILE, 0, 3000, 'the moat wind');
  yield* until(c, () => inLoft(c) && c.tx >= 3.6, IN_RIGHT, 300, 'onto the loft');
  yield* waitFlag(c, 'airUp');
}
export function* waterHome(c) { yield* go(c, 14); yield* settle(c, 14); }
const water = function* (c) { yield* waterFirstRide(c); yield* waterBack(c); yield* waterSecondRide(c); yield* waterHome(c); };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [],
  }],
  roles: {
    'fire,water,earth,air': {
      earth: 'Wades the mud and throws Fire up its wind; rides the moat wind on Water; moves the stone last.',
      water: 'Wades the moat: the only carrier up its wind. Takes Earth up, comes back down, takes Air up.',
      fire: 'Thrown first; lights the torch that drops the stone onto the moat wind\'s plate.',
      air: 'Keeps the mud wind blowing on the turbine, so she can never ride it; goes up last on Water.',
    },
  },
};
