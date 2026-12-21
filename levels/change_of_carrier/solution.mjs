import { IN_DOWN, IN_JUMP, IN_RIGHT, TILE, go, until, wait, waitFlag, interact } from '../../kit.mjs';
import { climbAboard, hop } from '../_lib.mjs';

const MID = 11 * TILE;   // feet of whoever stands on gale A's cap (the middle floor)
const TOP = 4 * TILE;    // feet of whoever stands on gale B's cap (the top floor)
const liftDown = (c) => c.ent('lift').s.y >= 11 * TILE - 1;
const liftUp = (c) => c.ent('lift').s.y <= 4 * TILE + 1;
const onCap = (c, who, feet) => c.player(who).y + 30 <= feet && c.player(who).grounded === 1;

/** Press Down afresh until the feet are at `bottom` (through a one-way ledge). */
export function* dropTo(c, bottom, max = 400) {
  for (let t = 0; c.bottom < bottom || c.me.grounded !== 1; t++) {
    if (t > max) throw new Error(`${c.me.element} could not drop to ${bottom / TILE}`);
    yield t % 8 < 4 ? IN_DOWN : 0;
  }
}

/** Water's run: press her clock in the tunnel on the way past, then wade to the foot and ride up. */
export function* waterRide(c) {
  yield* go(c, 10);
  yield* interact(c);
  yield* go(c, 14.5);
  yield* until(c, () => c.bottom <= MID && c.me.grounded === 1, 0, 400, 'water to ride gale A to the cap');
}

/** Water from the cap back down to the tunnel mouth, once her wind has stopped. */
export function* waterBackDown(c) {
  yield* until(c, () => c.ent('clockA').s.on === 0, 0, 600, 'clock A to run out');
  yield* dropTo(c, 19 * TILE);
  yield* go(c, 7);
}

/** Water's last part: wait beside the lift on the middle floor, ride it, gem, home. */
export function* waterHome(c) {
  yield* go(c, 13.5);
  yield* until(c, () => liftDown(c), 0, 2400, 'the lift to come down');
  yield* waitFlag(c, 'air_aboard');
  yield* go(c, 10.9, { tol: 0.2 });
  c.flag('water_aboard');
  yield* until(c, () => liftUp(c), 0, 1200, 'the lift to go up');
  yield* go(c, 12);                     // the water gem, over the lift's top stop
  yield* hop(c);
  yield* go(c, 8);
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // 1. Air: she has to be at her turbine on the middle floor before Fire's run.
  yield* go(c, 7);
  c.flag('water_loading_air');
  yield* waitFlag(c, 'air_on_water');
  yield* waterRide(c);
  yield* waitFlag(c, 'air_off_water');
  yield* waterBackDown(c);
  // 2. Earth, who waits at the mouth of the lava tunnel for Fire.
  c.flag('water_loading_earth');
  yield* waitFlag(c, 'earth_on_water');
  yield* waterRide(c);
  yield* waitFlag(c, 'earth_off_water');
  // 4. The lift runs between the middle and the top, and only Earth can call it.
  yield* waterHome(c);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 29);                     // the fire gem, in the corner of his room
  yield* hop(c);
  // His run, on his own clock: the button, his flue, Earth at the tunnel mouth, the far wind.
  yield* waitFlag(c, 'earth_waiting');
  yield* waitFlag(c, 'air_at_turbine');
  yield* go(c, 19);
  yield* interact(c);
  yield* go(c, 25);
  yield* until(c, () => c.bottom <= MID, 0, 400, 'fire to ride his flue');
  yield* go(c, 22.6);
  c.flag('fire_waiting');
  yield* waitFlag(c, 'earth_on_fire');
  yield* go(c, 26.5);
  c.flag('fire_at_foot_B');
  yield* until(c, () => c.ent('galeB').s.on === 1, 0, 900, 'gale B');
  yield* go(c, 28.5);
  yield* until(c, () => c.bottom <= TOP && c.me.grounded === 1, 0, 400, 'fire to ride gale B');
  yield* waitFlag(c, 'earth_off_fire');
  yield* go(c, 14);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'water_loading_earth');
  yield* climbAboard(c, 'water');
  c.flag('earth_on_water');
  yield* until(c, () => onCap(c, 'water', MID), 0, 800, 'water on the cap');
  yield* go(c, 21.2);
  c.flag('earth_off_water');
  c.flag('earth_waiting');
  yield* waitFlag(c, 'fire_waiting');
  yield* climbAboard(c, 'fire');
  c.flag('earth_on_fire');
  yield* until(c, () => onCap(c, 'fire', TOP), 0, 900, 'fire on the top cap');
  yield* go(c, 30.5);
  c.flag('earth_off_fire');
  yield* go(c, 31);                     // the scale: the lift goes down to the middle floor
  yield* waitFlag(c, 'water_aboard');
  yield* go(c, 27);                     // stepping off sends it back up; the earth gem on the way
  yield* hop(c);
  yield* go(c, 24);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 7);                      // the air gem: only her jump reaches it
  yield* hop(c);
  yield* go(c, 6);
  yield* waitFlag(c, 'water_loading_air');
  yield* climbAboard(c, 'water');
  c.flag('air_on_water');
  yield* until(c, () => onCap(c, 'water', MID), 0, 800, 'water on the cap');
  yield* go(c, 12);                     // her turbine, beside the lift
  c.flag('air_off_water');
  c.flag('air_at_turbine');
  yield* until(c, () => onCap(c, 'fire', TOP), 0, 2400, 'fire and earth up gale B');
  yield* until(c, () => liftDown(c), 0, 1200, 'the lift to come down');
  yield* go(c, 10.1, { tol: 0.2 });
  c.flag('air_aboard');
  yield* until(c, () => liftUp(c), 0, 1200, 'the lift to go up');
  yield* go(c, 6);
};

export const scripts = { fire, water, earth, air };

// ---- shortcuts that must fail ----
const idle = function* (c) { yield 0; };

/** Air runs and jumps along the water tunnel to reach the first wind by herself. */
const airJumpsTheTunnel = function* (c) {
  yield* go(c, 4);
  yield* until(c, () => c.ent('clockA').s.on === 1, 0, 600, 'the clock');
  for (let t = 0; t < 200; t++) yield IN_RIGHT | (t > 18 && t < 40 ? IN_JUMP : 0);
  yield* until(c, () => c.bottom <= MID, IN_RIGHT, 300, 'air in the first wind');
};
const waterPressesForAir = function* (c) {
  yield* go(c, 10);
  yield* interact(c);
  yield* go(c, 9);
};

/** Air rides up but never touches her turbine: Fire's run alone. */
const airSkipsTurbine = function* (c) {
  yield* go(c, 6);
  yield* waitFlag(c, 'water_loading_air');
  yield* climbAboard(c, 'water');
  c.flag('air_on_water');
  yield* until(c, () => onCap(c, 'water', MID), 0, 800, 'water on the cap');
  yield* go(c, 17);
  c.flag('air_off_water');
  c.flag('air_at_turbine');
};

/** Fire stands on the scale instead of Earth, and Earth goes straight home. */
const fireOnTheScale = function* (c) {
  yield* waitFlag(c, 'earth_waiting');
  yield* waitFlag(c, 'air_at_turbine');
  yield* go(c, 19);
  yield* interact(c);
  yield* go(c, 25);
  yield* until(c, () => c.bottom <= MID, 0, 400, 'fire to ride his flue');
  yield* go(c, 22.6);
  c.flag('fire_waiting');
  yield* waitFlag(c, 'earth_on_fire');
  yield* go(c, 26.5);
  yield* go(c, 28.5);
  yield* until(c, () => c.bottom <= TOP && c.me.grounded === 1, 0, 400, 'fire to ride gale B');
  yield* waitFlag(c, 'earth_off_fire');
  yield* go(c, 31);
  yield* wait(c, 2400);
};
const earthStraightHome = function* (c) {
  yield* waitFlag(c, 'water_loading_earth');
  yield* climbAboard(c, 'water');
  c.flag('earth_on_water');
  yield* until(c, () => onCap(c, 'water', MID), 0, 800, 'water on the cap');
  yield* go(c, 21.2);
  c.flag('earth_off_water');
  c.flag('earth_waiting');
  yield* waitFlag(c, 'fire_waiting');
  yield* climbAboard(c, 'fire');
  c.flag('earth_on_fire');
  yield* until(c, () => onCap(c, 'fire', TOP), 0, 900, 'fire on the top cap');
  yield* go(c, 27.5);
  c.flag('earth_off_fire');
  yield* go(c, 24);
};

const shortcuts = [
  { name: 'Air jumps along the water tunnel into the first wind by herself', scripts: { air: airJumpsTheTunnel, water: waterPressesForAir, fire: idle, earth: idle } },
  { name: "Fire's run with nobody at Air's turbine", scripts: { fire, water, earth, air: airSkipsTurbine } },
  { name: 'Fire stands on the scale instead of Earth', scripts: { fire: fireOnTheScale, water, earth: earthStraightHome, air } },
];

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'water', 'earth', 'air'], scripts, shortcuts }],
  roles: { 'fire,water,earth,air': {
    water: 'The only one who can wade to the first wind and start its clock: she carries Air up, comes back down, and carries Earth.',
    fire: 'Rides his own flue up on Water\'s clock, then carries Earth up the second wind, the only one who can stand at its foot.',
    earth: 'The passenger who never flies: changes carriers halfway up, then calls the lift by standing on the scale and sends it up by stepping off.',
    air: 'Has to be carried up first, because the second wind also needs her turbine on the middle floor while Earth changes carriers.',
  } },
};
