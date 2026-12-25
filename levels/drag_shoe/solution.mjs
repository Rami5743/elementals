// Drag Shoe: solution scripts. Run with `node kit.mjs check drag_shoe`.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait } from '../../kit.mjs';
import { climbAboard, rideAlong } from '../_lib.mjs';

const T = TILE;
// --- what the level is doing, read from the game ---
export const shoeOnA = (c) => { const s = c.ent('shoe').s; return s.x > 12.9 * T && s.x < 13.4 * T && s.y > 8.9 * T; };
export const stoneAtA = (c) => c.ent('hA').s.on === 1;
export const stoneAtB = (c) => c.ent('hB').s.on === 1;
export const trapOpen = (c) => c.ent('trap').s.open >= 60;
export const below = (c, el) => c.player(el).y > 8 * T;          // dropped out of the upper hall
export const inD = (c, el) => { const p = c.player(el); return p.y > 8 * T && p.y < 12 * T; };
const everyoneDown = (c) => ['water', 'earth', 'air'].every((el) => below(c, el));

/** Fall through the open trapdoor from where you stand. */
function* dropThroughTrap(c, x) {
  yield* go(c, x, { noHop: true });
  yield* until(c, () => trapOpen(c), 0, 3000, 'the trapdoor');
  yield* until(c, () => c.me.grounded && c.bottom === 12 * T, 0, 200, 'the lower hall');
}
/** From the lower hall to the vault: down the hole at x=1, along the corridor. */
function* toVault(c, exitX, waitX) {
  yield* go(c, 1, { noHop: true });
  yield* until(c, () => c.me.grounded && c.bottom === 15 * T, IN_LEFT, 200, 'the corridor');
  yield* go(c, waitX);
  yield* until(c, () => stoneAtB(c), 0, 4000, 'the vault to open');
  yield* go(c, 30);
  yield* jump(c, 1, { steerUntil: 32 });
  yield* go(c, exitX);
}

const air = function* (c) {
  yield* go(c, 1, { noHop: true });                       // the turbine runs the loft belt
  yield* until(c, () => shoeOnA(c), 0, 600, 'the shoe on the grating');
  yield* dropThroughTrap(c, 2);
  yield* go(c, 6);
  yield* until(c, () => c.has('fireIn'), 0, 3000, 'fire in the pocket');
  yield* toVault(c, 36, 29);
};

const earth = function* (c) {
  yield* until(c, () => c.ent('berth').s.open >= 120, 0, 900, 'the berth door');
  yield* until(c, () => c.ent('stone').s.x > 10 * T, IN_RIGHT, 600, 'the stone away');
  yield* until(c, () => stoneAtA(c), 0, 300, 'the stone at the shoe');
  yield* go(c, 8);
  yield* dropThroughTrap(c, 4);
  yield* go(c, 5);
  yield* until(c, () => c.has('fireIn'), 0, 3000, 'fire in the pocket');
  yield* toVault(c, 35, 27);
};

const water = function* (c) {
  yield* dropThroughTrap(c, 4);
  yield* go(c, 8);
  yield* until(c, () => c.has('fireOn'), 0, 600, 'fire aboard');
  yield* go(c, 12);                                        // across her water to the pocket
  yield* until(c, () => c.has('fireIn'), 0, 600, 'fire off');
  yield* go(c, 7);
  yield* toVault(c, 34, 25);
};

const fire = function* (c) {
  yield* dropThroughTrap(c, 3);
  yield* until(c, () => inD(c, 'water') && c.player('water').grounded && Math.abs(c.player('water').x / T - 7.65) < 0.4, 0, 900, 'water at the channel');
  yield* go(c, 7);
  yield* climbAboard(c, 'water');
  c.flag('fireOn');
  yield* rideAlong(c, 'water', () => c.player('water').x > 11.9 * T, 900);
  yield* until(c, () => c.me.grounded && c.bottom === 12 * T && c.cx > 13 * T, IN_RIGHT, 200, 'the lava pocket');
  c.flag('fireIn');
  yield* until(c, () => everyoneDown(c), 0, 3000, 'everyone through the trapdoor');
  yield* until(c, () => c.me.grounded && c.bottom === 10 * T, IN_JUMP, 60, 'up through the grating');
  yield* go(c, 17, { noHop: true });                       // the stone follows him down
  yield* until(c, () => stoneAtB(c), 0, 300, 'the stone at the lower grating');
  yield* until(c, () => c.bottom > 14 * T, IN_DOWN, 60, 'down through the grating');
  yield* until(c, () => c.me.grounded, 0, 100, 'the pocket floor');
  yield* go(c, 30);
  yield* jump(c, 1, { steerUntil: 32 });
  yield* go(c, 33);
};

export { fire, water, earth, air };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
  }],
};
