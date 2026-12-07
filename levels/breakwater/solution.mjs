// Breakwater: Earth's stone has to stop on the one-tile lake at the lip of the drop, and the only
// place to stand in its way there is mid-air, in the updraft over the drop. Water floats in it;
// Earth falls straight through it. So Water starts the conveyor that brings the stone up to Earth,
// switches the updraft on from the far ledge, and hangs in it while Earth sends the stone down.
import { IN_LEFT, IN_RIGHT, TILE, go, holdAt, interact, leap, until, wait, waitFlag } from '../../kit.mjs';

const moored = (c) => c.ent('mooring').s.on === 1;
const stoneAtTop = (c) => { const s = c.ent('stone').s; return s.x === 9 * TILE && s.y <= 6 * TILE + 2; };

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // over the lake and down the drop (the updraft is off) to the basin
  yield* go(c, 23);
  yield* interact(c); // the conveyor: the stone rides back to the lift
  yield* go(c, 24);
  yield* interact(c); // the updraft, for the way back up
  yield* until(c, () => c.tx < 21.6, IN_LEFT, 120, 'the updraft');
  yield* until(c, () => c.bottom <= 16 * TILE + 4, 0, 200, 'the top of the updraft');
  yield* go(c, 20); // out of the updraft onto the lake
  yield* leap(c, 24); // over the drop to the ledge
  yield* go(c, 25);
  yield* waitFlag(c, 'stoneUp');
  yield* interact(c); // the updraft runs for six seconds
  yield* go(c, 23.5);
  yield* leap(c, 20); // back down onto the lake
  yield* go(c, 21.5); // into the updraft
  c.flag('hover');
  yield* holdAt(c, 21.5, () => moored(c), 600, 'the stone to moor');
  // out of the updraft, down to the basin, through Earth's open gate and up the chimney
  yield* until(c, () => c.tx >= 22.4, IN_RIGHT, 120, 'out of the updraft');
  yield* go(c, 27);
  yield* until(c, () => c.bottom <= 15 * TILE + 2 && c.me.grounded === 1, IN_RIGHT, 300, 'the top of the chimney');
  c.flag('ledge');
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* until(c, () => stoneAtTop(c), 0, 3000, 'the stone to come up the lift');
  c.flag('stoneUp');
  yield* waitFlag(c, 'hover');
  // push it off the lift onto the slope
  yield* until(c, () => c.ent('stone').s.x > 10.5 * TILE, IN_RIGHT, 300, 'the push');
  yield* until(c, () => moored(c), 0, 600, 'the mooring');
  // after it: into the shaft, up on the lift, down the slope
  yield* until(c, () => c.tx >= 12, IN_RIGHT, 900, 'the slope');
  yield* go(c, 19);
  yield* waitFlag(c, 'ledge');
  yield* go(c, 20); // onto the floating stone
  yield* until(c, () => c.tx >= 21.6, IN_RIGHT, 200, 'the drop');
  yield* go(c, 27);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['water', 'earth'], scripts: { water, earth } }],
  roles: {
    'water,earth': {
      water: 'Starts the conveyor, switches the updraft on and hangs in it at the lip of the drop to stop the stone.',
      earth: 'Sends the stone down from the lift at the right moment, then crosses the lake on it.',
    },
  },
};
