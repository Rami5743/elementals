// Passing Loop: each player's steps (docs/SOLUTIONS.md, "Computer partners"). Every step reads
// the game to know whether it is done, so the same steps play the recorded solution and the
// computer partners, and pick up again after a mistake.
import { FOREVER, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, goHome, gone, until, wait } from '../../kit.mjs';

const T = TILE;
const P = (c, el) => c.player(el);
const cx = (p) => (p.x + (p.element === 'air' ? 10 : 11)) / T;      // centre column
const feet = (p) => p.y + (p.element === 'air' ? 28 : 30);           // feet, px
const crate = (c) => c.ent('crate').s;
const crateX = (c) => crate(c).x / T;                                  // left edge, tiles
const crateDown = (c) => crate(c).y > 10 * T;                          // fell down the chute into the pool
const seated = (c) => c.ent('seat').s.on === 1;
const gateOpen = (c) => c.ent('gate').s.open >= 90;
const inHall = (p) => feet(p) >= 16 * T - 1 && cx(p) > 7.6;
const inPool = (p) => cx(p) < 6.9 && feet(p) > 15 * T;
const inLoft = (p) => feet(p) <= 4 * T + 1;

/** Hop in `dir` up onto a step whose top is at or above `top` px; steer only once clear of its lip. */
function* hopUp(c, dir, top, max = 400) {
  for (let i = 0; i < max; i++) {
    if (c.me.grounded === 1 && c.bottom <= top) return;
    const clear = c.bottom < top - 2;
    yield (clear ? (dir > 0 ? IN_RIGHT : IN_LEFT) : 0) | (i % 40 < 14 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not hop up to y<=${top} (at ${c.bottom}, x=${c.tx.toFixed(1)})`);
}

/** Hop over the tile of sludge under the gate, once the gate is open. */
function* overTheSill(c) {
  yield* go(c, 27);
  yield* until(c, () => gateOpen(c), 0, FOREVER, 'the gate to open');
  yield* go(c, 27.7, { noHop: true });
  for (let i = 0; i < 300; i++) {
    if (c.me.grounded === 1 && cx(c.me) > 30.3) return;
    yield IN_RIGHT | (i < 8 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not hop the sill (at ${c.tx.toFixed(1)})`);
}

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Waiting beside the breeze for Fire to climb on',
    done: (c) => crateDown(c) || gone(c, 'ice') || (feet(P(c, 'fire')) <= c.me.y + 2 && Math.abs(cx(P(c, 'fire')) - cx(c.me)) < 0.6),
    *run(c) {
      yield* go(c, 13);
      yield* until(c, () => feet(P(c, 'fire')) <= c.me.y + 2 && Math.abs(cx(P(c, 'fire')) - cx(c.me)) < 0.6, 0, FOREVER, 'Fire on my head');
    },
  },
  {
    say: 'Carrying Fire up the breeze to the loft',
    done: (c) => crateDown(c) || gone(c, 'ice') || inLoft(P(c, 'fire')),
    *run(c) {
      // into the breeze with Fire aboard, and up until Fire can step off into the loft
      yield* until(c, () => cx(c.me) < 11.2, IN_LEFT, 200, 'into the breeze');
      yield* until(c, () => inLoft(P(c, 'fire')), 0, 600, 'Fire in the loft');
    },
  },
  {
    say: 'Out of the breeze, and down the east drop',
    done: (c) => inHall(c.me) && cx(c.me) > 12,
    *run(c) {
      if (c.bottom < 10 * T) yield* until(c, () => c.bottom > 5 * T, IN_RIGHT, 400, 'into the east drop');
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= 16 * T - 1, 0, 400, 'to land');
    },
  },
  {
    say: 'Through the gate once it opens',
    done: (c) => cx(c.me) > 30.3,
    *run(c) { yield* overTheSill(c); },
  },
  goHome(34),
];

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Climbing onto Air beside the breeze',
    done: (c) => crateDown(c) || gone(c, 'ice') || inLoft(c.me) || feet(c.me) <= P(c, 'air').y + 2,
    *run(c) {
      yield* until(c, () => P(c, 'air').grounded === 1 && Math.abs(cx(P(c, 'air')) - 13.5) < 0.3, 0, FOREVER, 'Air beside the breeze');
      yield* go(c, 14);
      for (let i = 0; i < 120; i++) {
        const a = P(c, 'air');
        if (c.me.grounded === 1 && feet(c.me) <= a.y + 2) return;
        const above = feet(c.me) < a.y - 2;
        const d = cx(a) - cx(c.me);
        yield (i < 14 ? IN_JUMP : 0) | (above && Math.abs(d) > 0.05 ? (d < 0 ? IN_LEFT : IN_RIGHT) : 0);
      }
      throw new Error('fire could not climb onto Air');
    },
  },
  {
    say: 'Riding Air up the breeze',
    done: (c) => crateDown(c) || gone(c, 'ice') || inLoft(c.me),
    *run(c) {
      yield* until(c, () => c.bottom <= 3 * T + 4, 0, 900, 'the top of the breeze');
      yield* until(c, () => inLoft(c.me) && cx(c.me) < 9.8, IN_LEFT, 200, 'into the loft');
    },
  },
  {
    say: 'Melting the ice in front of the crate',
    done: (c) => crateDown(c) || gone(c, 'ice'),
    *run(c) {
      yield* until(c, () => gone(c, 'ice'), IN_LEFT, 600, 'the ice to melt');
    },
  },
  {
    say: 'Pushing the crate down the chute',
    done: (c) => crateDown(c),
    *run(c) {
      // push it west along the slot; stop short of the chute ourselves
      yield* until(c, () => crate(c).y > 4 * T || cx(c.me) < 5.25, IN_LEFT, 600, 'the crate over the chute');
      yield* until(c, () => crateDown(c), 0, 200, 'the crate to land');
    },
  },
  {
    say: 'Back down through the breeze',
    done: (c) => inHall(c.me),
    *run(c) {
      // walk east over the top of the shaft: the breeze cannot hold Fire up
      yield* until(c, () => c.bottom > 5 * T, IN_RIGHT, 400, 'into the shaft');
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= 16 * T - 1, 0, 400, 'to land');
      yield* go(c, 14);
    },
  },
  {
    say: 'Through the gate once it opens',
    done: (c) => cx(c.me) > 30.3,
    *run(c) { yield* overTheSill(c); },
  },
  goHome(36),
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Waiting for the crate to come down the chute',
    done: (c) => crateDown(c),
    *run(c) {
      yield* go(c, 17);
      yield* until(c, () => crateDown(c), 0, FOREVER, 'the crate');
    },
  },
  {
    say: 'Into my pool, behind the crate',
    done: (c) => (inPool(c.me) && cx(c.me) > crateX(c) + 0.9) || (seated(c) && crateX(c) < 1.6),
    *run(c) {
      if (!inPool(c.me)) {
        // through the crawl: a tile high, so nothing rides through on anybody's head
        yield* until(c, () => inPool(c.me) && cx(c.me) < 6.2 && c.me.grounded === 1, IN_LEFT, 600, 'into the pool');
      }
    },
  },
  {
    say: 'Floating the crate onto my seat',
    done: (c) => seated(c) && crateX(c) < 1.6,
    *run(c) {
      yield* until(c, () => crateX(c) < 1.4 || cx(c.me) < 2.2, IN_LEFT, 900, 'the crate onto the seat');
      yield* until(c, () => seated(c), 0, 120, 'the seat');
    },
  },
  {
    say: 'Out of the pool and through the gate',
    done: (c) => cx(c.me) > 30.3,
    *run(c) {
      if (cx(c.me) < 7.5) {
        yield* until(c, () => cx(c.me) > 8.2 && c.me.grounded === 1, IN_RIGHT, 300, 'into the hall');
      }
      yield* overTheSill(c);
    },
  },
  goHome(37),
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
      fire: 'Rides Air up the breeze and melts the ice that keeps the crate in the loft.',
      water: 'The seat in her pool opens the gate; she floats the crate onto it so she can leave.',
      air: 'The breeze lifts only her: she carries Fire up to the loft.',
    },
  },
};
