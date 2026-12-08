// Touch and Go: each player's steps (see docs/SOLUTIONS.md). They record the replay `check` tests
// and play as computer partners.
import { FOREVER, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, goHome, until } from '../../kit.mjs';

const FLOOR_Y = 18 * TILE;
const DP = 11, DR = 26, DQ = 32, FAN = 24;
// a doorway's two doors share one column; it is passable while both bottoms are well above the floor
const bottom = (c, id) => { const e = c.ent(id); return e.def.y + e.def.h - e.s.open; };
const clear = (c, a, b, px = 72) => bottom(c, a) <= FLOOR_Y - px && bottom(c, b) <= FLOOR_Y - px;
const past = (p, col) => p.x > (col + 1) * TILE + 2;
const at = (p, col) => p.grounded === 1 && Math.abs(p.x + 11 - (col + 0.5) * TILE) < 12;
const fullyUp = (c, id) => c.ent(id).s.open >= 480;

// hop the one-tile hole under a doorway, heading right, from the tile left of it
function* hopThrough(c, col, a, b, what) {
  yield* go(c, col - 1, { tol: 3 });
  yield* until(c, () => clear(c, a, b), 0, FOREVER, what);
  let t = 0;
  yield* until(c, () => c.cx > (col + 1) * TILE + 14 && c.me.grounded === 1, IN_RIGHT | (t++ < 10 ? IN_JUMP : 0), 120, `${what}: the hop`);
}

// Air: from the loft, west along it and down the chute into the middle room
function* getDown(c) {
  if (c.me.y < 13 * TILE) yield* until(c, () => c.me.y > 13 * TILE && c.me.grounded === 1, IN_LEFT, 900, 'the chute');
}

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Holding the lava key while Air goes through',
    done: (c) => past(c.player('air'), DP),
    *run(c) {
      for (;;) {
        yield* go(c, 3);
        yield* until(c, () => at(c.player('air'), DP - 1) && fullyUp(c, 'dpA'), 0, FOREVER, 'Air at the first gate');
        yield* go(c, 1);
        // stay on the key: the gate is open only until the portcullis comes down
        yield* until(c, () => past(c.player('air'), DP) || bottom(c, 'dpA') > FLOOR_Y - 40, 0, FOREVER, 'Air to cross');
        if (past(c.player('air'), DP)) return;
      }
    },
  },
  {
    say: 'Waiting at the first gate for Air to touch the turbine',
    done: (c) => past(c.me, DP),
    *run(c) {
      yield* hopThrough(c, DP, 'dpA', 'dpB', 'the first gate to open');
    },
  },
  {
    say: 'Racing to the second gate before the turbine runs down',
    done: (c) => past(c.me, DR),
    *run(c) {
      yield* hopThrough(c, DR, 'drA', 'drB', 'the second gate to open');
    },
  },
  {
    say: 'Waiting at the last gate for Air to come round again',
    done: (c) => past(c.me, DQ),
    *run(c) {
      yield* hopThrough(c, DQ, 'dqA', 'dqB', 'the last gate to open');
    },
  },
  {
    say: 'Pressing the plate, letting it go, pressing it again for Air',
    done: (c) => past(c.player('air'), DQ),
    *run(c) {
      if (!past(c.player('air'), DR)) {
        yield* go(c, 38);
        yield* until(c, () => fullyUp(c, 'drA') && at(c.player('air'), DR - 1), 0, FOREVER, 'Air at the second gate');
        yield* go(c, 36);
        yield* until(c, () => past(c.player('air'), DR) || bottom(c, 'drA') > FLOOR_Y - 40, 0, FOREVER, 'Air through the second gate');
        if (!past(c.player('air'), DR)) return; // missed: this step runs again from the top
      }
      yield* go(c, 36);
      yield* until(c, () => fullyUp(c, 'dqA') && at(c.player('air'), DQ - 1), 0, FOREVER, 'Air at the last gate');
      yield* go(c, 38);
      yield* until(c, () => past(c.player('air'), DQ) || bottom(c, 'dqA') > FLOOR_Y - 40, 0, FOREVER, 'Air through the last gate');
      if (!past(c.player('air'), DQ)) yield* go(c, 36);
    },
  },
  goHome(36),
];

function* rideToTurbine(c, ready, what) {
  yield* getDown(c);
  yield* go(c, FAN - 2);
  yield* until(c, () => ready(c) && c.ent('T').s.on === 0, 0, FOREVER, what);
  yield* until(c, () => c.cx > (FAN + 0.3) * TILE, IN_RIGHT, 200, 'the breeze');
  yield* until(c, () => c.ent('T').s.on === 1, 0, 400, 'the turbine');
  yield* until(c, () => c.me.y < 4.4 * TILE, 0, 400, 'the top of the breeze');
}

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Waiting at the first gate while Fire holds the lava key',
    done: (c) => past(c.me, DP),
    *run(c) {
      yield* hopThrough(c, DP, 'dpA', 'dpB', 'the first gate to open');
    },
  },
  {
    say: 'Riding the breeze past the turbine once Fire is at the first gate',
    done: (c) => past(c.player('fire'), DP),
    *run(c) {
      yield* rideToTurbine(c, (c) => at(c.player('fire'), DP - 1) && fullyUp(c, 'dpA'), 'Fire at the first gate');
    },
  },
  {
    say: 'Coming round again to touch the turbine for Fire',
    done: (c) => past(c.player('fire'), DQ),
    *run(c) {
      const f = c.player('fire');
      yield* rideToTurbine(c, (c) => (at(c.player('fire'), DR - 1) && fullyUp(c, 'drA') === false) || (at(c.player('fire'), DQ - 1) && fullyUp(c, 'dqA')), 'Fire at a gate');
    },
  },
  {
    say: 'Waiting at the second gate for Fire to let the plate go',
    done: (c) => past(c.me, DR),
    *run(c) {
      yield* getDown(c);
      yield* hopThrough(c, DR, 'drA', 'drB', 'the second gate to open');
    },
  },
  {
    say: 'Waiting at the last gate for Fire to press the plate',
    done: (c) => past(c.me, DQ),
    *run(c) {
      yield* hopThrough(c, DQ, 'dqA', 'dqB', 'the last gate to open');
    },
  },
  goHome(34),
];

export const solutions = {
  sets: [
    {
      elements: ['fire', 'air'],
      companions: { fire, air },
    },
  ],
};
