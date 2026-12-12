// Pawl: a seesaw keeps its tip for as long as somebody stands under the raised pan.
// The scale's two pans are A (x 16-17) and B (x 18-19). Its state d is +53 when A is down and B up.
// B up: its top at y 502, flush with nothing; A up: 22 px below the walkway LB (row 15, x 10-15).
// The door into the water gallery counts two of three keys: Earth's heavy plate at x 2, the rider's
// plate at the top of B's shaft, and the lever inside the gallery.
import { go, jump, until, wait, interact, TILE, IN_LEFT, IN_RIGHT } from '../../kit.mjs';

export const D = 53;
export const tip = (c) => c.ent('scale').s.d;                      // + : B up, - : A up
export const bUp = (c) => tip(c) >= D;
export const bDown = (c) => tip(c) <= -D;
export const level = (c) => tip(c) === 0;
export const doorOpen = (c) => c.ent('door').s.open >= 6 * TILE;      // all the way up
const leverOn = (c) => c.ent('lever').s.on === 1;
const onFloor = (c, row) => c.me.grounded === 1 && c.bottom === row * TILE;

/** Jump in direction `dir`, steering until tile `x`, and wait to land. */
export function* hopTo(c, dir, x) {
  yield* jump(c, dir, { steerUntil: x });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
}

/** From the left hall floor: up the stair block (x 7-8) and onto the walkway LB (x 10-15). */
export function* upToWalkway(c, x = 14) {
  if (c.bottom === 19 * TILE) {
    yield* go(c, 6);
    yield* hopTo(c, 1, 7.6);
    yield* go(c, 8);
    yield* hopTo(c, 1, 10.5);
  }
  yield* go(c, x);
}
/** From the ground under the walkway (or on pan A, down): left over the stair block to tile x. */
export function* downToHall(c, x) {
  yield* go(c, 9.5);
  yield* hopTo(c, -1, 8);
  yield* go(c, x);
}

// ---- Water ----
/** Water: up to the walkway and across pan A onto pan B. */
export function* waterBoard(c) {
  yield* upToWalkway(c, 15);
  yield* until(c, () => !bUp(c), 0, 3000, 'pan B to be within reach');
  yield* hopTo(c, 1, 18.6);
  yield* go(c, 18.5, { tol: 3 });
  c.flag('waterOnB');
}
/** Water: wait at the top for the door, jump into the gallery, pull the lever, go home. */
export function* waterIn(c) {
  yield* until(c, () => bUp(c) && doorOpen(c), 0, 4000, 'B up and the door open');
  yield* hopTo(c, 1, 20.6);
  if (c.tx < 20.3) throw new Error('water did not get into the gallery');
  c.flag('waterIn');
  yield* go(c, 23);
  yield* hopTo(c, 1, 24.5);
  yield* go(c, 31);
  yield* interact(c);
  c.flag('lever');
  yield* go(c, 33);
}

// ---- Earth ----
/** Earth: up to the walkway, and onto pan A once Water's weight has raised it. */
export function* earthBoard(c, who = 'waterOnB') {
  yield* upToWalkway(c, 14);
  yield* until(c, () => c.has(who) && bDown(c), 0, 4000, `${who} and pan A up`);
  yield* until(c, () => c.me.x >= 16 * TILE, IN_RIGHT, 200, 'off the walkway onto A');
  yield* until(c, () => c.me.grounded === 1 && bUp(c), 0, 400, 'A down');
}
/** Earth: once Fire holds the pan up, off pan A and along the hall to the plate. */
export function* earthToPlate(c) {
  yield* until(c, () => c.has('pawl'), 0, 4000, 'Fire under the pan');
  yield* downToHall(c, 2);
  yield* until(c, () => c.has('waterIn'), 0, 4000, 'Water in the gallery');
}
/** Earth: back up and onto A for Fire's ride; then home. */
export function* earthSecond(c) {
  yield* earthBoard(c, 'fireOnB');
  yield* until(c, () => c.has('fireIn'), 0, 4000, 'Fire in the gallery');
  yield* downToHall(c, 1);
}

// ---- Fire ----
/** Fire: up the step and along the lava ledge to the lip, under pan B once it is up. */
export function* fireToLip(c) {
  yield* go(c, 28);
  yield* hopTo(c, -1, 27);
  yield* go(c, 21);
  yield* until(c, () => bUp(c), 0, 4000, 'pan B up');
  yield* until(c, () => c.me.x < 20 * TILE - 4, IN_LEFT, 200, 'the lip');
  yield* wait(c, 10);
  c.flag('pawl');
}
/** Fire: once Water is in, out from under the pan, onto B, ride up, jump in. */
export function* fireRides(c) {
  yield* until(c, () => c.has('lever'), 0, 4000, 'the lever');
  yield* go(c, 21.5);
  yield* until(c, () => level(c), 0, 600, 'the scale to level');
  yield* go(c, 18.6, { tol: 3 });
  yield* until(c, () => bDown(c), 0, 600, 'B down');
  c.flag('fireOnB');
  yield* until(c, () => bUp(c) && doorOpen(c), 0, 4000, 'B up and the door open');
  yield* hopTo(c, 1, 20.8);
  if (c.tx < 20.3) throw new Error('fire did not get into the gallery');
  yield* go(c, 21);
  c.flag('fireIn');
}

export const water = function* (c) { yield* waterBoard(c); yield* waterIn(c); };
export const earth = function* (c) { yield* earthBoard(c); yield* earthToPlate(c); yield* earthSecond(c); };
export const fire = function* (c) { yield* fireToLip(c); yield* fireRides(c); };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth'],
    scripts: { fire, water, earth },
    shortcuts: [],
  }],
  roles: {
    'fire,water,earth': {
      fire: 'The pawl: stands on his lava ledge under the raised pan so Earth can leave it; rides up last.',
      water: 'Rides up first, walks the water gallery and pulls the lever that opens it for Fire.',
      earth: 'The only weight that lifts anyone, and the only one who holds the plate: does both in turn.',
    },
  },
};
