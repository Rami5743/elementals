// Borrowed Ice: each player's steps (see docs/SOLUTIONS.md, "Computer partners").
//
// Water walks over her lake to the east bank, up the steps and into the loft, whose gate the
// moored stone holds open, and stands on her freeze pad. On the ice Earth pushes the stone east,
// off its mooring (the loft gate shuts behind Water, and Earth's own gate opens) and on along the
// lake onto the berth, which holds Water's home gate. The push is longer than the ice lasts after
// Water leaves her pad, so she stays on it, shut in, until Earth hops the stone, climbs onto the
// east bank and stands on the post there: the loft gate opens and his own gate shuts. Water walks
// out, the lake thaws behind her (the stone stays moored on the berth), and she wades home. Only
// when she is out of the loft does Earth step off the post, and his gate opens.
import { FOREVER, IN_JUMP, IN_LEFT, IN_RIGHT, PHYSIQUE, TILE, go, goHome, jump, leap, until, wait } from '../../kit.mjs';

const frozen = (c) => c.ent('lake').s.on === 1;
const stoneX = (c) => c.ent('stone').s.x / TILE;
const moored = (c) => c.ent('mooring').s.on === 1;
const berthed = (c) => c.ent('berth').s.on === 1;
const P = (c, el) => c.player(el);
const bottom = (c, el) => P(c, el).y + PHYSIQUE[el].h;
const tx = (c, el) => (P(c, el).x + PHYSIQUE[el].w / 2) / TILE;
/** Standing in the loft (its floor is row 12, east of the gate). */
const inLoft = (c, el) => bottom(c, el) <= 12 * TILE + 1 && tx(c, el) > 34.5;
/** Out of the loft and past its gate, on the way down. */
const outOfLoft = (c, el) => !inLoft(c, el) && (tx(c, el) < 33.6 || bottom(c, el) > 12 * TILE + 1);
const onPost = (c) => c.ent('postE').s.on === 1 || c.ent('postW').s.on === 1;
const onLake = (c, el) => bottom(c, el) >= 17 * TILE - 1 && tx(c, el) > 9.9 && tx(c, el) < 28.1;

/** West of the lake: on the steps, the floor before Water's gate, the landing or the rooms. */
const west = (c) => c.tx < 9.9;

/** From anywhere on the west side down onto the lake (ice, or Water's own water). */
function* westToLake(c) {
  if (!west(c)) return;
  if (c.bottom <= 12 * TILE + 1) yield* leap(c, 8); // off the landing onto step 2
  if (c.bottom > 14 * TILE + 1) yield* leap(c, 8); // from the floor before Water's gate onto step 2
  yield* go(c, 11, { tol: 3 }); // over step 1 and down onto the lake
}

/** From the lake up the west steps (to step 2). */
function* lakeToWest(c) {
  yield* go(c, 10, { tol: 3 });
  yield* leap(c, 9);
  yield* leap(c, 8);
}

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Over the lake and up into the loft',
    done: (c) => inLoft(c, 'water') || berthed(c),
    *run(c) {
      yield* westToLake(c);
      if (c.bottom >= 17 * TILE - 1) {
        yield* go(c, 27, { tol: 3 }); // over the water, which is her floor
        yield* leap(c, 28); // up onto the east bank
      }
      if (c.bottom >= 16 * TILE - 1) { yield* go(c, 29, { tol: 4 }); yield* leap(c, 30); }
      if (c.bottom >= 15 * TILE - 1) yield* leap(c, 31);
      if (c.bottom >= 14 * TILE - 1) yield* leap(c, 32);
      yield* until(c, () => c.ent('loftgate').s.open >= 90, 0, FOREVER);
      yield* go(c, 35, { tol: 3 });
    },
  },
  {
    say: 'Taking my gem in the loft',
    done: (c) => c.ent('gem_water').s.gone === 1,
    *run(c) {
      yield* go(c, 36, { tol: 3 });
      yield* jump(c, 0, { hold: 12 });
    },
  },
  {
    say: 'On my pad: the lake is ice while I stand here',
    done: (c) => berthed(c) && (onPost(c) || outOfLoft(c, 'water')),
    *run(c) {
      yield* go(c, 38, { tol: 3 });
      yield* until(c, () => berthed(c) && onPost(c), 0, FOREVER);
    },
  },
  {
    say: 'Out of the loft while Earth holds the gate',
    done: (c) => outOfLoft(c, 'water'),
    *run(c) {
      yield* until(c, () => c.ent('loftgate').s.open >= 90, 0, FOREVER);
      yield* go(c, 32, { tol: 3 });
    },
  },
  {
    say: 'Down the steps and over the lake, home',
    done: (c) => c.tx < 7.6 && c.bottom >= 16 * TILE - 1,
    *run(c) {
      if (c.tx > 28.5) {
        if (c.bottom <= 12 * TILE + 1) yield* leap(c, 31);
        if (c.bottom <= 14 * TILE + 1) yield* leap(c, 30);
        if (c.bottom <= 15 * TILE + 1) yield* leap(c, 27); // over the post, onto the water
      }
      if (c.tx > 9.9) yield* lakeToWest(c);
      yield* go(c, 7, { tol: 3 }); // down off step 2 to the floor before my gate
    },
  },
  {
    say: 'Waiting for my gate',
    done: (c) => c.ent('homegate').s.open >= 90,
    *run(c) { yield* until(c, () => c.ent('homegate').s.open >= 90, 0, FOREVER); },
  },
  goHome(2),
];

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Waiting for the ice',
    done: (c) => frozen(c) || berthed(c),
    *run(c) { yield* until(c, () => frozen(c), 0, FOREVER); },
  },
  {
    say: 'Pushing the stone along the ice onto the berth',
    done: (c) => berthed(c) && stoneX(c) >= 24.9,
    *run(c) {
      yield* westToLake(c);
      yield* until(c, () => stoneX(c) >= 24.95 || !frozen(c), IN_RIGHT, 900, 'the stone on the berth');
    },
  },
  {
    say: 'Back over the ice to the post on the west landing',
    done: (c) => c.ent('postW').s.on === 1 || (c.tx < 7.6 && c.bottom <= 12 * TILE + 1),
    *run(c) {
      if (!west(c)) {
        yield* until(c, () => frozen(c), 0, FOREVER);
        yield* lakeToWest(c);
      }
      if (c.bottom > 12 * TILE + 1) yield* leap(c, 7); // from step 2 up onto the landing
      yield* go(c, 7, { tol: 3 });
    },
  },
  {
    say: 'Holding the post until Water is out of the loft',
    done: (c) => outOfLoft(c, 'water') && P(c, 'water').grounded === 1 && tx(c, 'water') < 31,
    *run(c) {
      yield* go(c, 7, { tol: 3 });
      yield* until(c, () => outOfLoft(c, 'water') && P(c, 'water').grounded === 1 && tx(c, 'water') < 31, 0, FOREVER);
    },
  },
  {
    say: 'Off the post: my gate opens',
    done: (c) => c.tx < 3.6,
    *run(c) {
      yield* go(c, 5, { tol: 3 });
      yield* until(c, () => c.ent('earthgate').s.open >= 90, 0, 300, 'my gate');
      yield* go(c, 3, { tol: 3 });
    },
  },
  {
    say: 'Taking my gem at the back of my room',
    done: (c) => c.ent('gem_earth').s.gone === 1,
    *run(c) { yield* go(c, 1, { tol: 3 }); },
  },
  goHome(2),
];

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['water', 'earth'],
      companions: { water, earth },
      shortcuts: [],
    },
  ],
  roles: {
    'water,earth': {
      water: 'Makes the ice from her pad in the loft, and stays on it, shut in, for the whole push; walks on her own lake.',
      earth: 'The only one who can push the stone, and the only weight that can stand in for it on the bank post to let Water out.',
    },
  },
};
