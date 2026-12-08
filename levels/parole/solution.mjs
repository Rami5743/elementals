// Parole: Water freezes the tunnel from a freeze pad in a cell under it; the cell's only door is
// opened by a plate in the middle of the ice, so Air has to stand on the ice while Water steps off
// the pad and the thaw starts. Written as each player's steps (docs/SOLUTIONS.md).
import { FOREVER, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, gone, goHome, jump, until, wait } from '../../kit.mjs';

const T = TILE;
export const frozen = (c) => c.ent('lake').s.on === 1;
export const gateOpen = (c) => c.ent('gate').s.open >= 4 * T - 2;
export const yardHeld = (c) => c.ent('yard').s.on === 1;
/** Air standing on the key plate in the middle of the tunnel. */
export const airOnKey = (c) => {
  const a = c.player('air');
  const cx = (a.x + 10) / T;
  return cx > 16.6 && cx < 18.4 && a.grounded === 1 && a.y + 28 <= 12 * T + 1 && a.y + 28 >= 12 * T - 4;
};
/** Inside the cell (under the lake, west of its door). */
export const inCell = (p) => (p.x + 11) / T < 24 && (p.x + 11) / T > 11.5 && p.y > 13 * T;
export const waterOnPad = (c) => {
  const w = c.player('water');
  const cx = (w.x + 11) / T;
  return inCell(w) && cx > 12.6 && cx < 14.4 && w.grounded === 1;
};
export const outOfCell = (p) => (p.x + 11) / T > 24.9 && p.y > 12 * T;

/** Down through the ledge, along the crawl and into the cell, onto the pad. */
export function* intoCell(c) {
  if (c.me.y < 12 * T) {
    yield* go(c, 8, { tol: 3 });
    // Down through the ledge onto the trapdoor, which sinks under Water (not under Air) to the crawl
    yield* until(c, () => c.me.y > 12.3 * T, IN_DOWN, 60, 'down through the ledge');
    yield* until(c, () => c.me.y + 30 >= 15 * T - 2, 0, 240, 'the trapdoor down to the crawl');
  }
  yield* until(c, () => inCell(c.me) && c.me.grounded === 1, IN_RIGHT, 300, 'the cell');
  yield* go(c, 13);
}

/** From the east room's floor up the ledges to the east hall. */
export function* upToHall(c) {
  if (c.me.y < 12 * T) return;
  yield* go(c, 29.3);
  yield* jump(c, 1, { steerUntil: 30.4 });
  yield* go(c, 31.3);
  yield* jump(c, 1, { steerUntil: 33.4 });
  yield* go(c, 34.5);
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1 && c.me.y < 12 * T, 0, 120, 'the east hall');
}

/** Wait on the pad until Air stands on the key, then walk out through the cell door. */
export function* releaseMe(c) {
  yield* go(c, 13);
  yield* until(c, () => airOnKey(c), 0, FOREVER, 'Air on the key');
  yield* until(c, () => outOfCell(c.me), IN_RIGHT, 600, 'out through the cell door');
}

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Down to the freeze pad in the cell',
    done: (c) => waterOnPad(c) || outOfCell(c.me) || gateOpen(c),
    *run(c) { yield* intoCell(c); },
  },
  {
    say: 'Taking my gem while the tunnel freezes',
    done: (c) => gone(c, 'gem_water') || outOfCell(c.me) || gateOpen(c),
    *run(c) {
      yield* go(c, 21);
      yield* jump(c, 0);
      yield* go(c, 13);
    },
  },
  {
    say: 'Holding the ice until Air is on the key',
    done: (c) => outOfCell(c.me) || gateOpen(c),
    *run(c) { yield* releaseMe(c); },
  },
  {
    say: 'On the plate by the cell door while Air spins the turbine',
    done: (c) => gateOpen(c),
    *run(c) {
      yield* go(c, 27);
      yield* until(c, () => gateOpen(c), 0, FOREVER, 'the gate home');
    },
  },
  {
    say: 'Swimming home and back down to the pad',
    done: (c) => waterOnPad(c) && gateOpen(c),
    *run(c) {
      if (!inCell(c.me)) {
        if (c.me.y > 12 * T && c.tx > 24.5) yield* upToHall(c);
        if (c.me.y < 12 * T) yield* go(c, 9);
      }
      yield* intoCell(c);
    },
  },
  {
    say: 'Holding the ice until Air is on the key again',
    done: (c) => outOfCell(c.me) && gateOpen(c),
    *run(c) { yield* releaseMe(c); },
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
    done: (c) => airOnKey(c) || c.tx > 25.5 || gateOpen(c),
    *run(c) {
      yield* until(c, () => frozen(c), 0, FOREVER, 'the ice');
      yield* go(c, 17.5);
    },
  },
  {
    say: 'Holding the cell door while Water gets out',
    done: (c) => outOfCell(c.player('water')) || c.tx > 25.5 || gateOpen(c),
    *run(c) {
      yield* until(c, () => outOfCell(c.player('water')), 0, FOREVER, 'Water out of the cell');
    },
  },
  {
    say: 'East before the ice thaws, up to my gem',
    done: (c) => gone(c, 'gem_air') || gateOpen(c),
    *run(c) {
      yield* go(c, 27);
      yield* jump(c, 0);
      yield* until(c, () => c.me.grounded === 1, 0, 120, 'the shelf');
    },
  },
  {
    say: 'Spinning the turbine while Water holds the plate',
    done: (c) => gateOpen(c),
    *run(c) {
      yield* go(c, 38, { tol: 6 });
      yield* until(c, () => yardHeld(c), 0, FOREVER, 'Water on the plate');
      yield* jump(c, 0);
      yield* until(c, () => gateOpen(c), 0, 120, 'the gate');
    },
  },
  {
    say: 'Back onto the key when the ice comes again',
    done: (c) => airOnKey(c) && waterOnPad(c),
    *run(c) {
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

// ---- Shortcuts that must fail -------------------------------------------------------------

/** Water swims the tunnel at once and waits on the plate by the cell door: nobody freezes it. */
const waterSwimsEastFirst = function* (c) {
  yield* go(c, 33);
  yield* go(c, 34.5);
  yield* until(c, () => c.me.y > 13 * T, IN_DOWN, 60, 'down the stair');
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 16 * T, IN_LEFT, 300, 'the yard floor');
  yield* go(c, 27);
  yield* wait(c, 5000);
};
const airWaitsForIce = function* (c) {
  yield* until(c, () => frozen(c), 0, 5500, 'ice nobody is making');
  yield* go(c, 1);
};

/** After the first release, Air spins the turbine and races home on the ice that is left. */
const waterOnce = function* (c) {
  yield* intoCell(c);
  yield* releaseMe(c);
  yield* go(c, 27);
  yield* until(c, () => gateOpen(c), 0, FOREVER, 'the gate');
  yield* wait(c, 600);
  yield* upToHall(c);
  yield* go(c, 2);
};
const airRacesTheThaw = function* (c) {
  yield* until(c, () => frozen(c), 0, FOREVER, 'the ice');
  yield* go(c, 17.5);
  yield* until(c, () => outOfCell(c.player('water')), 0, FOREVER, 'Water out');
  yield* go(c, 37.6, { tol: 4 });
  yield* until(c, () => yardHeld(c), 0, FOREVER, 'the plate');
  yield* jump(c, 0);
  yield* go(c, 1); // west through the tunnel at a run, as fast as Air goes
};

/**
 * Phase two without the long way round: Water swims onto the key in the thawed tunnel (her own
 * water presses it too), Air stands in the cell doorway from the yard, and when Water lets go the
 * door comes down on Air's head. Water then comes round into the yard and tries to walk into the
 * cell under it, onto the pad, without swimming home and going down the crawl.
 */
const waterPropped = function* (c) {
  yield* intoCell(c);
  yield* releaseMe(c);
  yield* go(c, 27);
  yield* until(c, () => gateOpen(c), 0, FOREVER, 'the gate');
  yield* upToHall(c);
  yield* go(c, 17.5);
  yield* until(c, () => c.has('air-in-doorway'), 0, 900, 'Air in the cell doorway');
  yield* go(c, 30);
  yield* go(c, 34.5);
  yield* until(c, () => c.me.y > 13 * T, IN_DOWN, 60, 'down the stair');
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 16 * T, IN_LEFT, 300, 'the yard floor');
  yield* until(c, () => inCell(c.me), IN_LEFT, 600, 'into the cell under the propped door');
  yield* go(c, 13);
  yield* wait(c, 3000);
};
const airProps = function* (c) {
  yield* until(c, () => frozen(c), 0, FOREVER, 'the ice');
  yield* go(c, 17.5);
  yield* until(c, () => outOfCell(c.player('water')), 0, FOREVER, 'Water out');
  yield* go(c, 38, { tol: 6 });
  yield* until(c, () => yardHeld(c), 0, FOREVER, 'the plate');
  yield* jump(c, 0);
  yield* until(c, () => gateOpen(c), 0, 120, 'the gate');
  yield* until(c, () => c.player('water').x < 25 * T && c.player('water').y < 12 * T, 0, 900, 'Water into the tunnel');
  yield* go(c, 34.5);
  yield* until(c, () => c.me.y > 13 * T, IN_DOWN, 60, 'down the stair');
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 16 * T, IN_LEFT, 300, 'the yard floor');
  yield* go(c, 25.5);
  yield* until(c, () => c.ent('cell').s.open >= 5 * T - 2, 0, 1500, 'the cell door to open');
  yield* go(c, 24.5, { tol: 3 });
  c.flag('air-in-doorway');
  yield* until(c, () => frozen(c), 0, 3000, 'the ice');
  yield* until(c, () => c.me.x > 30 * T, IN_RIGHT, 300, 'out of the doorway');
  yield* upToHall(c);
  yield* go(c, 17.5);
  yield* until(c, () => outOfCell(c.player('water')), 0, 600, 'Water out');
  yield* go(c, 1);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['water', 'air'],
      companions: { water, air },
      shortcuts: [
        { name: 'Water swims east first and holds the plate by the cell', scripts: { water: waterSwimsEastFirst, air: airWaitsForIce } },
        { name: 'Air races home on the ice left over from the first release', scripts: { water: waterOnce, air: airRacesTheThaw } },
        { name: 'Air props the cell door so Water can walk back in from the yard', scripts: { water: waterPropped, air: airProps } },
      ],
    },
  ],
  roles: {
    'water,air': {
      water: 'Freezes the tunnel from the pad in the cell under it, twice, and holds the plate by the cell door while Air spins the turbine.',
      air: 'Stands on the key in the middle of the ice while Water steps off the pad, then outruns the thaw: east the first time, west the second. Spins the turbine.',
    },
  },
};
