// Wipe Your Feet: the stone on the doormat keeps the gate shut. Fire lifts it off from his lava pit
// under the bridge, Water carries Earth over the mat (a rider weighs nothing on a floor plate), Earth's
// weight unlocks the lintel, and the lintel scrapes the stone off Fire's head so it rolls home.
import { IN_LEFT, IN_RIGHT, TILE, go, jump, drop, until, wait, climbOnto } from '../../kit.mjs';

const T = TILE;
const isOpen = (c, id, px) => c.ent(id).s.open >= px;
const stoneHome = (c) => c.ent('stone').s.x <= 13.2 * T && c.ent('stone').s.y >= 12 * T;
const landed = (c, row) => c.me.grounded === 1 && c.bottom === row * T;

/** Fire, from anywhere in the west hall: down the hatch and under the bridge. */
export function* fireToBridge(c) {
  yield* go(c, 7);
  yield* drop(c);
  yield* until(c, () => landed(c, 15), 0, 120, 'Fire in the lava');
  yield* go(c, 13, { noHop: true });
}
/** Fire jumps up through the bridge and comes up wearing the stone. */
export function* fireLifts(c) {
  yield* jump(c, 0);
  yield* until(c, () => landed(c, 13), 0, 90, 'Fire on the bridge');
  if (c.ent('stone').s.y > 11.5 * T) throw new Error('the stone is not on Fire\'s head');
}
/** Fire walks the stone up the slope and under the lintel, then down into the lower hall. */
export function* firePosts(c) {
  yield* go(c, 20, { noHop: true });
  yield* until(c, () => isOpen(c, 'lintel', 32), 0, 3000, 'the lintel open');
  yield* until(c, () => c.tx >= 26.5, IN_RIGHT, 300, 'Fire through the tunnel');
}
export function* lowerHallHome(c, x) {
  yield* until(c, () => c.tx >= 26.6, IN_RIGHT, 300, 'to the drop');
  yield* until(c, () => landed(c, 15), IN_RIGHT, 200, 'down the drop');
  yield* until(c, () => isOpen(c, 'exitdoor', 120), 0, 3000, 'the exit door');
  yield* go(c, x, { noHop: true });
}

const fire = function* (c) {
  yield* fireToBridge(c);
  yield* until(c, () => c.has('water_on_mat'), 0, 3000, 'Water waiting on the mat');
  yield* fireLifts(c);
  yield* until(c, () => c.has('water_in_tunnel'), 0, 3000, 'Water in the tunnel');
  yield* firePosts(c);
  yield* lowerHallHome(c, 35);
};

/** Water, from the west hall: stand for Earth, then wade the ditch and wait on the mat. */
export function* waterFerriesToMat(c) {
  yield* until(c, () => c.player('fire').y > 13 * TILE, 0, 600, 'Fire down the hatch');
  yield* go(c, 8, { noHop: true });
  c.flag('ladder');
  yield* until(c, () => c.has('aboard'), 0, 3000, 'Earth aboard');
  yield* go(c, 15, { noHop: true });
  c.flag('water_on_mat');
}
export function* waterUpTheSlope(c) {
  yield* until(c, () => isOpen(c, 'gate', 90), 0, 3000, 'the gate');
  yield* until(c, () => c.tx >= 20.2, IN_RIGHT, 300, 'Water to the top');
  yield* until(c, () => c.me.grounded === 1 && Math.abs(c.me.vx) < 0.1, 0, 60, 'Water standing');
  c.flag('water_at_top');
  yield* until(c, () => isOpen(c, 'lintel', 32), 0, 3000, 'the lintel');
  yield* go(c, 25, { noHop: true });
  c.flag('water_in_tunnel');
}
const water = function* (c) {
  yield* waterFerriesToMat(c);
  yield* waterUpTheSlope(c);
  yield* until(c, () => stoneHome(c), 0, 3000, 'the stone home');
  yield* lowerHallHome(c, 36);
};

export function* earthBoards(c) {
  yield* until(c, () => c.has('ladder'), 0, 3000, 'Water standing for him');
  yield* climbOnto(c, 'water');
  c.flag('aboard');
}
export function* earthToPost(c) {
  yield* until(c, () => c.has('water_at_top') && c.player('water').grounded, 0, 3000, 'Water at the top');
  yield* jump(c, 1, { steerUntil: 22 });
  yield* until(c, () => landed(c, 7), 0, 60, 'Earth in the alcove');
  yield* go(c, 22.5, { noHop: true });
}
const earth = function* (c) {
  yield* earthBoards(c);
  yield* earthToPost(c);
  yield* until(c, () => stoneHome(c), 0, 3000, 'the stone home');
  yield* until(c, () => c.tx <= 20.7, IN_LEFT, 120, 'off the alcove');
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'down on the slope');
  yield* until(c, () => c.tx >= 25, IN_RIGHT, 300, 'Earth into the tunnel');
  yield* lowerHallHome(c, 34);
};

export const scripts = { fire, water, earth };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'water', 'earth'], scripts }],
  roles: {
    'fire,water,earth': {
      fire: 'Walks the lava under the bridge, comes up wearing the stone, and walks it under the lintel.',
      water: 'Wades the ditch with Earth on her head and carries him over the doormat.',
      earth: 'Rides over the mat, then holds the post that unlocks the lintel.',
    },
  },
};
