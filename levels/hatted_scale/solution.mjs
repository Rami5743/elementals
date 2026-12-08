// Hatted Scale: the solution as each player's steps (see docs/SOLUTIONS.md).
import { FOREVER, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, climbOnto, go, goHome, jump, leap, until, wait } from '../../kit.mjs';

const T = TILE;
const stone = (c) => c.ent('stone').s;
const gateOpen = (c) => c.ent('gate').s.open;
/** The stone still lies on the gallery where it starts. */
const onGallery = (c) => stone(c).y < 13.5 * T && stone(c).x > 12.5 * T && stone(c).x < 18 * T - 2;
/** The stone lies on the grating of the pocket (nobody wears it). */
const inPocket = (c) => stone(c).x >= 17.5 * T && stone(c).x < 20 * T && Math.abs(stone(c).y - 14 * T) < 4;
/** The stone rides on Water's head. */
const hatted = (c) => {
  const w = c.player('water');
  const d = c.ent('stone').def;
  return Math.abs(stone(c).x + d.w / 2 - (w.x + 11)) < 26 && Math.abs(stone(c).y + d.h - w.y) < 6;
};
/** The stone has been scraped off onto the post inside. */
const onPost = (c) => stone(c).x > 32 * T && stone(c).x < 34 * T && stone(c).y > 15.5 * T;
/** A full jump steering in `dir` until the centre passes tile x, then on until landing. */
function* hopTo(c, x, dir) {
  yield* wait(c, 2);
  const key = dir > 0 ? IN_RIGHT : IN_LEFT;
  for (let i = 0; i < 120; i++) {
    const past = dir > 0 ? c.tx >= x : c.tx <= x;
    yield (past ? 0 : key) | (i < 16 ? IN_JUMP : 0);
    if (i > 4 && c.me.grounded === 1) break;
  }
  yield* go(c, x, { tol: 6 });
}
/** Jump straight up and steer towards tile x only once the feet are above row `row`. */
function* climbUp(c, x, row) {
  yield* wait(c, 2);
  for (let i = 0; i < 120; i++) {
    const above = c.bottom < row * T - 2;
    yield (above && c.tx < x ? IN_RIGHT : above && c.tx > x + 0.3 ? IN_LEFT : 0) | (i < 16 ? IN_JUMP : 0);
    if (i > 4 && c.me.grounded === 1) break;
  }
  yield* go(c, x, { tol: 6 });
}
const earthIn = (c) => c.player('earth').x > 25.5 * T;
const waterIn = (c) => c.player('water').x > 26 * T;

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Pushing the stone off the gallery onto the grating',
    done: (c) => !onGallery(c),
    *run(c) {
      if (c.bottom > 15 * T + 2) {
        yield* go(c, 11.6);
        yield* jump(c, 0); // up onto the left grating
        yield* wait(c, 3);
      }
      if (c.bottom > 14 * T + 2) yield* hopTo(c, 13.8, 1); // up onto the gallery
      yield* until(c, () => !onGallery(c), IN_RIGHT, 400, 'the stone to fall onto the grating');
    },
  },
  {
    say: 'Getting down, out of Water\'s way',
    done: (c) => c.bottom >= 17 * T - 1 && c.tx > 22.8,
    *run(c) {
      if (c.bottom < 15 * T - 1) {
        // back along the gallery and down through the left grating
        yield* go(c, 11.6);
        yield* until(c, () => c.bottom >= 17 * T - 1, IN_DOWN, 120, 'Earth to drop through the grating');
      }
      if (c.bottom < 17 * T - 1) yield* hopTo(c, 22.4, 1);
      yield* go(c, 23.2);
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
      yield* go(c, 33.5);
      yield* until(c, () => waterIn(c), 0, FOREVER, 'Water to come in');
    },
  },
  {
    say: 'Stepping up onto the shelf, out of the way',
    done: (c) => onPost(c),
    *run(c) {
      if (c.bottom > 15 * T + 2) yield* climbUp(c, 35.4, 15);
      yield* until(c, () => onPost(c), 0, FOREVER, 'the stone to land on the post');
    },
  },
  goHome(7),
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Waiting for Earth to push the stone onto the grating',
    done: (c) => !onGallery(c),
    *run(c) {
      yield* until(c, () => !onGallery(c), 0, FOREVER, 'the stone');
    },
  },
  {
    say: 'Jumping up under the stone to wear it',
    done: (c) => hatted(c),
    *run(c) {
      yield* until(c, () => c.player('earth').x > 21 * T && c.player('earth').y > 15.5 * T, 0, FOREVER, 'Earth to get down');
      yield* go(c, stone(c).x / T + 0.45, { tol: 3 });
      yield* jump(c, 0, { hold: 20 });
      yield* wait(c, 4);
    },
  },
  {
    say: 'Weighing the scale with the stone while Earth goes through',
    done: (c) => earthIn(c),
    *run(c) {
      if (c.bottom < 15 * T + 2 && c.tx > 16) {
        yield* hopTo(c, 16.4, -1); // from the right grating up onto the gallery
        yield* go(c, 11.8); // along it and down onto the left grating
      }
      if (c.bottom < 15 * T + 2) yield* hopTo(c, 8.4, -1); // over the pendant, down into the hall
      yield* go(c, 2.5);
      yield* until(c, () => earthIn(c), 0, FOREVER, 'Earth to go through');
    },
  },
  {
    say: 'Carrying the stone in while Earth holds the gate',
    done: (c) => waterIn(c),
    *run(c) {
      yield* until(c, () => gateOpen(c) > 150, 0, FOREVER, 'Earth on the post');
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

/** Earth rides Water to the scale, then jumps off and runs for the gate. */
const waterCarriesEarth = function* (c) {
  yield* go(c, 8.5);
  yield* until(c, () => c.player('earth').y < c.me.y - 20 && c.player('earth').vy === 0, 0, 900, 'Earth aboard');
  yield* go(c, 2.5);
  yield* wait(c, 900);
};
const earthRidesToTheScale = function* (c) {
  yield* go(c, 10.2);
  yield* climbOnto(c, 'water');
  yield* until(c, () => c.ent('scale').s.on === 1 && gateOpen(c) > 180, 0, 900, 'the gate to open');
  yield* leap(c, 6.5);
  yield* go(c, 33.5);
  yield* wait(c, 600);
};

/** Earth props the gate open with his head instead of standing on the post. */
const waterHattedSkipsThePost = function* (c) {
  for (const step of water.slice(0, 3)) if (!step.done(c)) yield* step.run(c);
  yield* until(c, () => c.has('propped'), 0, 1200, 'Earth under the gate');
  yield* go(c, 37.5);
  yield* wait(c, 600);
};
const earthPropsTheGate = function* (c) {
  for (const step of earth.slice(0, 2)) if (!step.done(c)) yield* step.run(c);
  yield* until(c, () => gateOpen(c) > 150, 0, 1200, 'the gate');
  yield* go(c, 24);
  c.flag('propped');
  yield* wait(c, 600);
  yield* go(c, 26);
  yield* wait(c, 600);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['water', 'earth'],
      companions: { water, earth },
      shortcuts: [
        { name: 'Earth rides Water to the scale and runs for the gate', scripts: { water: waterCarriesEarth, earth: earthRidesToTheScale }, maxTicks: 3000 },
        { name: 'Earth props the gate with his head instead of the post', scripts: { water: waterHattedSkipsThePost, earth: earthPropsTheGate }, maxTicks: 4000 },
      ],
    },
  ],
  roles: {
    'water,earth': {
      earth: 'Pushes the stone onto the grating, goes through the gate, holds it from inside.',
      water: 'Wears the stone to the scale, then carries it in for the post.',
    },
  },
};
