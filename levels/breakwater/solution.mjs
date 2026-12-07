// Breakwater: Earth's stone has to stop on the one-tile lake at the lip of the drop, and the only
// place to stand in its way there is mid-air, in the updraft over the drop. Water floats in it;
// Earth falls straight through it. The blower that runs the updraft is behind a gate that latches
// only when something heavy falls down the drop, so the first stone has to be let go; Water starts
// the conveyor that brings it back to Earth, switches the updraft on from the far ledge, and hangs
// in it while Earth sends the stone down again.
import { IN_LEFT, IN_RIGHT, TILE, go, holdAt, interact, leap, until, wait, waitFlag } from '../../kit.mjs';

const moored = (c) => c.ent('mooring').s.on === 1;
const stoneAtTop = (c) => { const s = c.ent('stone').s; return s.x >= 9 * TILE - 2 && s.x <= 9.4 * TILE && s.y <= 6 * TILE + 4; };

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // wait for the first stone to go by, then over the lake and down the drop to the basin
  yield* waitFlag(c, 'letGo');
  yield* until(c, () => c.ent('gt').s.open >= 60, 0, 600, 'the tripwire');
  yield* until(c, () => c.tx <= 22.5, IN_LEFT, 300, 'the edge of the drop');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 18 * TILE - 1, 0, 200, 'the basin');
  yield* leap(c, 23.5); // up the step into the low doorway
  yield* interact(c); // the conveyor: the stone rides back to the lift
  yield* go(c, 24); // the chimney takes her up to the ledge
  yield* until(c, () => c.bottom <= 15 * TILE + 2 && c.me.grounded === 1, IN_RIGHT, 300, 'the top of the chimney');
  yield* go(c, 33);
  yield* waitFlag(c, 'stoneUp');
  yield* interact(c); // the updraft runs for six seconds
  yield* go(c, 23.5);
  yield* leap(c, 20); // down onto the lake
  yield* go(c, 21.5); // into the updraft
  c.flag('hover');
  yield* holdAt(c, 21.5, () => moored(c), 600, 'the stone to moor');
  // out of the updraft, down to the basin, through Earth's open gate and up the chimney
  yield* until(c, () => c.tx >= 22.4, IN_RIGHT, 120, 'out of the updraft');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'the belt');
  yield* leap(c, 23.5); // up into the low doorway
  yield* go(c, 24);
  yield* until(c, () => c.bottom <= 15 * TILE + 2 && c.me.grounded === 1, IN_RIGHT, 300, 'the top of the chimney');
  c.flag('ledge');
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // the stone goes down the shaft onto the lift, and comes up at the head of the slope
  yield* until(c, () => c.ent('stone').s.y > 7 * TILE, IN_RIGHT, 600, 'the stone into the shaft');
  yield* go(c, 7.5);
  yield* until(c, () => stoneAtTop(c), 0, 900, 'the stone to come up the lift');
  // the first one has to go: only something heavy falling down the drop unlocks the blower
  yield* until(c, () => c.ent('stone').s.x > 10.5 * TILE, IN_RIGHT, 300, 'the first push');
  yield* go(c, 7.5); // off the lift, so it can go down for the stone
  c.flag('letGo');
  yield* until(c, () => stoneAtTop(c), 0, 3000, 'the stone to come round again');
  c.flag('stoneUp');
  yield* waitFlag(c, 'hover');
  yield* until(c, () => c.ent('stone').s.x > 10.5 * TILE, IN_RIGHT, 300, 'the push');
  yield* until(c, () => moored(c), 0, 600, 'the mooring');
  // after it: into the shaft, up on the lift, down the slope
  yield* until(c, () => c.tx >= 12, IN_RIGHT, 900, 'the slope');
  yield* go(c, 19);
  yield* waitFlag(c, 'ledge');
  yield* go(c, 20); // onto the floating stone
  yield* until(c, () => c.tx >= 21.6, IN_RIGHT, 200, 'the drop');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'the belt');
  yield* leap(c, 23.5); // up into the low doorway
  yield* go(c, 26);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['water', 'earth'], scripts: { water, earth } }],
  roles: {
    'water,earth': {
      water: 'Starts the conveyor, switches the updraft on from the far ledge and hangs in it at the lip of the drop to stop the stone.',
      earth: 'Lets the first stone go to unlock the blower, then sends it down again on cue and crosses the lake on it.',
    },
  },
};
