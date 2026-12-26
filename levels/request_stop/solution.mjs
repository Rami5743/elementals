// The solution, written as each player's steps (see docs/SOLUTIONS.md). The same steps record
// the replay that `node kit.mjs check <level>` tests, and play as computer partners for a
// player alone: `check` also tests them with a slow or absent-minded partner. A step says what
// it is doing, how to tell from the game that it is done, and how to do it.
import { FOREVER, IN_LEFT, IN_RIGHT, TILE, go, gone, goHome, jump, runJump, until } from '../../kit.mjs';

const gems = (c) => Object.values(c.state.gems).reduce((a, b) => a + b, 0);

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Taking the gem',
    done: (c) => gems(c) >= 1,
    *run(c) {
      yield* go(c, 20); // under the gem
      yield* jump(c, 0); // straight up through it
    },
  },
  {
    say: 'Melting the ice in front of your door',
    done: (c) => gone(c, 'ice'),
    *run(c) {
      // lean on the ice until it melts (Fire melts it by touching it)
      yield* until(c, () => gone(c, 'ice'), IN_LEFT, 600, 'the ice to melt');
    },
  },
  goHome(37), // through the lava (safe for Fire), over Water and into the door
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Jumping the lava',
    done: (c) => c.tx >= 26 || gone(c, 'flames'),
    *run(c) {
      yield* runJump(c, 23, 25, 29); // a running jump over the lava
    },
  },
  {
    say: 'Putting out the flames in front of your door',
    done: (c) => gone(c, 'flames'),
    *run(c) {
      // walk into the flames: Water puts them out
      yield* until(c, () => gone(c, 'flames'), IN_RIGHT, 600, 'the flames to go out');
    },
  },
  {
    say: 'Letting you by',
    done: (c) => c.player('fire').inDoor === 1,
    *run(c) {
      // stand still while Fire hops over (two players walking into each other both hop, and get stuck)
      yield* go(c, 30);
      yield* until(c, () => c.player('fire').inDoor === 1, 0, FOREVER, 'Fire to get home');
    },
  },
  {
    say: 'Going home',
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      if (c.tx > 26) yield* runJump(c, 31, 28, 24); // back over the lava
      yield* go(c, 2);
    },
  },
];

// Shortcuts: ways to cheat that must NOT work. `check` runs each one and reports a problem if it
// finishes the level. Write one for every shortcut you blocked, and make it try as hard as it can.
/** @type {import('../../kit.mjs').Script} */
const fireStraightHome = function* (c) {
  yield* go(c, 37); // the flames are in the way
};
/** @type {import('../../kit.mjs').Script} */
const waterStraightHome = function* (c) {
  // let Fire hop past first, so they don't block each other: the shortcut must fail at the ice, not here
  yield* until(c, () => c.player('fire').x > c.me.x + 2 * TILE, 0, 600, 'Fire to go past');
  yield* go(c, 2); // the ice is in the way
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      companions: { fire, water },
      shortcuts: [{ name: 'each walks straight home without helping', scripts: { fire: fireStraightHome, water: waterStraightHome }, maxTicks: 1200 }],
    },
  ],
  roles: {
    'fire,water': {
      fire: 'Melts the ice in front of Water\'s door.',
      water: 'Jumps the lava and puts out the flames in front of Fire\'s door.',
    },
  },
};
