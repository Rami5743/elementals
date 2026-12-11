import { IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT, TILE } from '../../kit.mjs';
import { go, until, wait, waitFlag } from '../../kit.mjs';
import { climbAboard } from '../_lib.mjs';

const STREET = 12 * TILE; // feet on the street
const FLOOR = 16 * TILE;  // feet on a pit floor
const PIT = { 1: 6, 2: 15, 3: 24 }; // left column of each pit

/** From a pit floor, out by the near side: the crawl, the shaft, the step, up through the grating. */
function* climbOut(c, pit) {
  const p = PIT[pit];
  yield* go(c, p - 2);                                               // through the crawl into the shaft
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 14 * TILE && c.tx < p - 2.2,
    IN_LEFT | IN_JUMP, 200, 'up onto the step');
  yield* go(c, p - 3);
  yield* wait(c, 2);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === STREET, IN_JUMP, 200, 'up through the grating');
}

/** Stand still until somebody's centre is past tile x. */
const past = (c, who, x) => () => c.player(who).x / TILE + 0.4 > x;

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 10);                                                  // down into pit 1, onto the lava seat
  yield* until(c, () => c.ent('lid1').s.open === 0, 0, 200, 'lid 1 to shut');
  c.flag('lid1');
  yield* until(c, () => past(c, 'water', 12)() && past(c, 'air', 12)(), 0, 3000, 'everyone over lid 1');
  yield* climbOut(c, 1);                                             // the pier climbs out behind
  c.flag('fireOut');
  yield* go(c, 1);
  yield* waitFlag(c, 'bridged');
  yield* go(c, 31);
  yield* waitFlag(c, 'barOpen');
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'lid1');
  yield* go(c, 18);                                                  // over lid 1, down into pit 2
  yield* until(c, () => c.ent('lid2').s.open === 0, 0, 200, 'lid 2 to shut');
  c.flag('lid2');
  yield* until(c, () => past(c, 'water', 21)() && past(c, 'air', 21)(), 0, 3000, 'water and air over lid 2');
  yield* climbOut(c, 2);
  c.flag('earthOut');
  yield* waitFlag(c, 'bridged');
  yield* go(c, 32);
  yield* waitFlag(c, 'barOpen');
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'lid1');
  yield* go(c, 13);
  yield* waitFlag(c, 'lid2');
  yield* go(c, 28);                                                  // down into pit 3, to its far wall
  yield* until(c, () => c.me.grounded === 1 && c.bottom === FLOOR, 0, 200, 'the floor of pit 3');
  c.flag('ladder');
  yield* waitFlag(c, 'airOut');
  yield* climbOut(c, 3);
  c.flag('waterOut');
  yield* go(c, 21);
  yield* waitFlag(c, 'bridged');
  yield* go(c, 33);
  yield* waitFlag(c, 'barOpen');
  yield* go(c, 38);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'lid1');
  yield* go(c, 12);
  yield* waitFlag(c, 'lid2');
  yield* go(c, 22);
  yield* waitFlag(c, 'ladder');
  yield* go(c, 26);                                                  // down into pit 3 too
  yield* until(c, () => c.me.grounded === 1 && c.bottom === FLOOR, 0, 200, 'the floor of pit 3');
  yield* climbAboard(c, 'water');                                    // onto Water's head
  yield* until(c, () => c.me.grounded === 1 && c.bottom === STREET && c.tx > 29, IN_RIGHT | IN_JUMP, 200, 'out onto the far bank');
  c.flag('airOut');
  yield* go(c, 29);
  yield* until(c, () => c.has('fireOut') && c.has('earthOut') && c.has('waterOut'), 0, 3000, 'everyone out of the pits');
  yield* until(c, () => c.ent('lever').s.on === 1, IN_INTERACT, 30, 'the lever on');
  c.flag('bridged');
  yield* until(c, () => c.player('fire').x / TILE > 30.5 && c.player('earth').x / TILE > 31.5
    && c.player('water').x / TILE > 32.5 && c.player('fire').grounded, 0, 3000, 'everyone across');
  yield* wait(c, 2);
  yield* until(c, () => c.ent('lever').s.on === 0, IN_INTERACT, 30, 'the lever off');
  yield* until(c, () => c.ent('bar').s.open >= 90, 0, 200, 'the bar');
  c.flag('barOpen');
  yield* until(c, () => c.player('fire').x / TILE > 35.5, 0, 600, 'fire past');
  yield* go(c, 35);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
  }],
  roles: {
    'fire,water,earth,air': {
      fire: 'The pier of the first pit: only he can sit on its lava seat.',
      earth: 'The pier of the second pit, so he can never be the pier of the third.',
      water: 'The ladder: she goes down into the last pit so that Air can climb out of it.',
      air: 'Jumps out of the last pit from Water’s head and works the lever on the far bank.',
    },
  },
};
