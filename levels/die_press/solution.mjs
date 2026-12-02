// Die Press: the stone goes down three storeys, each time stamped through a wooden floor by a
// door shutting on it. Fire keeps the top press, Air the middle one (hovering on its turbine),
// Water the bottom one; Earth pushes the stone and follows it down.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, holdAt, drop, waitFlag } from '../../kit.mjs';

const open = (c, id) => c.ent(id).s.open >= c.ent(id).def.h - 1;
const stoneY = (c) => c.ent('stone').s.y;
const stoneX = (c) => c.ent('stone').s.x;
const anvil = (c) => c.ent('anvil').s.on === 1;
const below = (c, row) => () => stoneY(c) >= row * TILE;

/** Drop through the one-way floor at x once its press is open. */
function* dropAt(c, x, press, what) {
  yield* until(c, () => open(c, press), 0, 6000, what);
  yield* go(c, x);
  const row = Math.floor(c.bottom / TILE);
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= (row + 2) * TILE, 0, 300, 'landing below');
}

/** Hop left over the parked stone and the step beside it. */
function* hopLeft(c, toX) {
  yield* jump(c, -1, { steerUntil: toX });
  yield* go(c, toX);
}

/** The keepers' way home once the stone lies on the anvil. */
function* homeFromTop(c, exitX) {
  yield* dropAt(c, 37, 'press1', 'press 1 open for good');
  yield* homeFromMiddle(c, exitX);
}
function* homeFromMiddle(c, exitX) {
  yield* dropAt(c, 4, 'press2', 'press 2 open for good');
  yield* homeFromBottom(c, exitX);
}
function* homeFromBottom(c, exitX) {
  yield* dropAt(c, 37, 'press3', 'press 3 open for good');
  yield* go(c, 22);
  yield* hopLeft(c, 17);
  yield* go(c, exitX);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 15);                       // gem
  yield* go(c, 20);                       // keep press 1
  c.flag('p1');
  yield* waitFlag(c, 'stone1');           // the stone lies in the doorway
  yield* go(c, 23);                       // let go: the press shuts on the stone
  yield* until(c, below(c, 7), 0, 600, 'the stone stamped through');
  yield* go(c, 20);                       // open it again for Earth
  yield* waitFlag(c, 'earthM');
  yield* until(c, () => anvil(c), 0, 9000, 'the stone on the anvil');
  yield* homeFromTop(c, 5);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* dropAt(c, 37, 'press1', 'press 1 for Air');
  c.flag('airM');
  yield* go(c, 12);
  yield* holdAt(c, 12, () => c.has('stone2'), 6000, 'keeping press 2');
  yield* until(c, () => c.tx >= 14.5 && c.me.grounded === 1, IN_RIGHT, 300, 'out of the draught');
  yield* until(c, below(c, 11), 0, 600, 'the stone stamped through');
  yield* holdAt(c, 12, () => c.has('earthB'), 6000, 'keeping press 2 for Earth');
  yield* until(c, () => anvil(c), 0, 9000, 'the stone on the anvil');
  yield* homeFromMiddle(c, 4);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'airM');
  yield* dropAt(c, 37, 'press1', 'press 1 for Water');
  yield* dropAt(c, 4, 'press2', 'press 2 for Water');
  c.flag('waterB');
  yield* go(c, 3);                        // gem
  yield* go(c, 2);                        // keep press 3
  yield* waitFlag(c, 'stone3');
  yield* go(c, 5);                        // let go
  yield* until(c, below(c, 15), 0, 600, 'the stone stamped through');
  yield* go(c, 2);
  yield* waitFlag(c, 'earthV');
  yield* until(c, () => anvil(c), 0, 9000, 'the stone on the anvil');
  yield* homeFromBottom(c, 3);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'waterB');
  // top hall: push the stone into press 1's doorway
  yield* until(c, () => stoneX(c) >= 37 * TILE - 0.5, IN_RIGHT, 900, 'stone into press 1');
  c.flag('stone1');
  yield* until(c, below(c, 7), 0, 600, 'stamp 1');
  yield* dropAt(c, 37, 'press1', 'press 1 for Earth');
  c.flag('earthM');
  // middle: step off to the right, push left into press 2
  yield* until(c, () => c.tx >= 38.2 && c.me.grounded === 1, IN_RIGHT, 300, 'off the stone');
  yield* until(c, () => stoneX(c) <= 4 * TILE + 0.5, IN_LEFT, 1500, 'stone into press 2');
  c.flag('stone2');
  yield* until(c, below(c, 11), 0, 600, 'stamp 2');
  yield* dropAt(c, 4, 'press2', 'press 2 for Earth');
  c.flag('earthB');
  // bottom: step off to the left, push right into press 3
  yield* until(c, () => c.tx <= 3.3 && c.me.grounded === 1, IN_LEFT, 300, 'off the stone');
  yield* until(c, () => stoneX(c) >= 37 * TILE - 0.5, IN_RIGHT, 1500, 'stone into press 3');
  c.flag('stone3');
  yield* until(c, below(c, 15), 0, 600, 'stamp 3');
  yield* dropAt(c, 37, 'press3', 'press 3 for Earth');
  c.flag('earthV');
  // vault: step off to the right, push left onto the anvil
  yield* until(c, () => c.tx >= 38.2 && c.me.grounded === 1, IN_RIGHT, 300, 'off the stone');
  yield* until(c, () => stoneX(c) <= 20 * TILE + 0.5, IN_LEFT, 1500, 'stone onto the anvil');
  yield* hopLeft(c, 17);
  yield* go(c, 2);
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
      fire: 'Keeps the top press open, lets go to stamp the stone, and waits upstairs until the stone is home.',
      air: 'Hovers on the turbine that keeps the middle press open, and steps out of the draught to stamp.',
      water: 'Keeps the bottom press open from the far end of the lower hall, and lets go to stamp.',
      earth: 'Pushes the stone into each doorway and follows it down, then pushes it onto the anvil.',
    },
  },
};
