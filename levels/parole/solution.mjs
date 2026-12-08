// Parole: Water freezes the tunnel from a freeze pad in a cell under it; the cell's only door is
// opened by a plate in the middle of the ice, so Air has to stand on the ice while Water steps off
// the pad and the thaw starts. Written as each player's steps (docs/SOLUTIONS.md).
import { FOREVER, IN_DOWN, IN_LEFT, IN_RIGHT, TILE, go, gone, goHome, jump, leap, until, wait } from '../../kit.mjs';

const T = TILE;
const frozen = (c) => c.ent('lake').s.on === 1;
const cellOpen = (c) => c.ent('cell').s.open >= 5 * T - 2;
const gateOpen = (c) => c.ent('gate').s.open >= 4 * T - 2;
const flamesOut = (c) => gone(c, 'flames');
const pAt = (p) => ({ tx: (p.x + 10) / T, bottom: p.y + 30 });
/** Air standing on the key plate in the middle of the tunnel. */
const airOnKey = (c) => {
  const a = c.player('air');
  const cx = (a.x + 10) / T;
  return cx > 16.6 && cx < 18.4 && a.y + 28 <= 12 * T + 1 && a.y + 28 >= 12 * T - 4;
};
/** Water inside the cell (under the lake, west of its door). */
const inCell = (p) => (p.x + 11) / T < 24 && (p.x + 11) / T > 11.5 && p.y > 13 * T;
const waterOnPad = (c) => {
  const w = c.player('water');
  const cx = (w.x + 11) / T;
  return inCell(w) && cx > 12.6 && cx < 14.4 && w.grounded === 1;
};
const outOfCell = (p) => (p.x + 11) / T > 24.9;

/** Down through the ledge, along the crawl and into the cell, onto the pad. */
function* intoCell(c) {
  if (c.me.y < 12 * T) {
    yield* go(c, 8);
    yield* until(c, () => c.me.y > 13 * T, IN_DOWN, 120, 'the drop into the crawl');
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing in the crawl');
  }
  yield* until(c, () => inCell(c.me) && c.me.grounded === 1, IN_RIGHT, 300, 'the cell');
  yield* go(c, 13);
}

/** From the east room's floor up the ledges to the east hall. */
function* upToHall(c) {
  if (c.me.y < 12 * T) return;
  yield* go(c, 29.3);
  yield* jump(c, 1, { steerUntil: 30.4 });
  yield* go(c, 31.3);
  yield* jump(c, 1, { steerUntil: 32.4 });
  yield* go(c, 33.4);
  yield* jump(c, 1, { steerUntil: 34.5 });
  yield* until(c, () => c.me.grounded === 1 && c.me.y < 12 * T, 0, 120, 'the east hall');
}

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Down to the freeze pad in the cell',
    done: (c) => waterOnPad(c) || outOfCell(c.me) || flamesOut(c),
    *run(c) { yield* intoCell(c); },
  },
  {
    say: 'Taking my gem while the tunnel freezes',
    done: (c) => gone(c, 'gem_water') || outOfCell(c.me) || flamesOut(c),
    *run(c) {
      yield* go(c, 21);
      yield* jump(c, 0);
      yield* go(c, 13);
    },
  },
  {
    say: 'Holding the ice until Air is on the key',
    done: (c) => outOfCell(c.me) || flamesOut(c),
    *run(c) {
      yield* go(c, 13);
      yield* until(c, () => airOnKey(c), 0, FOREVER, 'Air on the key');
      yield* until(c, () => outOfCell(c.me), IN_RIGHT, 600, 'out through the cell door');
    },
  },
  {
    say: 'Up to the east hall',
    done: (c) => (c.me.y < 12 * T && c.tx > 25.5) || flamesOut(c),
    *run(c) { yield* upToHall(c); },
  },
  {
    say: 'Putting out the flames by the turbine',
    done: (c) => flamesOut(c),
    *run(c) {
      yield* go(c, 35.5);
      yield* until(c, () => flamesOut(c), IN_RIGHT, 300, 'the flames to go out');
    },
  },
  {
    say: 'Swimming home and back down to the pad',
    done: (c) => waterOnPad(c) && flamesOut(c),
    *run(c) {
      if (c.me.y > 13 * T && c.tx > 24) yield* upToHall(c);
      if (!inCell(c.me)) {
        yield* go(c, 9);
      }
      yield* intoCell(c);
    },
  },
  {
    say: 'Holding the ice until Air is on the key again',
    done: (c) => outOfCell(c.me) && flamesOut(c),
    *run(c) {
      yield* go(c, 13);
      yield* until(c, () => airOnKey(c) && gateOpen(c), 0, FOREVER, 'Air on the key');
      yield* until(c, () => outOfCell(c.me), IN_RIGHT, 600, 'out through the cell door');
    },
  },
  {
    say: 'Up and home through the tunnel',
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      yield* upToHall(c);
      yield* go(c, 2);
    },
  },
];

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Out onto the ice, to the key in the middle',
    done: (c) => airOnKey(c) || c.tx > 25.5 || flamesOut(c),
    *run(c) {
      yield* until(c, () => frozen(c), 0, FOREVER, 'the ice');
      yield* go(c, 17.5);
    },
  },
  {
    say: 'Holding the cell door while Water gets out',
    done: (c) => outOfCell(c.player('water')) || c.tx > 25.5 || flamesOut(c),
    *run(c) {
      yield* until(c, () => outOfCell(c.player('water')), 0, FOREVER, 'Water out of the cell');
    },
  },
  {
    say: 'East before the ice thaws, up to my gem',
    done: (c) => gone(c, 'gem_air') || flamesOut(c),
    *run(c) {
      yield* go(c, 27);
      yield* jump(c, 0);
      yield* until(c, () => c.me.grounded === 1, 0, 120, 'the shelf');
    },
  },
  {
    say: 'Waiting for Water to put out the flames',
    done: (c) => flamesOut(c),
    *run(c) { yield* until(c, () => flamesOut(c), 0, FOREVER, 'the flames'); },
  },
  {
    say: 'Spinning the turbine: the gate home opens',
    done: (c) => gateOpen(c),
    *run(c) {
      yield* until(c, () => c.player('water').x < 30 * T || c.player('water').y > 12 * T, 0, FOREVER, 'Water to pass');
      yield* go(c, 38, { tol: 6 });
      yield* until(c, () => gateOpen(c), IN_RIGHT, 300, 'the gate');
    },
  },
  {
    say: 'Back onto the key when the ice comes again',
    done: (c) => airOnKey(c) && waterOnPad(c),
    *run(c) {
      yield* go(c, 27);
      yield* until(c, () => frozen(c) && waterOnPad(c), 0, FOREVER, 'the ice again');
      yield* go(c, 17.5);
    },
  },
  {
    say: 'Holding the cell door again',
    done: (c) => outOfCell(c.player('water')),
    *run(c) {
      yield* until(c, () => outOfCell(c.player('water')), 0, FOREVER, 'Water out of the cell');
    },
  },
  goHome(1),
];

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['water', 'air'],
      companions: { water, air },
      shortcuts: [],
    },
  ],
  roles: {
    'water,air': {
      water: 'Freezes the tunnel from the pad in the cell under it, twice, and puts out the flames at the turbine.',
      air: 'Holds the key in the middle of the ice while Water steps off the pad, then outruns the thaw; spins the turbine.',
    },
  },
};
