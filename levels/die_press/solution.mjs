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

/** Air: jump from the crawlway into the draught in the pocket above it. */
function* rise(c) {
  for (let i = 0; i < 14; i++) yield IN_JUMP;
  yield* until(c, () => c.ent('turbine').s.on === 1, 0, 120, 'Air at the turbine');
}

/** The keepers' way home once the stone lies on the anvil. */
function* homeFromTop(c, exitX) {
  yield* go(c, 26);
  yield* jump(c, 1, { steerUntil: 27.5 });  // onto the step
  yield* jump(c, 1, { steerUntil: 31 });    // up into the high passage over the crawlway
  yield* go(c, 37);                         // and down the press column
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 6 * TILE, 0, 120, 'Fire on the grating');
  yield* dropAt(c, 37, 'press1', 'press 1 open for good');
  yield* homeFromMiddle(c, exitX);
}
function* homeFromMiddle(c, exitX) {
  yield* dropAt(c, 4, 'press2', 'press 2 open for good');
  yield* homeFromBottom(c, exitX);
}
function* homeFromBottom(c, exitX) {
  yield* dropAt(c, 37, 'press3', 'press 3 open for good');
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
  yield* rise(c);
  yield* holdAt(c, 12, () => c.has('stone2'), 6000, 'keeping press 2');
  yield* until(c, () => c.tx >= 13.2 && c.me.grounded === 1, IN_RIGHT, 300, 'out of the draught');
  yield* until(c, below(c, 11), 0, 600, 'the stone stamped through');
  yield* go(c, 12);
  yield* rise(c);
  yield* holdAt(c, 12, () => c.has('earthB'), 6000, 'keeping press 2 for Earth');
  yield* until(c, () => c.tx >= 13.2 && c.me.grounded === 1, IN_RIGHT, 300, 'out of the draught');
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
/** Earth from the start down to the vault, following the stone through all three presses. */
function* earthDown(c) {
  yield* waitFlag(c, 'waterB');
  // top hall: push the stone into press 1's doorway
  yield* until(c, () => stoneX(c) >= 37 * TILE - 0.5, IN_RIGHT, 900, 'stone into press 1');
  yield* go(c, 35);                       // stand clear: a body under the press holds it up
  c.flag('stone1');
  yield* until(c, below(c, 7), 0, 600, 'stamp 1');
  yield* dropAt(c, 37, 'press1', 'press 1 for Earth');
  c.flag('earthM');
  // middle: step off to the right, push left into press 2
  yield* until(c, () => c.tx >= 38.2 && c.me.grounded === 1, IN_RIGHT, 300, 'off the stone');
  yield* until(c, () => stoneX(c) <= 4 * TILE + 0.5, IN_LEFT, 1500, 'stone into press 2');
  yield* go(c, 6);
  c.flag('stone2');
  yield* until(c, below(c, 11), 0, 600, 'stamp 2');
  yield* dropAt(c, 4, 'press2', 'press 2 for Earth');
  c.flag('earthB');
  // bottom: step off to the left, push right into press 3
  yield* until(c, () => c.tx <= 3.3 && c.me.grounded === 1, IN_LEFT, 300, 'off the stone');
  yield* until(c, () => stoneX(c) >= 37 * TILE - 0.5, IN_RIGHT, 1500, 'stone into press 3');
  yield* go(c, 35);
  c.flag('stone3');
  yield* until(c, below(c, 15), 0, 600, 'stamp 3');
  yield* dropAt(c, 37, 'press3', 'press 3 for Earth');
  c.flag('earthV');
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* earthDown(c);
  // vault: step off to the left, push right onto the anvil
  yield* until(c, () => c.tx <= 36.3 && c.me.grounded === 1, IN_LEFT, 300, 'off the stone');
  yield* until(c, () => stoneX(c) >= 38 * TILE - 0.5, IN_RIGHT, 600, 'stone onto the anvil');
  yield* go(c, 2);
};

// ---- shortcuts that must fail ----

/** @type {import('../../kit.mjs').Script} */
const idle = function* () {};

/** Earth stands on the anvil himself, lets everyone home, then runs for the vault door. */
const earthHoldsTheAnvil = function* (c) {
  yield* earthDown(c);
  yield* jump(c, 1, { steerUntil: 38.5 }); // off the stone's top, onto the anvil beside it
  yield* until(c, () => c.ent('anvil').s.on === 1, IN_RIGHT, 120, 'Earth on the anvil');
  if (stoneX(c) >= 38 * TILE - 16) throw new Error('the stone went onto the anvil: not the cheat');
  yield* until(c, () => ['fire', 'water', 'air'].every((e) => c.player(e).inDoor === 1), 0, 4000, 'the others home');
  yield* go(c, 2);
};

/** Earth goes ahead of the stone to catch it below. */
const earthGoesFirst = function* (c) {
  yield* waitFlag(c, 'waterB');
  yield* go(c, 37);
  yield* drop(c);
};

/** After the first stamp Earth climbs the press column to the hall, to keep the top plate himself. */
const earthClimbsToTheHall = function* (c) {
  yield* waitFlag(c, 'waterB');
  yield* until(c, () => stoneX(c) >= 37 * TILE - 0.5, IN_RIGHT, 900, 'stone into press 1');
  yield* go(c, 35);
  c.flag('stone1');
  yield* until(c, below(c, 7), 0, 600, 'stamp 1');
  yield* until(c, () => open(c, 'press1'), 0, 600, 'press 1 open again');
  yield* go(c, 37);
  yield* jump(c, -1, { steerUntil: 30 });   // three tiles up to the high passage
  yield* go(c, 20);
};

/** Air touches the turbine and runs for the middle press before it shuts. */
const airTapsAndRuns = function* (c) {
  yield* dropAt(c, 37, 'press1', 'press 1 for Air');
  c.flag('airM');
  yield* go(c, 12);
  yield* rise(c);
  yield* until(c, () => c.tx >= 13.2 && c.me.grounded === 1, IN_RIGHT, 300, 'out of the draught');
  yield* go(c, 5);
  yield* dropAt(c, 4, 'press2', 'press 2 still open');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Earth stands on the anvil instead of the stone', scripts: { fire, water, air, earth: earthHoldsTheAnvil } },
        { name: 'Earth goes ahead of the stone to catch it below', scripts: { fire, water, air, earth: earthGoesFirst } },
        { name: 'Earth climbs to the hall to keep the top plate', scripts: { fire, water, air, earth: earthClimbsToTheHall } },
        { name: 'Air taps the turbine and runs for the middle press', scripts: { fire, water: idle, earth: idle, air: airTapsAndRuns } },
      ],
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
