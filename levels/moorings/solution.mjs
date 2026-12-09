// Moorings: each player's steps (see docs/SOLUTIONS.md, "Computer partners").
//
// Air crosses the thawed lake by the shelf and spins the rotor, which drops the stone into the
// lake beside the shelf. Water wades out, climbs the stone and reaches her freeze pad. On the ice
// Fire melts the floe and Earth pushes the stone to the mark under the shelf, where it holds the
// exit gate. Off the ice, Earth is Fire's step up to the gallery and Water, leaving her pad, is
// Earth's. The thaw moors the stone on the mark for good.
import { FOREVER, IN_JUMP, IN_RIGHT, PHYSIQUE, TILE, climbOnto, go, goHome, jump, leap, until } from '../../kit.mjs';

const frozen = (c) => c.ent('lake').s.on === 1;
const stone = (c) => c.ent('stone').s;
const stoneIn = (c) => stone(c).y >= 17 * TILE; // fallen off the bridge into the lake
const marked = (c) => c.ent('mark').s.on === 1;
const P = (c, el) => c.player(el);
const bottom = (c, el) => P(c, el).y + PHYSIQUE[el].h;
const tx = (c, el) => (P(c, el).x + PHYSIQUE[el].w / 2) / TILE;
/** On the gallery (or past the gate). */
const up = (c, el) => bottom(c, el) <= 16 * TILE + 1 && tx(c, el) >= 27.6;
/** Off the lake: up, or on the rock floor east of it. */
const offLake = (c, el) => up(c, el) || (tx(c, el) >= 22.3 && bottom(c, el) >= 19 * TILE - 1);
const onShelf = (c) => c.me.grounded === 1 && c.bottom <= 16 * TILE + 1 && c.tx < 24;

/** From a partner's head: straight up, and only steer onto the gallery once above its edge. */
function* upOntoGallery(c) {
  for (let t = 0; t < 120; t++) {
    const above = c.bottom < 16 * TILE - 2;
    yield (t < 20 ? IN_JUMP : 0) | (above || t > 30 ? IN_RIGHT : 0);
    if (t > 4 && c.me.grounded === 1) break;
  }
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 120, 'landing on the gallery');
  if (!up(c, c.me.element)) throw new Error(`${c.me.element} did not make the gallery`);
}

/** Over the curb onto the lake (ice, or Water's own water). */
function* overCurb(c) {
  if (c.tx >= 5.6) return;
  yield* go(c, 4, { tol: 4 });
  yield* jump(c, 1, { hold: 12 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing past the curb');
}

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Over the lake by the shelf, to spin the rotor',
    done: (c) => c.ent('bridge').s.on === 1,
    *run(c) {
      if (!onShelf(c)) {
        yield* go(c, 4, { tol: 4 });
        yield* leap(c, 5); // onto the curb
        yield* leap(c, 11); // and over the lake onto the shelf
      }
      yield* until(c, () => c.ent('bridge').s.on === 1, IN_RIGHT, 600, 'the rotor');
    },
  },
  {
    say: 'Across to the gallery',
    done: (c) => up(c, 'air'),
    *run(c) {
      yield* go(c, 23, { tol: 6 });
      yield* leap(c, 29);
    },
  },
  goHome(37),
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Waiting for the stone to fall',
    done: (c) => stoneIn(c),
    *run(c) { yield* until(c, () => stoneIn(c), 0, FOREVER); },
  },
  {
    say: 'Up the stone to my freeze pad',
    done: (c) => frozen(c) && onShelf(c),
    *run(c) {
      if (!onShelf(c)) {
        yield* overCurb(c);
        yield* go(c, 8, { tol: 4 });
        yield* leap(c, 9);
        yield* leap(c, 11);
      }
      yield* go(c, 11, { tol: 3 });
    },
  },
  {
    say: 'Keeping the lake frozen while you are on it',
    done: (c) => offLake(c, 'fire') && offLake(c, 'earth') && marked(c),
    *run(c) {
      yield* until(c, () => offLake(c, 'fire') && offLake(c, 'earth') && marked(c), 0, FOREVER);
    },
  },
  {
    say: "Being Earth's step up",
    done: (c) => up(c, 'earth'),
    *run(c) {
      yield* go(c, 27, { tol: 3 });
      yield* until(c, () => up(c, 'earth'), 0, FOREVER);
    },
  },
  goHome(37),
];

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Out on the ice to melt the floe',
    done: (c) => c.ent('floe').s.gone === 1,
    *run(c) {
      yield* until(c, () => frozen(c), 0, FOREVER);
      yield* overCurb(c);
      yield* go(c, 13, { tol: 4 });
      yield* until(c, () => c.ent('floe').s.gone === 1, IN_RIGHT, 600, 'the floe to melt');
    },
  },
  {
    say: "Up to the gallery from Earth's head",
    done: (c) => up(c, 'fire'),
    *run(c) {
      yield* go(c, 26, { tol: 4 });
      yield* until(c, () => Math.abs(tx(c, "earth") - 27.5) < 0.3 && P(c, 'earth').grounded === 1, 0, FOREVER);
      yield* climbOnto(c, 'earth');
      yield* upOntoGallery(c);
    },
  },
  goHome(33),
];

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Pushing the stone onto the mark',
    done: (c) => marked(c) && stone(c).y >= 17 * TILE,
    *run(c) {
      yield* until(c, () => frozen(c) && stoneIn(c) && c.ent('floe').s.gone === 1 && tx(c, 'fire') > 19, 0, FOREVER);
      yield* overCurb(c);
      yield* go(c, 8, { tol: 3 });
      yield* until(c, () => stone(c).x >= 16.95 * TILE, IN_RIGHT, 900, 'the stone onto the mark');
    },
  },
  {
    say: "Fire's step up",
    done: (c) => up(c, 'fire'),
    *run(c) {
      yield* go(c, 27, { tol: 3 });
      yield* until(c, () => up(c, 'fire'), 0, FOREVER);
    },
  },
  {
    say: "Up from Water's head",
    done: (c) => up(c, 'earth'),
    *run(c) {
      yield* go(c, 25, { tol: 4 });
      yield* until(c, () => Math.abs(tx(c, "water") - 27.5) < 0.3 && P(c, 'water').grounded === 1, 0, FOREVER);
      yield* climbOnto(c, 'water');
      yield* upOntoGallery(c);
    },
  },
  goHome(35),
];

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      companions: { fire, water, earth, air },
      shortcuts: [],
    },
  ],
};
