// Astride: each pair of plates hangs over a two-tile pit of one element's liquid, so only the
// pit's owner can stand on both at once (astride the join). Written as each player's steps.
import { FOREVER, IN_LEFT, IN_RIGHT, TILE, go, goHome, leap, runJump, until, steerTo } from '../../kit.mjs';

const openFull = (c, id) => c.ent(id).s.open >= 90;
const lit = (c) => c.ent('torch').s.on === 1;
const inPit = (c) => c.bottom >= 18 * TILE - 1; // standing at a pit's liquid surface
const upstairs = (p) => p.y + 30 <= 9 * TILE + 1 && p.x < 36 * TILE;
const east = (p) => p.x > 25 * TILE;
const west = (p) => p.x < 9 * TILE;

/** Wait in a pit astride its seam until `until_` holds. */
function straddle(say, seam, until_) {
  return [
    {
      say,
      done: (c) => until_(c),
      *run(c) {
        if (Math.abs(c.cx - seam * TILE) > 6 || !inPit(c)) yield* go(c, seam - 0.5, { tol: 3 });
        yield* until(c, () => until_(c), 0, FOREVER, say);
      },
    },
  ];
}

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  // Board A: astride the mud pit (12|13) until Fire and Air are both east and Gate B is open.
  ...straddle('Holding both mud plates for Gate A', 12, (c) => west(c.me) || openFull(c, 'gate_b') && east(c.player('fire')) && east(c.player('air'))),
  {
    say: 'Through Gate B into the west wing',
    done: (c) => west(c.me),
    *run(c) {
      if (inPit(c)) yield* leap(c, 10);
      yield* go(c, 7.5);
    },
  },
  ...straddle('Holding both mud plates for Gate C', 6, (c) => c.player('fire').inDoor === 1 && c.player('air').inDoor === 1),
  {
    say: 'Going home',
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      yield* leap(c, 7);
      yield* until(c, () => c.me.inDoor === 1, 0, FOREVER, 'home');
    },
  },
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  ...straddle('Holding both water plates for Gate A', 17, (c) => west(c.me) || (openFull(c, 'gate_b') && west(c.player('earth')))),
  {
    say: 'Through Gate B, behind Earth',
    done: (c) => west(c.me),
    *run(c) {
      if (inPit(c)) yield* leap(c, 15);
      if (c.tx > 12) yield* runJump(c, 15.6, 13.3, 10);
      yield* go(c, 8.5);
    },
  },
  {
    say: 'Over the mud pit to my own',
    done: (c) => c.tx < 4.95,
    *run(c) {
      yield* runJump(c, 8.5, 7.3, 3);
    },
  },
  ...straddle('Holding both water plates for Gate C', 3, (c) => c.player('fire').inDoor === 1 && c.player('air').inDoor === 1),
  {
    say: 'Going home',
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      yield* leap(c, 1);
      yield* until(c, () => c.me.inDoor === 1, 0, FOREVER, 'home');
    },
  },
];

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Standing on the rock plate until the torch burns',
    done: (c) => lit(c) || east(c.me),
    *run(c) {
      yield* go(c, 19);
      yield* until(c, () => lit(c), 0, FOREVER, 'the torch');
    },
  },
  {
    say: 'Through Gate A',
    done: (c) => east(c.me),
    *run(c) {
      yield* until(c, () => openFull(c, 'gate_a'), 0, FOREVER, 'gate A');
      yield* go(c, 23);
      yield* leap(c, 25.5);
    },
  },
  ...straddle('Holding both mist plates for Gate B', 28, (c) => upstairs(c.me) || (west(c.player('earth')) && west(c.player('water')))),
  {
    say: 'Up the updraft',
    done: (c) => upstairs(c.me),
    *run(c) {
      yield* until(c, () => c.player('fire').x > 36 * TILE || upstairs(c.player('fire')), 0, FOREVER, 'Fire ahead');
      if (inPit(c)) yield* leap(c, 29.5);
      yield* runJump(c, 29.5, 31, 35);
      yield* go(c, 37.5);
      yield* until(c, () => c.bottom < 7 * TILE, 0, 600, 'rising');
      yield* until(c, () => upstairs(c.me) && c.me.grounded === 1, IN_LEFT, 300, 'stepping off');
    },
  },
  {
    say: 'Through Gate C',
    done: (c) => c.tx < 19.5,
    *run(c) {
      yield* go(c, 22);
      yield* until(c, () => openFull(c, 'gate_c'), 0, FOREVER, 'gate C');
      yield* go(c, 21.2);
      yield* leap(c, 18.5);
    },
  },
  goHome(15),
];

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Through Gate A while three hold it',
    done: (c) => east(c.me),
    *run(c) {
      yield* until(c, () => openFull(c, 'gate_a'), 0, FOREVER, 'gate A');
      yield* go(c, 23);
      yield* leap(c, 25.5);
    },
  },
  {
    say: 'Lighting the torch',
    done: (c) => lit(c),
    *run(c) {
      if (c.tx < 29) yield* runJump(c, 25.3, 26.4, 30);
      if (c.tx < 34) {
        yield* go(c, 33);
        yield* leap(c, 34.5);
      }
      yield* until(c, () => lit(c), IN_RIGHT, 300, 'the torch');
    },
  },
  ...straddle('Holding both lava plates for Gate B', 33, (c) => upstairs(c.me) || (west(c.player('earth')) && west(c.player('water')))),
  {
    say: 'Up the updraft',
    done: (c) => upstairs(c.me),
    *run(c) {
      if (inPit(c)) yield* leap(c, 34.5);
      yield* go(c, 37.5);
      yield* until(c, () => c.bottom < 7 * TILE, 0, 600, 'rising');
      yield* until(c, () => upstairs(c.me) && c.me.grounded === 1, IN_LEFT, 300, 'stepping off');
    },
  },
  {
    say: 'Through Gate C',
    done: (c) => c.tx < 19.5,
    *run(c) {
      yield* go(c, 21.5);
      yield* until(c, () => openFull(c, 'gate_c'), 0, FOREVER, 'gate C');
      yield* go(c, 21.2);
      yield* leap(c, 18.5);
    },
  },
  goHome(12),
];

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      companions: { fire, water, earth, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Runs through Gate A while the others hold it, lights the torch beyond it (a key that never lets go), then holds both lava plates for Gate B.',
      water: 'Holds both water plates for Gate A and later for Gate C.',
      earth: 'Holds both mud plates for Gate A and later for Gate C.',
      air: 'Holds the rock plate until the torch takes over its key, then holds both mist plates for Gate B.',
    },
  },
};
