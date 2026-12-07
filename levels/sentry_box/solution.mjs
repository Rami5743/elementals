// Sentry Box: Earth's own weight sends each light partner up the rope, one at a time; only the
// stone outweighs Earth, and it can only be let go from the top, by Fire, while Earth stands in
// the cage. Written as each player's steps (see docs/SOLUTIONS.md).
import { FOREVER, IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, goHome, jump, until, wait } from '../../kit.mjs';

const ROW = (r) => r * TILE;
const cageY = (c) => c.ent('rope').s.y;                       // the cage (second platform), px
const cageDown = (c) => cageY(c) >= ROW(12) - 1;
const cageUp = (c) => cageY(c) <= ROW(4) + 1;
const P = (c, el) => c.player(el);
const cx = (c, el) => (P(c, el).x + (el === 'earth' ? 13 : 11)) / TILE;
const feet = (c, el) => P(c, el).y + 30;
const onTop = (c, el) => feet(c, el) <= ROW(4) + 1 && cx(c, el) > 21.5;
const inCage = (c, el) => cx(c, el) > 22.1 && cx(c, el) < 23.9 && Math.abs(feet(c, el) - cageY(c)) < 3;
const inHall = (c, el) => feet(c, el) <= ROW(12) + 1 && feet(c, el) >= ROW(12) - 40 && cx(c, el) > 6.5;
const inPit = (c, el) => feet(c, el) > ROW(16);
const frozen = (c) => c.ent('pool').s.on === 1;
const gem = (c, id) => c.ent(id).s.gone === 1;
const ballastOff = (c) => c.ent('ballast').s.x <= 5.3 * TILE;
const earthInHall = (c) => feet(c, 'earth') <= ROW(12) + 1;

/** Walk into the middle of the cage and wait there. */
function* board(c) {
  yield* go(c, 22.9, { tol: 4 });
}

/** Earth: from the hall floor east of the stop block, hop it and stand on the pan at x 7-8. */
function* ontoPan(c) {
  if (c.tx > 9.6) {
    yield* go(c, 10.4);
    yield* jump(c, -1, { hold: 14, steerUntil: 8.1 });
  }
  yield* go(c, 7.9, { tol: 4, noHop: true });
}

/** Earth: from the sunken pan, across the (frozen) pool and up the ledges to the hall. */
function* outOfPit(c, takeGem) {
  // stepping off the pan sends the cage down, so wait until the rider has stepped out at the top
  yield* until(c, () => !inCage(c, 'water') && !inCage(c, 'fire'), 0, FOREVER, 'the rider to step out');
  if (takeGem && !gem(c, 'gem_earth')) yield* go(c, 6.2, { tol: 4 });
  yield* until(c, () => frozen(c), 0, FOREVER, 'the pool to freeze');
  yield* go(c, 14, { tol: 3 });
  for (const row of [18, 16, 14, 12]) {
    yield* jump(c, 0, { hold: 14 });
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
    if (c.bottom > ROW(row) + 1) throw new Error(`earth did not reach the ledge at row ${row} (bottom ${c.bottom / TILE})`);
  }
}

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Taking the old weight off the rope',
    done: (c) => ballastOff(c),
    *run(c) {
      // over the stop block and down the open shaft, onto the stone on the sunken pan
      if (!inPit(c, 'earth')) {
        yield* go(c, 10.4);
        yield* jump(c, -1, { hold: 14, steerUntil: 8 });
        yield* until(c, () => c.me.grounded === 1 && inPit(c, 'earth'), IN_LEFT, 300, 'the fall into the pit');
      }
      // step off it to the east and push it west, off the pan
      yield* go(c, 9.6, { noHop: true });
      yield* until(c, () => ballastOff(c), IN_LEFT, 600, 'the stone off the pan');
    },
  },
  {
    say: 'Taking my gem from on top of the old weight',
    done: (c) => gem(c, 'gem_earth'),
    *run(c) {
      yield* jump(c, -1, { hold: 14, steerUntil: 5.6 });
      yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
    },
  },
  {
    say: 'Climbing out of the pit',
    done: (c) => earthInHall(c),
    *run(c) { yield* outOfPit(c, false); },
  },
  {
    say: 'Sending Water up: I am the counterweight',
    done: (c) => onTop(c, 'water') || inPit(c, 'earth'),
    *run(c) {
      yield* until(c, () => inCage(c, 'water') && cageDown(c), 0, FOREVER, 'Water in the cage');
      yield* ontoPan(c);
      yield* until(c, () => c.bottom >= ROW(20) - 1, 0, 600, 'the pan to sink');
    },
  },
  {
    say: 'Climbing out of the pit',
    done: (c) => feet(c, 'earth') <= ROW(12) + 1 && (onTop(c, 'water') || onTop(c, 'fire')),
    *run(c) { yield* outOfPit(c, true); },
  },
  {
    say: 'Sending Fire up',
    done: (c) => onTop(c, 'fire') || (inPit(c, 'earth') && inCage(c, 'fire')),
    *run(c) {
      yield* until(c, () => inCage(c, 'fire') && cageDown(c), 0, FOREVER, 'Fire in the cage');
      yield* ontoPan(c);
      yield* until(c, () => c.bottom >= ROW(20) - 1, 0, 600, 'the pan to sink');
    },
  },
  {
    say: 'Climbing out again',
    done: (c) => feet(c, 'earth') <= ROW(12) + 1,
    *run(c) { yield* outOfPit(c, false); },
  },
  {
    say: 'Standing in the cage for the stone',
    done: (c) => onTop(c, 'earth'),
    *run(c) {
      yield* until(c, () => cageDown(c), 0, FOREVER, 'the cage to come down');
      yield* board(c);
      yield* until(c, () => onTop(c, 'earth') || cageUp(c), 0, FOREVER, 'the stone');
    },
  },
  goHome(28),
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Freezing the pool for Earth from the hall',
    done: (c) => onTop(c, 'water') || (ballastOff(c) && earthInHall(c)),
    *run(c) {
      yield* go(c, 18, { tol: 4 });
      yield* until(c, () => ballastOff(c) && earthInHall(c), 0, FOREVER, 'Earth back from the pit');
    },
  },
  {
    say: 'Riding up on Earth',
    done: (c) => onTop(c, 'water'),
    *run(c) {
      yield* board(c);
      yield* until(c, () => cageUp(c), 0, FOREVER, 'the cage to rise');
    },
  },
  {
    say: 'Taking my gem',
    done: (c) => gem(c, 'gem_water'),
    *run(c) {
      yield* go(c, 33);
      yield* jump(c, 0, { hold: 14 });
    },
  },
  {
    say: 'Keeping the pool frozen for Earth',
    done: (c) => onTop(c, 'earth'),
    *run(c) {
      yield* go(c, 31, { tol: 4 });
      yield* until(c, () => onTop(c, 'earth'), 0, FOREVER, 'Earth to come up');
    },
  },
  goHome(27),
];

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Waiting for the cage',
    done: (c) => onTop(c, 'fire') || (onTop(c, 'water') && cageDown(c)),
    *run(c) {
      yield* go(c, 19.5);
      yield* until(c, () => onTop(c, 'water') && cageDown(c), 0, FOREVER, 'the cage to come back');
    },
  },
  {
    say: 'Riding up on Earth',
    done: (c) => onTop(c, 'fire'),
    *run(c) {
      yield* board(c);
      yield* until(c, () => cageUp(c), 0, FOREVER, 'the cage to rise');
    },
  },
  {
    say: 'Taking my gem',
    done: (c) => gem(c, 'gem_fire'),
    *run(c) {
      yield* go(c, 38);
      yield* jump(c, 0, { hold: 14 });
    },
  },
  {
    say: 'Letting the stone go when Earth is in the cage',
    done: (c) => onTop(c, 'earth'),
    *run(c) {
      yield* go(c, 36, { tol: 4 });
      yield* until(c, () => inCage(c, 'earth') && cageDown(c) && c.ent('cage_plate').s.on === 1, 0, FOREVER, 'Earth in the cage');
      if (c.ent('release').s.on !== 1) yield* wait(c, 2, IN_INTERACT);
      yield* until(c, () => onTop(c, 'earth'), 0, FOREVER, 'Earth to come up');
    },
  },
  goHome(26),
];

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth'],
    companions: { fire, water, earth },
    shortcuts: [],
  }],
};
