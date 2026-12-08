// Hatted Scale: the solution as each player's steps (see docs/SOLUTIONS.md).
//
// Positions: go(c, x) walks until the centre is at the middle of tile x (x + 0.5 tiles);
// c.tx is the centre in tiles.
import { FOREVER, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, climbOnto, go, goHome, jump, until, wait } from '../../kit.mjs';

const T = TILE;
const stone = (c) => c.ent('stone').s;
const gateOpen = (c) => c.ent('gate').s.open;
/** The stone still lies in the attic, where it starts. */
export const onGallery = (c) => stone(c).y < 13.5 * T && stone(c).x > 8.5 * T && stone(c).x < 18 * T - 2;
/** This player is in the cellar under the grating floor. */
export const inCellar = (c) => c.bottom > 17.5 * T;
/** The stone rides on Water's head. */
export const hatted = (c) => {
  const w = c.player('water');
  const d = c.ent('stone').def;
  return Math.abs(stone(c).x + d.w / 2 - (w.x + 11)) < 26 && Math.abs(stone(c).y + d.h - w.y) < 6;
};
/** The stone has been scraped off onto the post inside. */
export const onPost = (c) => stone(c).x > 31.5 * T && stone(c).x < 33 * T && stone(c).y > 15.5 * T;
export const earthIn = (c) => c.player('earth').x > 25.5 * T;
export const waterIn = (c) => c.player('water').x > 26 * T;

/** A full jump steering in `dir` until the centre passes tile x, then on until landing. */
export function* hopTo(c, x, dir) {
  yield* wait(c, 2);
  const key = dir > 0 ? IN_RIGHT : IN_LEFT;
  for (let i = 0; i < 120; i++) {
    const past = dir > 0 ? c.tx >= x : c.tx <= x;
    yield (past ? 0 : key) | (i < 16 ? IN_JUMP : 0);
    if (i > 4 && c.me.grounded === 1) break;
  }
}
/** Jump straight up and steer towards centre x only once the feet are above row `row`. */
export function* climbUp(c, x, row) {
  yield* wait(c, 2);
  for (let i = 0; i < 120; i++) {
    const above = c.bottom < row * T - 2;
    yield (above && c.tx < x ? IN_RIGHT : above && c.tx > x + 0.3 ? IN_LEFT : 0) | (i < 16 ? IN_JUMP : 0);
    if (i > 4 && c.me.grounded === 1) break;
  }
}
/** Earth, from the attic or the cellar, onto the grating floor right of the stone. */
export function* earthDown(c) {
  if (c.bottom <= 14 * T + 2) {
    // off the attic's right end, past the stone below
    yield* until(c, () => c.bottom > 14 * T + 8, IN_RIGHT, 600, 'Earth to step off the attic');
    yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 90, 'Earth to land');
    yield* until(c, () => c.bottom >= 17 * T - 1 && c.me.grounded === 1, IN_RIGHT, 90, 'Earth to get off the stone');
  }
  if (inCellar(c)) {
    // up through the grating, where the stone is not
    yield* go(c, 21, { tol: 4 });
    yield* wait(c, 2);
    yield* jump(c, 0);
    yield* wait(c, 2);
  }
}
/** Water, from the hall, over the kerb and onto the trapdoor under the scale. */
export function* waterToScale(c) {
  if (c.tx > 6.5) {
    yield* go(c, 7.3, { tol: 4 });
    yield* hopTo(c, 5.2, -1);
  }
  yield* go(c, 3.5);
}
/** Water, from the trapdoor, back over the kerb into the hall. */
export function* waterFromScale(c) {
  if (c.tx < 6.5) {
    yield* go(c, 4.6, { tol: 4 });
    yield* hopTo(c, 7.6, 1);
  }
}
/** Water, from the grating floor or the cellar, up under the stone so that it lands on her head. */
export function* waterPutsTheStoneOn(c) {
  if (!inCellar(c)) {
    yield* until(c, () => inCellar(c) && c.me.grounded === 1, IN_DOWN, 120, 'Water to drop into the cellar');
  }
  yield* go(c, stone(c).x / T - 0.03, { tol: 3 });
  yield* wait(c, 2);
  yield* jump(c, 0, { hold: 20 });
  yield* wait(c, 4);
}

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Pushing the stone along the attic and off its end',
    done: (c) => !onGallery(c),
    *run(c) {
      yield* until(c, () => !onGallery(c), IN_RIGHT, 900, 'the stone to fall onto the grating');
    },
  },
  {
    say: 'Getting down, out of Water\'s way',
    done: (c) => c.bottom >= 17 * T - 1 && c.tx > 22.4,
    *run(c) {
      yield* earthDown(c);
      yield* go(c, 22.6);
    },
  },
  {
    say: 'Going through the gate while the stone weighs the scale',
    done: (c) => earthIn(c),
    *run(c) {
      yield* until(c, () => gateOpen(c) > 150, 0, FOREVER, 'the gate to open');
      yield* go(c, 27);
    },
  },
  {
    say: 'Holding the gate on the post for Water',
    done: (c) => waterIn(c) || onPost(c),
    *run(c) {
      yield* go(c, 31.85, { tol: 3 });
      yield* until(c, () => waterIn(c), 0, FOREVER, 'Water to come in');
    },
  },
  {
    say: 'Stepping up onto the shelf, out of the way',
    done: (c) => onPost(c),
    *run(c) {
      if (c.bottom > 15 * T + 2) yield* climbUp(c, 33.6, 15);
      yield* until(c, () => onPost(c), 0, FOREVER, 'the stone to land on the post');
    },
  },
  goHome(36),
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Dropping into the cellar to wait under the grating',
    done: (c) => !onGallery(c) || inCellar(c),
    *run(c) {
      yield* until(c, () => inCellar(c) && c.me.grounded === 1, IN_DOWN, 120, 'Water to drop into the cellar');
      yield* go(c, 15.5);
    },
  },
  {
    say: 'Jumping up under the stone to wear it',
    done: (c) => hatted(c),
    *run(c) {
      yield* until(c, () => !onGallery(c) && c.player('earth').x > 21 * T && c.player('earth').y > 15.5 * T, 0, FOREVER, 'the stone, and Earth to go by');
      yield* waterPutsTheStoneOn(c);
    },
  },
  {
    say: 'Weighing the scale with the stone while Earth goes through',
    done: (c) => earthIn(c),
    *run(c) {
      yield* waterToScale(c);
      yield* until(c, () => earthIn(c), 0, FOREVER, 'Earth to go through');
    },
  },
  {
    say: 'Carrying the stone in while Earth holds the gate',
    done: (c) => waterIn(c),
    *run(c) {
      yield* until(c, () => gateOpen(c) > 150, 0, FOREVER, 'Earth on the post');
      yield* waterFromScale(c);
      yield* go(c, 29.5);
    },
  },
  {
    say: 'Waiting for Earth to step up out of the way',
    done: (c) => c.player('earth').y < 14.5 * T || onPost(c),
    *run(c) {
      yield* until(c, () => c.player('earth').y < 14.5 * T, 0, FOREVER, 'Earth on the shelf');
    },
  },
  goHome(38),
];

// ---------- shortcuts that must fail ----------

/** The obvious plan: Earth rides Water to the scale, then jumps off and runs for the gate. */
const waterCarriesEarth = function* (c) {
  yield* go(c, 9.5);
  yield* until(c, () => c.has('aboard'), 0, 1500, 'Earth aboard');
  yield* waterToScale(c);
  yield* wait(c, 2000);
};
const earthRidesToTheScale = function* (c) {
  for (const step of earth.slice(0, 2)) if (!step.done(c)) yield* step.run(c);
  yield* go(c, 8.5);
  yield* climbOnto(c, 'water');
  c.flag('aboard');
  yield* until(c, () => gateOpen(c) > 180, 0, 900, 'the gate to open');
  yield* hopTo(c, 7.6, 1);
  yield* go(c, 31.85);
  yield* wait(c, 1200);
};

/** Earth props the gate open with his head, so nobody has to stand on the post. */
const waterHattedSkipsThePost = function* (c) {
  for (const step of water.slice(0, 3)) if (!step.done(c)) yield* step.run(c);
  yield* until(c, () => c.has('propped'), 0, 1200, 'Earth under the gate');
  yield* waterFromScale(c);
  yield* go(c, 37.5);
  yield* wait(c, 600);
};
const earthPropsTheGate = function* (c) {
  for (const step of earth.slice(0, 2)) if (!step.done(c)) yield* step.run(c);
  yield* until(c, () => gateOpen(c) > 150, 0, 1200, 'the gate');
  yield* go(c, 24);
  c.flag('propped');
  yield* wait(c, 900);
  yield* go(c, 31.85);
  yield* wait(c, 900);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['water', 'earth'],
      companions: { water, earth },
      shortcuts: [
        { name: 'Earth rides Water to the scale and runs for the gate', scripts: { water: waterCarriesEarth, earth: earthRidesToTheScale }, maxTicks: 4000 },
        { name: 'Earth props the gate with his head instead of the post', scripts: { water: waterHattedSkipsThePost, earth: earthPropsTheGate }, maxTicks: 5000 },
      ],
    },
  ],
  roles: {
    'water,earth': {
      earth: 'Pushes the stone out of the attic, goes through the gate, holds it from inside.',
      water: 'Wears the stone to the scale, then carries it in and leaves it on the post.',
    },
  },
};
