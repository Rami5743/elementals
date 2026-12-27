import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const on = (c, id) => c.ent(id).s.on === 1;
const open = (c, id) => c.ent(id).s.open;

/** Ride the breeze shaft (x=1) to the top and step out onto the gallery. */
function* rideUp(c) {
  yield* go(c, 1, { tol: 6 });
  yield* until(c, () => c.me.y < 1.6 * TILE, 0, 600, 'the breeze to lift Air');
  yield* until(c, () => c.tx >= 3, IN_RIGHT | IN_JUMP, 200, 'Air out of the breeze');
  yield* until(c, () => c.me.grounded === 1, IN_JUMP, 600, 'Air to land on the gallery');
}

/** Walk into the shaft at x=11 and sink down it gliding with no direction. */
function* glideDown(c) {
  yield* go(c, 9.5, { noHop: true });
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 60, 'Air into the shaft');
  yield* wait(c, 9);               // past coyote time, or the press is a jump
  yield* until(c, () => c.me.grounded === 1, IN_JUMP, 900, 'Air to sink to the foot');
}

/** Air: down the glide shaft for Fire, up again, spin, through her door. */
const air = function* (c) {
  yield* rideUp(c);
  yield* until(c, () => c.flag && c.player('fire').x > 11.5 * TILE, 0, 2000, 'Fire beside his door');
  yield* glideDown(c);
  yield* go(c, 4);
  yield* rideUp(c);
  yield* go(c, 9);
  yield* jump(c, 1, { hold: 12, steerUntil: 12.5 });
  yield* go(c, 13);                 // the turbine
  yield* go(c, 17);
  c.flag('airAtDoor');
  yield* until(c, () => open(c, 'adoor') >= 40, 0, 900, "Air's door");
  yield* go(c, 19);
};

const fire = function* (c) {
  yield* go(c, 12);
  yield* until(c, () => open(c, 'fdoor') >= 31, 0, 3000, "Fire's door");
  yield* go(c, 16);
  yield* jump(c, 1, { hold: 14, steerUntil: 19 });
  yield* jump(c, 1, { hold: 14, steerUntil: 21 });
  yield* jump(c, 1, { hold: 8, steerUntil: 23 });
  yield* go(c, 23);
  yield* waitFlag(c, 'airAtDoor');
  yield* until(c, () => on(c, 'thermal'), 0, 900, 'the thermal');
  // walk off the edge into the warm air and keep walking
  yield* until(c, () => c.me.grounded === 1 && c.tx > 35, IN_RIGHT, 600, 'Fire across the pit');
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'air'], scripts: { fire, air } }],
  roles: { 'fire,air': {
    fire: 'Waits at his door while Air glides down past its keys, then walks off the bank into the thermal and drifts across the keys to her door.',
    air: 'Glides down the shaft to open Fire\'s door, rides the breeze back up, spins the turbine and goes through her door while Fire drifts.',
  } },
};
