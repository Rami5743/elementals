import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const on = (c, id) => c.ent(id).s.on === 1;
const open = (c, id) => c.ent(id).s.open;

/** Air: ride the breeze shaft (x=1) to the top and step out onto the gallery. */
function* rideUp(c) {
  yield* go(c, 1, { tol: 6 });
  yield* until(c, () => c.me.y < 1.6 * TILE, 0, 600, 'the breeze to lift Air');
  yield* until(c, () => c.tx >= 3, IN_RIGHT | IN_JUMP, 200, 'Air out of the breeze');
  yield* until(c, () => c.me.grounded === 1, IN_JUMP, 600, 'Air to land on the gallery');
}

/** Air: step into the shaft at x=11 from beside it and sink straight down, gliding with no direction. */
function* glideDown(c, from) {
  const dir = from < 11 ? IN_RIGHT : IN_LEFT;
  if (Math.abs(c.tx - from) > 0.3) yield* go(c, from, { noHop: true });
  yield* until(c, () => c.me.grounded === 0, dir, 60, 'Air into the shaft');
  yield* wait(c, 9);               // past coyote time, or the press is a jump
  yield* until(c, () => c.me.grounded === 1, IN_JUMP, 1200, 'Air to sink down the shaft');
}

/** Fire: from the floor beyond his door up the two steps to the bank. */
function* climbToBank(c) {
  yield* go(c, 17);
  yield* jump(c, 1, { hold: 14, steerUntil: 19 });
  yield* jump(c, 1, { hold: 14, steerUntil: 21 });
  yield* jump(c, 1, { hold: 8, steerUntil: 23 });
  yield* go(c, 23);
}

const air = function* (c) {
  // 1. up, and straight down the shaft past the keys while Fire waits at his door
  yield* rideUp(c);
  yield* until(c, () => c.player('fire').x > 11.6 * TILE, 0, 2000, 'Fire beside his door');
  yield* glideDown(c, 9.5);
  // 2. back up, over the hole to the turbine: the thermal for Fire, and wind in the shaft
  yield* go(c, 3);
  yield* rideUp(c);
  yield* go(c, 8);
  yield* jump(c, 0, { hold: 30 });   // gem high in the gallery
  yield* until(c, () => c.has('fireOnBank'), 0, 3000, 'Fire on the bank');
  yield* go(c, 9.5);
  yield* jump(c, 1, { hold: 12, steerUntil: 12.5 });
  yield* go(c, 13);
  yield* until(c, () => c.tx <= 12.2, IN_LEFT, 120, 'Air off the turbine');
  yield* wait(c, 4);
  // 3. wait for the wind in the shaft to drop and for Fire to be home at his door, then down again
  yield* until(c, () => !on(c, 'shaftwind') && open(c, 'hatch') > 30 && c.has('fireBack'), 0, 3000, 'calm, hatch, Fire');
  yield* glideDown(c, 12.2);
};

const fire = function* (c) {
  // 1. through his door while Air sinks past its keys
  yield* go(c, 12);
  yield* until(c, () => open(c, 'fdoor') >= 31, 0, 3000, "Fire's door");
  yield* go(c, 14.6);
  yield* climbToBank(c);
  c.flag('fireOnBank');
  // 2. when the thermal blows, walk (don't jump) off the bank and drift across the keys
  yield* until(c, () => on(c, 'thermal'), 0, 3000, 'the thermal');
  yield* until(c, () => c.me.grounded === 1 && c.tx > 35, IN_RIGHT, 600, 'Fire across the pit');
  yield* go(c, 37);
  yield* jump(c, 0, { hold: 30 });   // gem over the far bank
  // 3. home along the lava, under the bank, to the far side of his door
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE - 1, IN_LEFT, 300, 'Fire into the lava');
  yield* go(c, 17);
  yield* jump(c, -1, { hold: 8, steerUntil: 16 });
  yield* jump(c, -1, { hold: 14, steerUntil: 14.6 });
  yield* go(c, 14.6);
  c.flag('fireBack');
  yield* until(c, () => open(c, 'fdoor') >= 31, 0, 3000, "Fire's door, going home");
  yield* go(c, 13, { noHop: true });
  yield* jump(c, 0, { hold: 14 });   // up through the ledge into his home
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'air'], scripts: { fire, air } }],
  roles: { 'fire,air': {
    fire: 'Goes out through his door while Air glides past its keys, walks off the bank into the thermal so that he drifts across the keys to her hatch, and comes home along the lava for her second glide.',
    air: 'Glides down the shaft to open Fire\'s door, rides back up and spins the turbine that warms his pit, then waits for the wind in her shaft to drop and glides down again: past his keys and through the hatch he opened, into her home.',
  } },
};
