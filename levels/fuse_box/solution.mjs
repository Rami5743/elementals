// Fuse Box: the solution, written as each player's steps (see docs/SOLUTIONS.md). The same steps
// record the replay `node kit.mjs check fuse_box` tests, play as computer partners, and are reused
// by recovery.mjs after each scripted mistake.
import { FOREVER, IN_RIGHT, TILE, go, gone, goHome, until } from '../../kit.mjs';

const W = { fire: 22, water: 22, air: 20, earth: 26 };
/** centre of a player, in the tile numbers go() takes (go(c, 12) stops at 12.0) */
export const at = (c, el) => (c.player(el).x + W[el] / 2) / TILE - 0.5;
const on = (c, id) => c.ent(id).s.on === 1;
const open = (c, id) => c.ent(id).s.open >= 60; // the mouths are 64 px wide
const LAST = 6; // ice0 .. ice6, west to east
const lakeFrozen = (c) => { for (let k = 0; k <= LAST; k++) if (!on(c, `ice${k}`)) return false; return true; };
const east = (x) => x > 33.6;
const west = (x) => x < 10.6;
const grounded = (c, el) => c.player(el).grounded === 1;
/** Fire past the turbine and Air on it: the two are in place for the run home */
/** the run home has begun: Water has let go while the turbine runs (or she is already inside) */
const homeRun = (c) => gone(c, 'plug') && !on(c, 'seat') && (on(c, 'fan') || at(c, 'water') < 33.4);
const inPlace = (c) => gone(c, 'plug') && at(c, 'fire') > 30.6 && at(c, 'fire') < 31.6 && Math.abs(at(c, 'air') - 30) < 0.4;

// ---------------------------------------------------------------- Fire: the one who meets the ice
/** @type {import('../../kit.mjs').Companion} */
export const fire = [
  {
    say: 'Waiting at the lake, in front of Air',
    done: (c) => !west(at(c, 'fire')),
    *run(c) {
      yield* go(c, 10);
      // the lake is frozen and the near door has opened: Water has let go of her pad
      yield* until(c, () => open(c, 'near_mouth') && on(c, 'ice0'), 0, FOREVER, 'Water to freeze the lake and let go');
      yield* go(c, 11.5, { noHop: true });
    },
  },
  {
    say: 'Running the lake ahead of the thaw',
    done: (c) => at(c, 'fire') > 27.5 || gone(c, 'plug'),
    *run(c) {
      yield* go(c, 28, { noHop: true });
    },
  },
  {
    say: 'Melting the ice in front of the turbine',
    done: (c) => gone(c, 'plug'),
    *run(c) {
      yield* until(c, () => gone(c, 'plug'), IN_RIGHT, 600, 'the plug to melt');
    },
  },
  {
    say: 'Past the turbine, to let Air onto it',
    done: (c) => homeRun(c) && at(c, 'air') < 29.4,
    *run(c) {
      yield* go(c, 31, { noHop: true });
      // Air leaves the turbine the moment Water lets go: then run home behind her
      yield* until(c, () => at(c, 'air') < 29.4, 0, FOREVER, 'Air to start the run home');
    },
  },
  {
    say: 'Running home into the thaw',
    done: (c) => west(at(c, 'fire')),
    *run(c) {
      yield* go(c, 8, { noHop: true });
    },
  },
  goHome(4),
];

// ---------------------------------------------------------------- Air: the second key
/** @type {import('../../kit.mjs').Companion} */
export const air = [
  {
    say: 'Waiting at the lake, behind Fire',
    done: (c) => !west(at(c, 'air')),
    *run(c) {
      yield* go(c, 8.6);
      yield* until(c, () => open(c, 'near_mouth') && on(c, 'ice0') && at(c, 'fire') > 10.8, 0, FOREVER, 'Fire to go in');
      yield* go(c, 11.5, { noHop: true });
    },
  },
  {
    say: 'Running the lake behind Fire',
    done: (c) => at(c, 'air') > 26.5,
    *run(c) {
      yield* go(c, 27, { noHop: true });
    },
  },
  {
    say: 'On the turbine until Water lets go',
    done: (c) => homeRun(c) && at(c, 'air') < 29.6,
    *run(c) {
      yield* until(c, () => gone(c, 'plug') && at(c, 'fire') > 30.6, 0, FOREVER, 'Fire to melt the plug and pass the turbine');
      yield* go(c, 30, { noHop: true });
      // Water freezes the lake again from her pad, and the moment she lets go I run: the turbine
      // keeps the far door open for her behind me
      yield* until(c, () => on(c, 'seat') && lakeFrozen(c), 0, FOREVER, 'Water to freeze the lake again');
      yield* until(c, () => !on(c, 'seat'), 0, FOREVER, 'Water to let go');
      yield* go(c, 29, { noHop: true });
    },
  },
  {
    say: 'Running home into the thaw',
    done: (c) => west(at(c, 'air')),
    *run(c) {
      yield* go(c, 8, { noHop: true });
    },
  },
  goHome(2),
];

// ---------------------------------------------------------------- Water: the freezer
/** @type {import('../../kit.mjs').Companion} */
export const water = [
  {
    say: 'Freezing the lake, and letting go to open the near door',
    done: (c) => at(c, 'fire') > 12.8 && at(c, 'air') > 12.8,
    *run(c) {
      yield* go(c, 38);
      yield* until(c, () => lakeFrozen(c) && at(c, 'fire') > 9.6 && at(c, 'air') > 8.3, 0, FOREVER, 'the ice, and Fire and Air at the door');
      yield* go(c, 36.6);
      yield* until(c, () => at(c, 'fire') > 12.8 && at(c, 'air') > 12.8, 0, FOREVER, 'Fire and Air into the lake');
    },
  },
  {
    say: 'Freezing it again for the run home',
    done: (c) => at(c, 'water') < 33.4,
    *run(c) {
      yield* until(c, () => at(c, 'fire') > 26.6 && at(c, 'air') > 25.6, 0, FOREVER, 'Fire and Air in the refuge');
      yield* go(c, 38);
      yield* until(c, () => inPlace(c) && grounded(c, 'fire') && grounded(c, 'air') && lakeFrozen(c), 0, FOREVER, 'Fire past the turbine and Air on it');
      // let go: the near door opens, the thaw starts at the far end, and Air runs; her turbine
      // holds the far door open behind her for a few seconds
      yield* go(c, 33, { noHop: true });
    },
  },
  goHome(6),
];

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'air'],
      companions: { fire, water, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,air': {
      fire: 'Runs the lake in front and melts the ice before the turbine.',
      water: 'Freezes the lake from the far bank, lets go to let them in, and again to come home.',
      air: 'Spins the turbine inside the lake, the only other key to the far door, and runs home last.',
    },
  },
};
