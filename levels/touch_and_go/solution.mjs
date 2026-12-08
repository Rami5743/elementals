// Touch and Go: each player's steps (see docs/SOLUTIONS.md). They record the replay `check` tests
// and play as computer partners.
import { FOREVER, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, goHome, jump, until } from '../../kit.mjs';

const FLOOR_Y = 18 * TILE;
const G1 = 6, G2 = 18, G3 = 21, G4 = 32, FAN = 15;
// a gate's two doors share one column; it is passable while both bottoms are well above the floor
const bottom = (c, id) => { const e = c.ent(id); return e.def.y + e.def.h - e.s.open; };
const clear = (c, n, px = 72) => bottom(c, `g${n}A`) <= FLOOR_Y - px && bottom(c, `g${n}B`) <= FLOOR_Y - px;
const shut = (c, n) => bottom(c, `g${n}A`) > FLOOR_Y - 40 || bottom(c, `g${n}B`) > FLOOR_Y - 40;
const past = (p, col) => p.x > (col + 1) * TILE + 2;
const at = (p, col) => p.grounded === 1 && Math.abs(p.x + 11 - (col + 0.5) * TILE) < 12;
const fullyUp = (c, n) => c.ent(`g${n}A`).s.open >= 480;
const X = { 1: G1, 2: G2, 3: G3, 4: G4 };

// hop the one-tile hole under gate n, heading right, from the tile left of it
function* hopThrough(c, n, what) {
  const col = X[n];
  yield* go(c, col - 1, { tol: 3 });
  yield* until(c, () => clear(c, n), 0, FOREVER, what);
  let t = 0;
  yield* until(c, () => c.cx > (col + 1) * TILE + 14 && c.me.grounded === 1, IN_RIGHT | (t++ < 10 ? IN_JUMP : 0), 120, `${what}: the hop`);
}

// the same, but dropping into the pocket under the gate for the gem there and jumping out of it on the
// far side before the gate shuts again
function* dipThrough(c, n, what) {
  const col = X[n];
  yield* go(c, col - 1, { tol: 3 });
  yield* until(c, () => clear(c, n), 0, FOREVER, what);
  yield* until(c, () => c.me.y > 18.5 * TILE && c.me.grounded === 1, IN_RIGHT, 60, `${what}: into the pocket`);
  let t = 0;
  yield* until(c, () => c.cx > (col + 1) * TILE + 14 && c.me.grounded === 1 && c.me.y < 18 * TILE, IN_RIGHT | (t++ < 12 ? IN_JUMP : 0), 120, `${what}: out of the pocket`);
}

// a key turned for a partner waiting at gate n: wait until the portcullis is right up and the partner
// is at the gate, then change the key (step from `from` to `to`), and wait until they are through or
// it has shut again
function* turnKeyFor(c, partner, n, from, to) {
  yield* go(c, from);
  yield* until(c, () => fullyUp(c, n) && at(c.player(partner), X[n] - 1), 0, FOREVER, `${partner} at gate ${n}`);
  yield* go(c, to);
  yield* until(c, () => past(c.player(partner), X[n]) || shut(c, n), 0, FOREVER, `${partner} through gate ${n}`);
}

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Sitting on the lava key while Air goes through',
    done: (c) => past(c.player('air'), G1),
    *run(c) { yield* turnKeyFor(c, 'air', 1, 3, 1); },
  },
  {
    say: 'Waiting at the first gate for Air to touch the turbine',
    done: (c) => past(c.me, G1),
    *run(c) { yield* hopThrough(c, 1, 'gate 1 to open'); },
  },
  {
    say: 'Racing to the second gate before the turbine runs down, and the gem under it',
    done: (c) => past(c.me, G2) && c.me.y < 18 * TILE,
    *run(c) { yield* dipThrough(c, 2, 'gate 2 to open'); },
  },
  {
    say: 'Waiting at the third gate for Air to come round again',
    done: (c) => past(c.me, G3),
    *run(c) { yield* hopThrough(c, 3, 'gate 3 to open'); },
  },
  {
    say: 'Racing to the last gate before the turbine runs down',
    done: (c) => past(c.me, G4),
    *run(c) { yield* hopThrough(c, 4, 'gate 4 to open'); },
  },
  {
    say: 'On the plate, then letting it go for Air at gate 2',
    done: (c) => past(c.player('air'), G2),
    *run(c) { yield* turnKeyFor(c, 'air', 2, 38, 36); },
  },
  {
    say: 'Pressing the plate again for Air at gate 3',
    done: (c) => past(c.player('air'), G3),
    *run(c) { yield* turnKeyFor(c, 'air', 3, 36, 38); },
  },
  {
    say: 'Letting the plate go for Air at the last gate',
    done: (c) => past(c.player('air'), G4),
    *run(c) { yield* turnKeyFor(c, 'air', 4, 38, 36); },
  },
  goHome(36),
];

// Air: from the loft, west along it and down the chute into the first middle room
function* getDown(c) {
  if (c.me.y < 13 * TILE) yield* until(c, () => c.me.y > 13 * TILE && c.me.grounded === 1, IN_LEFT, 900, 'the chute');
}

function* rideToTurbine(c, ready, what) {
  yield* getDown(c);
  yield* go(c, FAN + 1, { tol: 4 });
  yield* until(c, () => ready(c) && c.ent('T').s.on === 0, 0, FOREVER, what);
  // jump up into the breeze; it carries Air past the turbine to the loft
  yield* until(c, () => c.ent('T').s.on === 1, IN_JUMP, 400, 'the turbine');
  yield* until(c, () => c.me.y < 4.4 * TILE, 0, 400, 'the top of the breeze');
}

const fireAt = (c, n) => at(c.player('fire'), X[n] - 1);

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Waiting at the first gate while Fire sits on the lava key',
    done: (c) => past(c.me, G1),
    *run(c) { yield* hopThrough(c, 1, 'gate 1 to open'); },
  },
  {
    say: 'Riding the breeze past the turbine once Fire is at the first gate',
    done: (c) => past(c.player('fire'), G1),
    *run(c) { yield* rideToTurbine(c, (c) => fireAt(c, 1) && fullyUp(c, 1), 'Fire at gate 1'); },
  },
  {
    say: 'Coming round again to touch the turbine for Fire',
    done: (c) => past(c.player('fire'), G4),
    *run(c) {
      yield* rideToTurbine(c, (c) =>
        (fireAt(c, 2) && !fullyUp(c, 2)) || (fireAt(c, 3) && fullyUp(c, 3)) || (fireAt(c, 4) && !fullyUp(c, 4)),
      'Fire at a gate');
    },
  },
  {
    say: 'Waiting at gate 2 for Fire to let the plate go',
    done: (c) => past(c.me, G2),
    *run(c) {
      yield* getDown(c);
      yield* hopThrough(c, 2, 'gate 2 to open');
    },
  },
  {
    say: 'Waiting at gate 3 for Fire to press the plate, then the gem under it',
    done: (c) => past(c.me, G3) && c.me.y < 18 * TILE,
    *run(c) { yield* dipThrough(c, 3, 'gate 3 to open'); },
  },
  {
    say: 'Waiting at the last gate for Fire to let the plate go',
    done: (c) => past(c.me, G4),
    *run(c) { yield* hopThrough(c, 4, 'gate 4 to open'); },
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
