import { FOREVER, IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait, jump } from '../../kit.mjs';

const d = (c) => c.ent('rope').s.d;             // how far the cage has dropped from the top, px
const crateX = (c) => c.ent('crate').s.x / TILE;
const keyOn = (c) => c.ent('key').s.on === 1;

const fire = function* (c) {
  yield* go(c, 11.2, { tol: 3 });                // the lip of the well
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 60, 'stepping off');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'the lava step');
  if (Math.abs(c.bottom - 10 * TILE) > 2) throw new Error(`fire landed at ${c.tx.toFixed(2)},${(c.bottom / TILE).toFixed(2)}`);
  yield* until(c, () => keyOn(c), 0, FOREVER, 'the crate in the slot');
  yield* go(c, 2);
};

const air = function* (c) {
  yield* go(c, 25);
  yield* until(c, () => crateX(c) >= 29.9, IN_RIGHT, 400, 'the crate onto the cage');
  yield* until(c, () => d(c) > 100 && Math.abs(c.ent('rope').s.vy || 0) < 1, 0, 1200, 'the halt');
  yield* wait(c, 60);
  yield* until(c, () => keyOn(c), IN_RIGHT, 300, 'the crate into the slot');
  yield* until(c, () => d(c) <= 1, 0, 600, 'the ride up');
  yield* go(c, 37);
};

export const solutions = {
  sets: [{ elements: ['fire', 'air'], scripts: { fire, air } }],
  roles: { 'fire,air': { fire: 'Waits in his lava to stop the cage halfway.', air: 'Rides the crate down and tips it into the slot.' } },
};
