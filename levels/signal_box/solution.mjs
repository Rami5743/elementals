// Solution for Signal Box. Plain scripts, sequenced with flags.
// Rows: the hub, both tunnels and both yards stand on row 16 (bottom = 512 px); the signal box
// under the grating stands on row 19 (bottom = 608 px): rock at x17 and x21, Air's mist x18..20.
import { IN_LEFT, IN_RIGHT, TILE, drop, go, jump, until, wait, waitFlag } from '../../kit.mjs';
import { climbAboard, climbOnto, rideAlong } from '../_lib.mjs';

export const FLOOR = 16 * TILE, BOX = 19 * TILE;
export const on = (c, id) => c.ent(id).s.on === 1;
export const torchLit = (c) => on(c, 'torch');
export const inBox = (c, who) => c.player(who).y + 28 >= BOX - 1 && c.player(who).grounded === 1;

/** Stand still until a flag is up or a predicate holds. */
export function* waitFor(c, pred, what, max = 6000) {
  yield* until(c, pred, 0, max, what);
}

/** Into the hole over the exit cellar, then along the cellar to tile x. */
export function* intoCellar(c, x) {
  yield* waitFor(c, () => c.ent('hatch').s.open >= 128, 'the hatch to open');
  const dir = x * TILE + TILE / 2 > c.cx ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => c.bottom > FLOOR + 8, dir, 600, 'falling into the cellar');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing in the cellar');
  yield* go(c, x);
}

// ---------------------------------------------------------------- Air: keeps the signal box
export function* airIntoBox(c) {
  yield* go(c, 18);
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === BOX, 0, 200, 'Air to land in the mist');
  yield* go(c, 18);
  c.flag('airInBox');
}
export function* airThrow(c, flagName) {
  yield* go(c, 19); // carries Water under the pad
  yield* waitFor(c, () => on(c, 'pad'), 'the pad');
  c.flag(flagName);
}
export function* airBackTo18(c, flagName) {
  yield* go(c, 18);
  c.flag(flagName);
}
const air = function* (c) {
  yield* airIntoBox(c);
  yield* waitFlag(c, 'waterOnAir');
  yield* airThrow(c, 'padOn');
  yield* waitFlag(c, 'fireWest');
  yield* airBackTo18(c, 'airAt18');
  yield* waitFlag(c, 'waterOnAir2');
  yield* airThrow(c, 'padOn2');
  yield* waitFlag(c, 'fireHome');
  yield* airBackTo18(c, 'airAt18b');
  yield* waitFlag(c, 'waterOut2');
  yield* jump(c, 0); // up through the grating
  yield* intoCellar(c, 23);
};

// ---------------------------------------------------------------- Water: signalman and ladder
export function* waterIntoBox(c) {
  yield* go(c, 17);
  yield* waitFor(c, () => c.has('airInBox'), 'Air in the box');
  yield* drop(c); // onto the rock beside the mist
  yield* until(c, () => c.me.grounded === 1 && c.bottom === BOX, 0, 200, 'Water to land in the box');
  yield* climbOnto(c, 'air');
}
export function* waterOutOfBox(c) {
  yield* jump(c, 0); // off Air's head, up through the grating
  yield* until(c, () => c.bottom === FLOOR && c.me.grounded === 1, 0, 60, 'Water on the walkway');
}
export function* waterCarriesFire(c) {
  yield* go(c, 9); // the east bank of the pond, beside Fire
  c.flag('waterAtBank');
  yield* waitFlag(c, 'fireOnWater');
  yield* go(c, 5); // wade to the middle of the pond, under the torch
  yield* waitFor(c, () => torchLit(c), 'the torch');
  yield* go(c, 9); // back to the bank
  c.flag('waterBack');
  yield* waitFlag(c, 'fireOff');
}
const water = function* (c) {
  yield* waterIntoBox(c);
  c.flag('waterOnAir');
  yield* waitFlag(c, 'airAt18');
  yield* waterOutOfBox(c);
  yield* waterCarriesFire(c);
  yield* go(c, 17); // swims home through the thawed west crossing
  yield* waitFlag(c, 'earthHome');
  yield* waterIntoBox(c);
  c.flag('waterOnAir2');
  yield* waitFlag(c, 'airAt18b');
  yield* waterOutOfBox(c);
  c.flag('waterOut2');
  yield* intoCellar(c, 24);
};

// ---------------------------------------------------------------- Fire: the torch
export function* fireWest(c) {
  yield* waitFor(c, () => on(c, 'west_ice'), 'the west crossing to freeze');
  yield* go(c, 8);
  c.flag('fireWest');
}
export function* fireLights(c) {
  yield* waitFlag(c, 'waterAtBank');
  yield* climbAboard(c, 'water');
  c.flag('fireOnWater');
  yield* rideAlong(c, 'water', () => c.has('waterBack'));
  yield* go(c, 8); // walk off her head onto the bank
  c.flag('fireOff');
}
export function* fireHome(c) {
  yield* waitFor(c, () => on(c, 'west_ice'), 'the west crossing to freeze again');
  yield* go(c, 16);
  c.flag('fireHome');
}
const fire = function* (c) {
  yield* fireWest(c);
  yield* fireLights(c);
  yield* fireHome(c);
  yield* intoCellar(c, 25);
};

// ---------------------------------------------------------------- Earth: the stone
export function* earthEast(c) {
  yield* waitFor(c, () => on(c, 'east_ice'), 'the east crossing to freeze');
  yield* go(c, 33);
}
export function* earthPushes(c) {
  yield* waitFor(c, () => c.ent('stall').s.open >= 32, 'the stall door');
  yield* until(c, () => c.ent('stone').s.x >= 38 * TILE, IN_RIGHT, 600, 'the stone onto the plate');
}
export function* earthHome(c) {
  yield* waitFor(c, () => on(c, 'east_ice'), 'the east crossing');
  yield* intoCellar(c, 26);
  c.flag('earthHome');
}
const earth = function* (c) {
  yield* earthEast(c);
  yield* earthPushes(c);
  yield* earthHome(c);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      air: 'Keeps the signal box: only Air stands in the mist under the pad, and Water presses it from her head.',
      water: 'The signalman and the only ladder: throws the points from Air, then leaves the box to carry Fire to his torch, and goes back to bring him home.',
      fire: 'Crosses while the points are thrown, lights the torch from Water\'s head in the pond, and waits for the second throw.',
      earth: 'Crosses the other way while the box is empty and pushes the stone onto the plate under the exit hatch.',
    },
  },
};
