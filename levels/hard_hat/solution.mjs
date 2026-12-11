// Hard Hat: the solution as each player's steps (see docs/SOLUTIONS.md). The same steps record
// the replay `check` tests and play as computer partners; recovery.mjs hands over to them after
// each mistake it plays.
import { FOREVER, IN_LEFT, IN_RIGHT, IN_JUMP, TILE, drop, go, jump, until } from '../../kit.mjs';

const T = TILE;
const P = (c, el) => c.player(el);
export const lit = (c) => c.ent('torch').s.on === 1;
export const liftY = (c) => c.ent('lift').s.y;
export const liftUp = (c) => liftY(c) <= 9 * T + 1;
/** The lift has come down and is resting on a caller (its top at 532 px). */
export const liftDown = (c) => liftY(c) >= 16 * T + 18;
export const scaleOn = (c) => c.ent('scale').s.on === 1;
export const stone = (c) => c.ent('stone').s;
/** Feet on the ground somewhere in the column of tile x. */
export const cx = (p) => p.x + (p.element === 'earth' ? 13 : 11);
const at = (p, x0, x1) => cx(p) >= x0 * T && cx(p) < (x1 + 1) * T;
export const inTopHall = (p) => p.y + 30 <= 9 * T + 1;
export const inWestNiche = (p) => p.y + 30 <= 15 * T + 1 && p.y > 11 * T && at(p, 18, 19);
export const inEastNiche = (p) => p.y + 30 <= 15 * T + 1 && p.y > 11 * T && at(p, 21, 25);
export const onLift = (p, c) => Math.abs(p.y + 30 - liftY(c)) < 3 && Math.abs(cx(p) - 20.5 * T) < 5;
export const inPocket = (p) => p.y > 19 * T;
/** The stone is on somebody's head (lifted off the grating). */
export const stoneWorn = (c) => stone(c).y < 18 * T - 8;

/** A hop sideways: `hold` ticks of jump while walking. */
export function* hop(c, dir, hold = 12, n = 40) {
  for (let t = 0; t < n; t++) yield (dir > 0 ? IN_RIGHT : IN_LEFT) | (t < hold ? IN_JUMP : 0);
}
/** Down the stairwell's ledges to the cellar floor. */
export function* downStairs(c) {
  yield* go(c, 9.5, { noHop: true });
  while (c.bottom < 19 * T) {
    yield* drop(c);
    yield* until(c, () => c.me.grounded === 1, 0, 200, 'the next ledge');
  }
}
/** Up the stairwell, one ledge per jump, to the top hall. */
export function* upStairs(c) {
  yield* go(c, 9.5, { noHop: true });
  while (c.bottom > 9 * T) {
    const b = c.bottom;
    yield* jump(c, 0, { hold: 14 });
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'a ledge');
    if (c.bottom >= b) throw new Error(`${c.me.element} stuck in the stairwell at ${c.bottom}`);
  }
}

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Riding the lift down to the torch',
    done: (c) => lit(c),
    *run(c) {
      if (inTopHall(c.me)) {
        yield* go(c, 20, { noHop: true }); // onto the lift
        yield* until(c, () => liftDown(c) && c.me.grounded === 1, 0, FOREVER, 'Earth to call the lift');
      }
      yield* jump(c, -1, { steerUntil: 18.5 }); // up off the lift into the west niche
      yield* go(c, 18.3, { noHop: true }); // the torch
    },
  },
  {
    say: 'Dropping to the pocket under the stone',
    done: (c) => inPocket(c.me) || stoneWorn(c) || scaleOn(c),
    *run(c) {
      if (inWestNiche(c.me)) {
        // wait for the lift to go back up past the niche, then step out into the empty shaft
        yield* until(c, () => liftUp(c), 0, FOREVER, 'the lift to go back up');
        yield* until(c, () => c.me.grounded === 1 && c.bottom > 18 * T, IN_RIGHT, 300, 'the fall down the shaft');
      }
      yield* go(c, 19, { noHop: true }); // off the stone onto the grating beside it
      yield* drop(c);
      yield* until(c, () => c.me.grounded === 1, 0, 120, 'the pocket floor');
    },
  },
  {
    say: 'Wearing the stone, so the lift comes down for Earth',
    done: (c) => scaleOn(c),
    *run(c) {
      yield* go(c, 20, { noHop: true }); // under the stone
      yield* until(c, () => onLift(P(c, 'earth'), c) && liftUp(c), 0, FOREVER, 'Earth to board the lift');
      yield* jump(c, 0, { hold: 12 }); // up through the grating: the stone lands on his head
      yield* until(c, () => scaleOn(c), 0, FOREVER, 'Earth to reach the scale');
    },
  },
  {
    say: 'Going home through the gate',
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      if (!inTopHall(c.me)) {
        if (c.tx > 12) yield* go(c, 12, { noHop: true }); // west into the crawl: its roof takes the stone off
        yield* upStairs(c);
      }
      yield* go(c, 34, { noHop: true });
    },
  },
];

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Standing on the stone to call the lift for Fire',
    done: (c) => lit(c),
    *run(c) {
      if (inTopHall(c.me)) yield* downStairs(c);
      yield* go(c, 19, { noHop: true });
      yield* hop(c, 1); // up onto the stone: weight on shoulders
      yield* until(c, () => lit(c), 0, FOREVER, 'Fire to light the torch');
    },
  },
  {
    say: 'Back up to board the lift',
    done: (c) => (onLift(c.me, c) && inTopHall(c.me)) || inEastNiche(c.me) || (onLift(c.me, c) && liftDown(c)),
    *run(c) {
      if (!inTopHall(c.me)) {
        if (c.tx > 17) yield* go(c, 17, { noHop: true }); // off the stone, into the crawl: the lift goes back up
        yield* upStairs(c);
      }
      yield* go(c, 20, { noHop: true });
    },
  },
  {
    say: 'Riding down to the scale',
    done: (c) => scaleOn(c) && inEastNiche(c.me),
    *run(c) {
      yield* until(c, () => liftDown(c) && c.me.grounded === 1, 0, FOREVER, 'Fire to call the lift');
      yield* jump(c, 1, { steerUntil: 22.5 });
      yield* go(c, 23, { noHop: true });
    },
  },
  {
    say: 'Holding the gate for Fire, then home',
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      yield* until(c, () => P(c, 'fire').inDoor === 1, 0, FOREVER, 'Fire to get home');
      yield* go(c, 25, { noHop: true });
    },
  },
];

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'earth'],
      companions: { fire, earth },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,earth': {
      fire: 'Rides down to light the torch, then wears the stone so the lift comes down for Earth.',
      earth: 'Stands on the stone to call the lift for Fire, then rides it down to the scale.',
    },
  },
};
