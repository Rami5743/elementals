import { IN_DOWN, IN_LEFT, TILE, go, until, waitFlag, interact } from '../../kit.mjs';
import { climbAboard } from '../_lib.mjs';

const MID = 11 * TILE;   // feet of whoever stands on gale A's cap (the middle floor)
const TOP = 4 * TILE;    // feet of whoever stands on gale B's cap (the top floor)
const liftDown = (c) => c.ent('lift').s.y >= 11 * TILE - 1;
const liftUp = (c) => c.ent('lift').s.y <= 4 * TILE + 1;
const onCap = (c, who, feet) => c.player(who).y + 30 <= feet && c.player(who).grounded === 1;

/** Press Down afresh until the feet are at `bottom` (through one-way ledges, one at a time). */
function* dropTo(c, bottom, max = 400) {
  for (let t = 0; c.bottom < bottom || c.me.grounded !== 1; t++) {
    if (t > max) throw new Error(`${c.me.element} could not drop to ${bottom / TILE}`);
    yield t % 8 < 4 ? IN_DOWN : 0;
  }
}

/** Water's run: press her clock in the tunnel on the way past, then wade to the foot and ride up. */
function* waterRide(c) {
  yield* go(c, 10);
  yield* interact(c);
  yield* go(c, 14.5);
  yield* until(c, () => c.bottom <= MID && c.me.grounded === 1, 0, 400, 'water to ride gale A to the cap');
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // 1. Fire's ride: Water starts the clock in her tunnel, Fire steps into the wind from his crawl.
  yield* go(c, 10);
  yield* waitFlag(c, 'fire_at_lip');
  yield* interact(c);
  yield* until(c, () => c.player('fire').y + 30 <= MID, 0, 600, 'fire to reach the middle floor');
  // 2. Load Earth first, press on the way past, run for the foot.
  yield* go(c, 7);
  c.flag('water_loading');
  yield* waitFlag(c, 'earth_on_water');
  yield* until(c, () => c.player('air').x < 1.6 * TILE, 0, 300, 'air at her turbine');
  c.flag('relay_start');
  yield* waterRide(c);
  yield* waitFlag(c, 'earth_off_water');
  // 3. Air keeps the second wind turning down below, so Water goes back for her.
  yield* waitFlag(c, 'earth_on_top');
  yield* until(c, () => c.ent('clockA').s.on === 0, 0, 600, 'clock A to run out');
  yield* dropTo(c, 19 * TILE);
  yield* go(c, 6);
  c.flag('water_back');
  yield* waitFlag(c, 'air_on_water');
  yield* waterRide(c);
  yield* waitFlag(c, 'air_off_water');
  yield* go(c, 13.5);
  // 4. The lift only runs between the middle and the top, and only Earth can call it.
  yield* until(c, () => liftDown(c), 0, 1200, 'the lift to come down');
  yield* waitFlag(c, 'air_aboard');
  yield* go(c, 10.9, { tol: 0.2 });
  c.flag('water_aboard');
  yield* until(c, () => liftUp(c), 0, 1200, 'the lift to go up');
  yield* go(c, 8);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 23.5);
  c.flag('fire_at_lip');
  yield* until(c, () => c.ent('flue').s.on === 1, 0, 600, 'his flue');
  yield* go(c, 25);
  yield* until(c, () => c.bottom <= MID, 0, 400, 'fire to ride his flue');
  yield* go(c, 19);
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
  yield* waitFlag(c, 'water_loading');
  yield* climbAboard(c, 'water');
  c.flag('earth_on_water');
  yield* until(c, () => onCap(c, 'water', MID), 0, 800, 'water on the cap');
  yield* go(c, 17);
  c.flag('earth_off_water');
  yield* waitFlag(c, 'fire_waiting');
  yield* climbAboard(c, 'fire');
  c.flag('earth_on_fire');
  yield* until(c, () => onCap(c, 'fire', TOP), 0, 900, 'fire on the top cap');
  yield* go(c, 30.5);
  c.flag('earth_off_fire');
  c.flag('earth_on_top');
  yield* go(c, 31);                     // the scale: the lift goes down to the middle floor
  yield* waitFlag(c, 'water_aboard');
  yield* go(c, 24);                     // stepping off sends it back up
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'earth_on_water');
  yield* go(c, 1);
  yield* until(c, () => onCap(c, 'fire', TOP), IN_LEFT, 900, 'fire and earth up gale B');
  yield* go(c, 4.5);
  yield* waitFlag(c, 'water_back');
  yield* climbAboard(c, 'water');
  c.flag('air_on_water');
  yield* until(c, () => onCap(c, 'water', MID), 0, 800, 'water on the cap');
  yield* go(c, 12.5);
  c.flag('air_off_water');
  yield* until(c, () => liftDown(c), 0, 1200, 'the lift to come down');
  yield* go(c, 10.1, { tol: 0.2 });
  c.flag('air_aboard');
  yield* until(c, () => liftUp(c), 0, 1200, 'the lift to go up');
  yield* go(c, 6);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'water', 'earth', 'air'], scripts: { fire, water, earth, air } }],
  roles: { 'fire,water,earth,air': {
    water: 'Starts the first wind on her own clock and carries Earth up it, then goes back down to carry Air.',
    fire: 'Rides the first wind alone through his crawl, then carries Earth up the second.',
    earth: 'The passenger: changes carriers halfway up, then calls the lift down and sends it up.',
    air: 'Keeps the second wind turning from the ground floor, which leaves her below until Water fetches her.',
  } },
};
