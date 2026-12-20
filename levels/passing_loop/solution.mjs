// Passing Loop: each player's steps (docs/SOLUTIONS.md, "Computer partners"). Every step reads
// the game to know whether it is done, so the same steps play the recorded solution and the
// computer partners, and pick up again after a mistake.
import { FOREVER, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, goHome, until } from '../../kit.mjs';

const T = TILE;
// Where a player is: the west room, the middle hall (the passing loop) or the east room.
const WEST = 12;   // x < WEST: in the west room (the west tunnel runs 12..17)
const EAST = 29;   // x > EAST: in the east room (the east tunnel runs 24..29)
const tx = (p) => (p.x + 11) / T;
const inWest = (p) => tx(p) < WEST;
const inEast = (p) => tx(p) > EAST + 1;
// Safe to set out over a pool: it is ice, and Water is not about to thaw it (the pad says
// which pool is staying ice; the other one only has its second and a half of grace left).
const padOn = (c) => c.ent('pad').s.on === 1;
const westIce = (c) => c.ent('pw').s.on === 1 && !padOn(c);
const eastIce = (c) => c.ent('pe').s.on === 1 && padOn(c);
const airHomeOpen = (c) => c.ent('gw').s.open > 100;
const fireHomeOpen = (c) => c.ent('ge').s.open > 100;
const P = (c, el) => c.player(el);

/** Hop in `dir` onto a ledge whose top is at or above `top` px. */
function* hopUp(c, dir, top, max = 400) {
  // straight up first, and only steer over once clear of the ledge's lip
  for (let i = 0; i < max; i++) {
    if (c.me.grounded === 1 && c.bottom <= top) return;
    const clear = c.bottom < top - 4;
    yield (clear ? (dir > 0 ? IN_RIGHT : IN_LEFT) : 0) | (i % 40 < 16 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not hop up to y<=${top} (at ${c.bottom}, x=${c.tx.toFixed(1)})`);
}

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Crossing the west pool while it is ice',
    done: (c) => inWest(c.me) || airHomeOpen(c),
    *run(c) {
      yield* until(c, () => westIce(c), 0, FOREVER, 'the west pool to freeze');
      yield* go(c, 11);
    },
  },
  {
    say: 'Sitting in the lava seat: it opens Air\'s door',
    done: (c) => airHomeOpen(c),
    *run(c) {
      if (c.bottom > 16 * T) {
        // up onto the ledge, from the floor just east of it
        yield* go(c, 10.6);
        yield* hopUp(c, -1, 16 * T);
      }
      yield* go(c, 7, { noHop: true });
      yield* until(c, () => airHomeOpen(c), 0, 600, 'Air\'s door to open');
    },
  },
  {
    say: 'Waiting in the west room for the west pool',
    done: (c) => !inWest(c.me) || (fireHomeOpen(c) && westIce(c)),
    *run(c) {
      yield* go(c, 11);
      yield* until(c, () => fireHomeOpen(c) && westIce(c), 0, FOREVER, 'my door to open and the west pool to freeze');
    },
  },
  {
    say: 'Back over the west pool into the passing loop',
    done: (c) => tx(c.me) > 18.5,
    *run(c) {
      yield* until(c, () => westIce(c), 0, FOREVER, 'the west pool to freeze');
      yield* go(c, 19);
    },
  },
  {
    say: 'Waiting in the loop for the east pool',
    done: (c) => inEast(c.me) || eastIce(c),
    *run(c) {
      yield* go(c, 19);
      yield* until(c, () => eastIce(c), 0, FOREVER, 'the east pool to freeze');
    },
  },
  {
    say: 'Over the east pool',
    done: (c) => inEast(c.me),
    *run(c) {
      yield* until(c, () => eastIce(c), 0, FOREVER, 'the east pool to freeze');
      yield* go(c, 32);
    },
  },
  goHome(38),
];

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Waiting for the east pool',
    done: (c) => inEast(c.me) || fireHomeOpen(c) || eastIce(c),
    *run(c) {
      yield* go(c, 22);
      yield* until(c, () => eastIce(c), 0, FOREVER, 'the east pool to freeze');
    },
  },
  {
    say: 'Over the east pool',
    done: (c) => inEast(c.me) || fireHomeOpen(c),
    *run(c) {
      yield* until(c, () => eastIce(c), 0, FOREVER, 'the east pool to freeze');
      yield* go(c, 30);
    },
  },
  {
    say: 'Riding the breeze up to the kite plate: it opens Fire\'s door',
    done: (c) => fireHomeOpen(c),
    *run(c) {
      yield* go(c, 31);
      yield* until(c, () => fireHomeOpen(c), 0, 600, 'the kite plate');
    },
  },
  {
    say: 'Down from the loft',
    done: (c) => c.me.grounded === 1 && c.bottom >= 18 * T - 1,
    *run(c) {
      if (c.bottom < 10 * T) {
        // out of the breeze into the loft, and off its end down the drop
        yield* until(c, () => c.bottom > 5 * T, IN_RIGHT, 300, 'into the drop');
      }
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= 18 * T - 1, 0, 400, 'to land');
    },
  },
  {
    say: 'Back over the east pool into the passing loop',
    done: (c) => tx(c.me) < 23.5,
    *run(c) {
      yield* until(c, () => eastIce(c), 0, FOREVER, 'the east pool to freeze');
      yield* go(c, 22);
    },
  },
  {
    say: 'Letting Fire out of the west tunnel first',
    done: (c) => inWest(c.me) || (tx(P(c, 'fire')) > 18.5 && westIce(c)),
    *run(c) {
      yield* go(c, 22);
      yield* until(c, () => tx(P(c, 'fire')) > 18.5 && westIce(c), 0, FOREVER, 'Fire out and the west pool frozen');
    },
  },
  {
    say: 'Over the west pool',
    done: (c) => inWest(c.me),
    *run(c) {
      yield* until(c, () => westIce(c), 0, FOREVER, 'the west pool to freeze');
      yield* go(c, 11);
    },
  },
  goHome(1),
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Off the pad, so the west pool stays ice for Fire',
    done: (c) => inWest(P(c, 'fire')) || airHomeOpen(c),
    *run(c) {
      yield* go(c, 21);
      yield* until(c, () => inWest(P(c, 'fire')), 0, FOREVER, 'Fire to cross west');
    },
  },
  {
    say: 'On the pad: the east pool freezes for Air',
    done: (c) => fireHomeOpen(c) && tx(P(c, 'air')) < 23.5,
    *run(c) {
      yield* go(c, 20);
      yield* until(c, () => fireHomeOpen(c) && tx(P(c, 'air')) < 23.5, 0, FOREVER, 'Air to open Fire\'s door and come back');
    },
  },
  {
    say: 'Off the pad again: the west pool freezes',
    done: (c) => !inWest(P(c, 'fire')) && inWest(P(c, 'air')),
    *run(c) {
      yield* go(c, 21);
      yield* until(c, () => !inWest(P(c, 'fire')) && inWest(P(c, 'air')), 0, FOREVER, 'Fire and Air to pass');
    },
  },
  {
    say: 'Back on the pad: the east pool freezes for Fire',
    done: (c) => inEast(P(c, 'fire')),
    *run(c) {
      yield* go(c, 20);
      yield* until(c, () => inEast(P(c, 'fire')), 0, FOREVER, 'Fire to cross east');
    },
  },
  goHome(23),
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
      fire: 'Sits in the lava seat in the west room, the key to Air\'s door.',
      water: 'Works the freezepad: whichever pool it freezes, the other thaws.',
      air: 'Rides the breeze in the east room to the kite plate, the key to Fire\'s door.',
    },
  },
};
