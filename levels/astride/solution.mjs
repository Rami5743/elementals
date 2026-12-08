// Astride: each pair of plates hangs over a two-tile pit of one element's liquid, so only the
// pit's owner can stand on both at once (astride the join). Written as each player's steps.
import { FOREVER, IN_LEFT, IN_DOWN, TILE, go, gone, goHome, jump, leap, runJump, until } from '../../kit.mjs';

const openFull = (c, id) => c.ent(id).s.open >= 90;
const lit = (c) => c.ent('torch').s.on === 1;
const inPit = (c) => c.me.grounded === 1 && c.bottom % TILE === 0 && [7, 18].includes(c.bottom / TILE);
const upstairs = (p) => p.y < 12 * TILE;
const pastA = (p) => p.x > 25 * TILE;
const wing = (p) => p.x < 9 * TILE;

/** Stand in your pit astride the join of its two plates until `release` holds. */
function straddle(say, seam, release) {
  return {
    say,
    done: (c) => release(c),
    *run(c) {
      if (Math.abs(c.cx - seam * TILE) > 6 || !inPit(c)) yield* go(c, seam - 0.5, { tol: 3 });
      yield* until(c, () => release(c), 0, FOREVER, say);
    },
  };
}

/** Ride the updraft from the east hall and step off onto the upper floor. */
function* rideUp(c) {
  yield* go(c, 37.5);
  yield* until(c, () => c.bottom < 4 * TILE, 0, 600, 'rising');
  yield* until(c, () => upstairs(c.me) && c.me.grounded === 1, IN_LEFT, 300, 'stepping off');
}

/** Down through the grating at x=35 into the east hall. */
function* dropDown(c) {
  yield* go(c, 35, { tol: 3 });
  yield* until(c, () => !upstairs(c.me), IN_DOWN, 120, 'dropping through the grating');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
}

const bothWest = (c) => wing(c.player('earth')) && wing(c.player('water'));

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  straddle('Holding both mud plates for Gate A', 12, (c) => wing(c.me) || (openFull(c, 'gate_b') && pastA(c.player('fire')) && pastA(c.player('air')))),
  {
    say: 'Through Gate B into the west wing',
    done: (c) => wing(c.me),
    *run(c) {
      if (inPit(c)) yield* leap(c, 10);
      yield* go(c, 7.5);
    },
  },
  {
    say: 'Taking my gem',
    done: (c) => gone(c, 'gem_earth'),
    *run(c) {
      yield* go(c, 8);
      yield* jump(c, 0);
    },
  },
  straddle('Holding both mud plates in the wing: Gate A again', 6, (c) => c.player('fire').inDoor === 1 && c.player('air').inDoor === 1),
  {
    say: 'Out of the pit and home',
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      if (inPit(c)) yield* leap(c, 7);
      yield* go(c, 7);
      yield* until(c, () => c.me.inDoor === 1, 0, FOREVER, 'home');
    },
  },
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  straddle('Holding both water plates for Gate A', 17, (c) => wing(c.me) || (openFull(c, 'gate_b') && wing(c.player('earth')))),
  {
    say: 'Through Gate B, behind Earth',
    done: (c) => wing(c.me),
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
  {
    say: 'Taking my gem',
    done: (c) => gone(c, 'gem_water'),
    *run(c) {
      yield* go(c, 4);
      yield* jump(c, 0);
    },
  },
  straddle('Holding both water plates in the wing: Gate A again', 3, (c) => c.player('fire').inDoor === 1 && c.player('air').inDoor === 1),
  {
    say: 'Out of the pit and home',
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      if (inPit(c)) yield* leap(c, 1);
      yield* go(c, 1);
      yield* until(c, () => c.me.inDoor === 1, 0, FOREVER, 'home');
    },
  },
];

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Standing on the rock plate until the torch burns',
    done: (c) => lit(c) || pastA(c.me),
    *run(c) {
      yield* go(c, 19);
      yield* until(c, () => lit(c), 0, FOREVER, 'the torch');
    },
  },
  {
    say: 'Through Gate A and up the updraft',
    done: (c) => upstairs(c.me),
    *run(c) {
      if (!pastA(c.me)) {
        yield* until(c, () => openFull(c, 'gate_a'), 0, FOREVER, 'gate A');
        yield* go(c, 23);
        yield* leap(c, 25.5);
      }
      yield* rideUp(c);
    },
  },
  {
    say: 'Over the lava pit',
    done: (c) => c.tx < 30.5 || gone(c, 'gem_air'),
    *run(c) {
      yield* runJump(c, 35, 33.4, 29.5);
    },
  },
  {
    say: 'Taking my gem',
    done: (c) => gone(c, 'gem_air'),
    *run(c) {
      if (c.tx > 26) {
        yield* go(c, 27.5, { tol: 3 });
        yield* leap(c, 25);
      }
      yield* go(c, 23);
      yield* jump(c, 0);
    },
  },
  straddle('Holding both mist plates for Gate B', 28, (c) => !upstairs(c.me) || bothWest(c)),
  {
    say: 'Down the grating and back through Gate A',
    done: (c) => !pastA(c.me),
    *run(c) {
      if (upstairs(c.me)) {
        if (c.tx < 30) {
          if (inPit(c)) yield* leap(c, 29.5);
          yield* until(c, () => c.player('fire').x > 34 * TILE || !upstairs(c.player('fire')), 0, FOREVER, 'Fire out of the way');
          yield* runJump(c, 29.5, 30.4, 34);
        }
        yield* dropDown(c);
      }
      yield* until(c, () => openFull(c, 'gate_a') && c.player('fire').x < 22 * TILE, 0, FOREVER, 'gate A and Fire through it');
      yield* runJump(c, 27.5, 25.4, 22.5);
    },
  },
  {
    say: 'Over the water pit',
    done: (c) => c.tx < 15.95,
    *run(c) {
      yield* until(c, () => c.player('fire').x < 15 * TILE, 0, FOREVER, 'Fire over the pit');
      yield* runJump(c, 21.5, 18.2, 14.5);
    },
  },
  goHome(14),
];

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Through Gate A while three hold it',
    done: (c) => pastA(c.me),
    *run(c) {
      yield* until(c, () => openFull(c, 'gate_a'), 0, FOREVER, 'gate A');
      yield* go(c, 23);
      yield* leap(c, 25.5);
    },
  },
  {
    say: 'Up the updraft',
    done: (c) => upstairs(c.me) || lit(c),
    *run(c) {
      yield* rideUp(c);
    },
  },
  {
    say: 'Lighting the torch',
    done: (c) => lit(c),
    *run(c) {
      if (c.tx > 30.5) {
        yield* go(c, 31.5);
        yield* leap(c, 30);
      }
      if (c.tx > 26) yield* runJump(c, 30.4, 29.4, 25);
      yield* until(c, () => lit(c), IN_LEFT, 300, 'the torch');
    },
  },
  {
    say: 'Taking my gem',
    done: (c) => gone(c, 'gem_fire'),
    *run(c) {
      yield* go(c, 20.4, { tol: 4 });
      yield* jump(c, 0);
    },
  },
  {
    say: 'Back over the mist pit',
    done: (c) => c.tx > 29 || bothWest(c),
    *run(c) {
      yield* runJump(c, 23, 26.6, 30);
    },
  },
  straddle('Holding both lava plates for Gate B', 32, (c) => !upstairs(c.me) || bothWest(c)),
  {
    say: 'Down the grating and back through Gate A',
    done: (c) => !pastA(c.me),
    *run(c) {
      if (upstairs(c.me)) {
        if (inPit(c)) yield* leap(c, 33.5);
        yield* dropDown(c);
      }
      yield* until(c, () => openFull(c, 'gate_a'), 0, FOREVER, 'gate A');
      yield* runJump(c, 27.5, 25.4, 21.5);
    },
  },
  {
    say: 'Over the water pit',
    done: (c) => c.tx < 15.95,
    *run(c) {
      yield* runJump(c, 21.5, 18.2, 14);
    },
  },
  goHome(13),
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
      fire: 'Runs through Gate A while the others hold it, lights the torch upstairs (a key that never lets go), then holds both lava plates for Gate B.',
      water: 'Holds both water plates for Gate A, then, from the wing, both water plates that open Gate A again.',
      earth: 'Holds both mud plates for Gate A, then, from the wing, both mud plates that open Gate A again.',
      air: 'Holds the rock plate until the torch takes over its key, then holds both mist plates for Gate B.',
    },
  },
};
