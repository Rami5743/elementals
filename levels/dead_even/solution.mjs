// Dead Even: one rope, two cages. Cage Q (2 wide) is the light players' side; cage P (1 wide) carries
// a crate that can never leave it. On a rope Earth pulls 2, Water 1, the crate 1, Air 1/2.
// The only door to cage Q's foot needs a body on the lowered cage (a plate over its bottom stop)
// and Air at the turbine upstairs, both at once.
//  1. Water and Air ride gale A up and step onto Q: 1.5 against the crate's 1, Q sinks.
//  2. At the foot Air steps off; Water stays, a tie with the crate, so the cage stays down.
//  3. Air rides gale B up and turns the turbine: the door opens, Earth walks onto the cage.
//  4. Water steps off (Earth's 2 holds it down) and rides gale B up.
//  5. Water and Air step onto the crate on P: 2.5 against Earth's 2, Earth rides up.
//  6. Water and Air ride gale A up. Everyone home.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';
import { climbOnto } from '../_lib.mjs';

const TOP = 7 * TILE; // feet of anyone standing in the top hall
const FOOT = 19 * TILE; // feet of anyone standing in the bottom rooms
const rope = (c) => c.ent('rope').s;
const qDown = (c) => rope(c).d >= 12 * TILE - 1; // cage Q at its bottom stop
const qUp = (c) => rope(c).d <= 1;

/** Ride a gale up its one-wide shaft at `shaft`, then steer off onto the hall floor toward `land`. */
function* rideGale(c, shaft, land) {
  const toward = shaft * TILE + TILE / 2 > c.cx ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => Math.abs(c.cx - (shaft * TILE + TILE / 2)) < 4, toward, 300, `into the gale at ${shaft}`);
  yield* until(c, () => c.bottom < TOP - TILE, 0, 400, 'the gale to lift me above the hall floor');
  const off = land > shaft ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => c.me.grounded === 1 && c.bottom === TOP, off, 400, `off the gale toward ${land}`);
  yield* go(c, land);
}

/** Hop a one-tile hole (or the crate in its well) in the direction of travel. */
function* hopOver(c, dir, land) {
  yield* jump(c, dir, { hold: 12, steerUntil: land });
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // up gale A first, onto the far tile of cage Q
  yield* go(c, 9);
  yield* hopOver(c, -1, 7);
  yield* go(c, 4);
  yield* rideGale(c, 3, 5);
  yield* go(c, 7);
  yield* hopOver(c, 1, 9); // the hole over cage P's shaft
  yield* go(c, 17);
  c.flag('air_on_q');
  yield* until(c, () => qDown(c), 0, 600, 'cage Q to reach the foot');
  // the tie: Air steps off, Water stays
  yield* go(c, 18);
  yield* rideGale(c, 19, 21);
  yield* go(c, 22); // the turbine: with Water on the cage below, the door opens
  yield* until(c, () => c.player('earth').x >= 16 * TILE && c.player('earth').y + 30 === FOOT, 0, 1500, 'Earth onto the cage');
  yield* waitFlag(c, 'water_on_p');
  // back across to cage P, over gale B's shaft and cage Q's empty top
  yield* go(c, 20);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === TOP && c.cx < 19 * TILE, IN_LEFT, 400, 'across gale B');
  yield* go(c, 18);
  yield* hopOver(c, -1, 15);
  yield* go(c, 10);
  yield* climbOnto(c, 'water');
  c.flag('air_on_p');
  yield* until(c, () => c.bottom > 15 * TILE && c.me.grounded === 1 && Math.abs(c.me.vy) < 0.01 && rope(c).d <= 1, 0, 600, 'cage P to reach the foot');
  yield* jump(c, -1, { hold: 8, steerUntil: 7 });
  yield* go(c, 4);
  yield* rideGale(c, 3, 6);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'air_on_q');
  yield* go(c, 9);
  yield* hopOver(c, -1, 7);
  yield* go(c, 4);
  yield* rideGale(c, 3, 5);
  yield* go(c, 7);
  yield* hopOver(c, 1, 9);
  yield* go(c, 16); // 1 + 1/2 against the crate: cage Q sinks
  yield* until(c, () => qDown(c), 0, 600, 'cage Q to reach the foot');
  yield* until(c, () => c.player('air').x > 18 * TILE, 0, 300, 'Air to step off');
  yield* go(c, 17); // still aboard: Water against the crate is a tie
  yield* until(c, () => c.player('earth').x + 13 < 17 * TILE && c.player('earth').x >= 16 * TILE - 4 && c.player('earth').y + 30 === FOOT, 0, 1500, 'Earth onto the cage');
  yield* wait(c, 10);
  yield* go(c, 18);
  yield* rideGale(c, 19, 18);
  yield* hopOver(c, -1, 15); // cage Q's top is open: it is down, under Earth
  yield* go(c, 9);
  yield* until(c, () => c.me.grounded === 1 && c.bottom > TOP, IN_LEFT, 120, 'down onto the crate');
  c.flag('water_on_p');
  yield* until(c, () => rope(c).d <= 1 && c.me.grounded === 1 && c.bottom > 15 * TILE, 0, 900, 'cage P to reach the foot');
  yield* until(c, () => c.player('air').x < 8 * TILE - 4 && c.player('air').me !== undefined ? true : c.player('air').x < 8 * TILE - 4, 0, 300, 'Air to jump off');
  yield* jump(c, -1, { hold: 8, steerUntil: 7 });
  yield* go(c, 4);
  yield* rideGale(c, 3, 5);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 13);
  yield* until(c, () => c.ent('door').s.open >= 90, 0, 3000, 'the cage door');
  yield* go(c, 16);
  yield* until(c, () => qUp(c), 0, 3000, 'cage Q to carry me up');
  yield* go(c, 12);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['water', 'earth', 'air'], scripts: { water, earth, air } }],
  roles: {
    'water,earth,air': {
      water: 'Rides cage Q down with Air and stays aboard as the tie, then rides the crate\'s cage down to lift Earth.',
      earth: 'The cargo: walks through the cage door onto the lowered cage and is lifted against the crate and both partners.',
      air: 'Rides down to sink the cage, climbs back up to turn the turbine that opens the cage door, then rides down again as the deciding half.',
    },
  },
};
