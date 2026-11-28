// Springboard: every way up is four tiles, and only a boost (the rider jumps a moment after the
// one underneath) gets there. Whoever stands in the liquid at the foot of a shaft is the springboard.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, drop, go, interact, jump, leap, until, wait, waitFlag } from '../../kit.mjs';
import { climbAboard, hopAlong } from '../_lib.mjs';

const MID = 13 * TILE;   // middle floor (feet)
const TOP = 9 * TILE;    // top floor (feet)

/** Up the two steps to the raised corridor in front of the lava shaft. */
function* upSteps(c, x) {
  yield* go(c, 19);
  yield* jump(c, 1, { hold: 20, steerUntil: 20.3 });
  yield* jump(c, 1, { hold: 14, steerUntil: 21.5 });
  yield* go(c, x);
}

/** Be the springboard: wait for the partner on our head, then jump at full height. */
function* springboard(c, flag) {
  yield* waitFlag(c, flag);
  yield* wait(c, 4);
  yield* jump(c, 0, { hold: 30 });
}

/** Be the rider: wait until the springboard leaves the ground, then jump `delay` ticks later. */
function* ride(c, partner, delay = 12) {
  yield* until(c, () => c.player(partner).grounded === 0, 0, 600, `${partner} to jump`);
  yield* wait(c, delay);
  yield* jump(c, 0, { hold: 30 });
}

/** Ride a gale up a one-wide column at `x`, then step off to `exitX` once the feet clear `floor`. */
function* galeUp(c, x, exitX, floor) {
  const goal = x * TILE + TILE / 2;
  for (let t = 0; c.bottom >= floor - 6; t++) {
    const d = goal - c.cx;
    yield (t < 12 ? IN_JUMP : 0) | (Math.abs(d) < 3 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT);
    if (t > 300) throw new Error(`the gale at x=${x} never lifted ${c.me.element}`);
  }
  const dir = exitX > x ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => c.me.grounded === 1 && c.bottom === floor, dir, 300, `${c.me.element} to step off the gale`);
  yield* go(c, exitX);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // 1. Fire is the only one who can stand in the lava at the foot of the first shaft.
  yield* upSteps(c, 25);
  c.flag('fireInLava');
  yield* springboard(c, 'mounted1');
  // 2. Back down to the gale and wait for Water to press its button upstairs.
  yield* go(c, 21);
  yield* go(c, 4);
  c.flag('fireAtGale');
  yield* until(c, () => c.ent('fan1').s.on === 1, 0, 1200, 'the gale to start');
  yield* galeUp(c, 5, 7, MID);
  // 3. Water goes back down to freeze the pool. When it is on the pad, start the gale for it
  //    and race to the ice.
  yield* go(c, 8);
  yield* waitFlag(c, 'waterOnPad');
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 300, 'the pool to freeze');
  yield* interact(c);
  c.flag('galeForWater');
  yield* go(c, 27);
  yield* go(c, 28);
  c.flag('fireOnIce');
  yield* springboard(c, 'mounted2');
  // 4. Off the ice before it thaws, and over to the second gale.
  yield* go(c, 26);
  yield* go(c, 6);
  yield* leap(c, 4);
  yield* go(c, 3);
  yield* until(c, () => c.ent('fan2').s.on === 1, 0, 1500, 'the second gale');
  yield* galeUp(c, 2, 4, TOP);
  yield* go(c, 7);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'fireInLava');
  yield* upSteps(c, 24);
  yield* climbAboard(c, 'fire');
  c.flag('mounted1');
  yield* ride(c, 'fire');
  if (c.bottom !== MID) throw new Error(`water did not land on the middle floor (bottom ${c.bottom})`);
  // Press the gale button for Fire.
  yield* go(c, 8);
  yield* waitFlag(c, 'fireAtGale');
  yield* interact(c);
  // Give up the middle floor: down to the freeze pad.
  yield* until(c, () => c.player('fire').y + 30 === MID && c.player('fire').x > 6 * TILE, 0, 600, 'Fire to arrive');
  yield* go(c, 16);
  yield* drop(c);
  yield* go(c, 10);
  c.flag('waterOnPad');
  yield* waitFlag(c, 'galeForWater');
  // The pool starts thawing the moment Water steps off the pad.
  yield* go(c, 6);
  yield* galeUp(c, 5, 6, MID);
  yield* go(c, 27);
  yield* waitFlag(c, 'fireOnIce');
  yield* climbAboard(c, 'fire');
  c.flag('mounted2');
  yield* ride(c, 'fire');
  if (c.bottom !== TOP) throw new Error(`water did not land on the top floor (bottom ${c.bottom})`);
  // Wade the strip, start the second gale, go home.
  yield* go(c, 19);
  yield* interact(c);
  yield* go(c, 13);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water': {
      fire: 'The springboard twice: from the lava, then from the frozen pool in a race against the thaw.',
      water: 'Rides both boosts, starts the gale for Fire, freezes the pool from below and starts the last gale.',
    },
  },
};
