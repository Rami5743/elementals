// Moorings: each player's steps (see docs/SOLUTIONS.md, "Computer partners").
//
// Air crosses the thawed lake by the shelf and throws the lever, which drops the stone into the
// lake beside the shelf. Water wades out, climbs the stone and reaches her freeze pad. On the ice
// Fire melts the floe and Earth pushes the stone to the mark under the shelf, where it holds the
// exit gate. Off the ice, Earth is Fire's step up to the gallery and Water, leaving her pad, is
// Earth's. The thaw moors the stone on the mark for good.
import { FOREVER, IN_JUMP, IN_LEFT, IN_RIGHT, PHYSIQUE, TILE, climbOnto, go, goHome, interact, jump, leap, until } from '../../kit.mjs';

const frozen = (c) => c.ent('lake').s.on === 1;
const stone = (c) => c.ent('stone').s;
const stoneIn = (c) => stone(c).y >= 17 * TILE; // fallen off the bridge into the lake
const marked = (c) => c.ent('mark').s.on === 1;
const P = (c, el) => c.player(el);
const bottom = (c, el) => P(c, el).y + PHYSIQUE[el].h;
const tx = (c, el) => (P(c, el).x + PHYSIQUE[el].w / 2) / TILE;
/** On the gallery (or past the gate). */
const up = (c, el) => bottom(c, el) <= 16 * TILE + 1 && tx(c, el) >= 27;
/** Off the lake: up, or on the rock floor east of it. */
const offLake = (c, el) => up(c, el) || (tx(c, el) >= 22.3 && bottom(c, el) >= 19 * TILE - 1);
const onShelf = (c) => c.me.grounded === 1 && c.bottom <= 16 * TILE + 1 && c.tx < 24;

/** From a partner's head: straight up through the grating at the gallery's lip, then onto it. */
function* upOntoGallery(c) {
  const w = PHYSIQUE[c.me.element].w;
  // let go of jump (it is edge-triggered) and shuffle left until wholly under the grating
  for (let t = 0; t < 4 || (c.me.x + w > 28 * TILE - 2 && t < 40); t++) yield c.me.x + w > 28 * TILE - 2 ? IN_LEFT : 0;
  for (let t = 0; t < 3; t++) yield 0;
  for (let t = 0; t < 90; t++) {
    yield t < 20 ? IN_JUMP : 0;
    if (t > 4 && c.me.grounded === 1) break;
  }
  if (c.bottom > 16 * TILE + 1) throw new Error(`${c.me.element} did not make the grating`);
  yield* go(c, 29, { tol: 6 });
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
    say: 'Over the lake by the shelf, to throw the lever',
    done: (c) => c.ent('bridge').s.on === 1,
    *run(c) {
      if (!onShelf(c)) {
        yield* go(c, 4, { tol: 4 });
        yield* leap(c, 5); // onto the curb
        yield* leap(c, 11); // and over the lake onto the shelf
      }
      yield* go(c, 22, { tol: 4 });
      yield* interact(c); // the lever
      yield* until(c, () => c.ent('bridge').s.on === 1, 0, 60, 'the bridge to open');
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
  {
    say: 'Taking my gem over the gallery',
    done: (c) => c.ent('gem_air').s.gone === 1,
    *run(c) {
      yield* go(c, 29, { tol: 4 });
      yield* jump(c, 0, { hold: 20 });
    },
  },
  goHome(37),
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Waiting for the stone to fall',
    done: (c) => stoneIn(c) || marked(c),
    *run(c) { yield* until(c, () => stoneIn(c), 0, FOREVER); },
  },
  {
    say: 'Up the stone to my freeze pad',
    done: (c) => (frozen(c) && onShelf(c)) || (marked(c) && stone(c).y >= 17 * TILE),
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
    say: 'Taking my gem over the shelf (the ice outlasts me by fifteen seconds)',
    done: (c) => c.ent('gem_water').s.gone === 1,
    *run(c) {
      yield* go(c, 15, { tol: 4 });
      yield* jump(c, 0, { hold: 20 });
      yield* go(c, 11, { tol: 3 });
    },
  },
  {
    say: 'Keeping the lake frozen while you are on it',
    done: (c) => offLake(c, 'fire') && offLake(c, 'earth') && marked(c),
    *run(c) {
      if (!onShelf(c) || Math.abs(c.tx - 11.5) > 0.4) yield* go(c, 11, { tol: 3 });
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
    say: 'Taking my gem through the shelf',
    done: (c) => c.ent('gem_fire').s.gone === 1,
    *run(c) {
      yield* go(c, 21, { tol: 4 });
      yield* jump(c, 0, { hold: 20 });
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
      if (c.ent('gem_earth').s.gone !== 1) {
        if (stone(c).x < 10.5 * TILE) {
          yield* go(c, 8, { tol: 3 });
          yield* until(c, () => stone(c).x >= 11 * TILE, IN_RIGHT, 300, 'the stone off the drop');
        }
        yield* go(c, 9, { tol: 4 });
        yield* jump(c, 0, { hold: 20 }); // my gem, where the stone fell
      }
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

// ---- Shortcuts that must fail -------------------------------------------------------------
const waitT = (c, pred) => until(c, pred, 0, 6000, 'a partner');
const earthOn = (c, x) => Math.abs(tx(c, 'earth') - x) < 0.4;

/** 1. Earth stands on the mark himself (the stone stays where it fell) while Fire waits in the
 *  gateway to hold the gate on his head; then Earth leaves the mark and climbs up behind him. */
const holdAir = function* (c) {
  yield* go(c, 4, { tol: 4 }); yield* leap(c, 5); yield* leap(c, 11);
  yield* go(c, 22, { tol: 4 }); yield* interact(c);
  yield* until(c, () => c.ent('bridge').s.on === 1, 0, 60, 'the bridge to open');
  yield* go(c, 23, { tol: 6 }); yield* leap(c, 29);
  yield* waitT(c, () => c.ent('gate').s.open >= 90);
  yield* goHome(37).run(c);
};
const holdWater = function* (c) {
  yield* waitT(c, () => stoneIn(c));
  yield* overCurb(c); yield* go(c, 8, { tol: 4 }); yield* leap(c, 9); yield* leap(c, 11);
  yield* go(c, 11, { tol: 3 });
  yield* waitT(c, () => earthOn(c, 17.5));
  yield* go(c, 27, { tol: 3 });
  yield* waitT(c, () => up(c, 'earth'));
  yield* goHome(37).run(c);
};
const holdEarth = function* (c) {
  yield* waitT(c, () => frozen(c) && c.ent('floe').s.gone === 1);
  yield* overCurb(c);
  yield* go(c, 8, { tol: 3 });
  yield* leap(c, 10); // over the stone, leaving it where it fell
  yield* go(c, 17, { tol: 3 }); // on the mark: the gate opens for as long as he stands there
  yield* waitT(c, () => Math.abs(tx(c, 'fire') - 30.5) < 0.4 && P(c, 'fire').grounded === 1);
  yield* go(c, 25, { tol: 4 });
  yield* waitT(c, () => Math.abs(tx(c, 'water') - 27.5) < 0.3 && P(c, 'water').grounded === 1);
  yield* climbOnto(c, 'water'); yield* upOntoGallery(c);
  yield* goHome(35).run(c);
};
const holdFire = function* (c) {
  yield* waitT(c, () => frozen(c));
  yield* overCurb(c); yield* go(c, 13, { tol: 4 });
  yield* until(c, () => c.ent('floe').s.gone === 1, IN_RIGHT, 600, 'the floe');
  yield* go(c, 25, { tol: 4 });
  yield* waitT(c, () => Math.abs(tx(c, 'water') - 27.5) < 0.3 && P(c, 'water').grounded === 1);
  yield* climbOnto(c, 'water'); yield* upOntoGallery(c);
  yield* waitT(c, () => c.ent('gate').s.open >= 90);
  yield* go(c, 30, { tol: 3 }); // stand in the gateway
  yield* waitT(c, () => up(c, 'earth'));
  yield* goHome(33).run(c);
};

/** 2. The stone is pushed on to the foot of the gallery as everybody's step; the gate stays shut. */
const stepEarth = function* (c) {
  yield* waitT(c, () => frozen(c) && c.ent('floe').s.gone === 1 && tx(c, 'fire') > 28);
  yield* overCurb(c); yield* go(c, 8, { tol: 3 });
  yield* until(c, () => stone(c).x >= 26.95 * TILE, IN_RIGHT, 1500, 'the stone to the gallery foot');
  yield* waitT(c, () => up(c, 'fire'));
  yield* leap(c, 27); // onto the stone
  yield* upOntoGallery(c);
  yield* goHome(35).run(c);
};
const stepFire = function* (c) {
  yield* waitT(c, () => frozen(c));
  yield* overCurb(c); yield* go(c, 13, { tol: 4 });
  yield* until(c, () => c.ent('floe').s.gone === 1, IN_RIGHT, 600, 'the floe');
  yield* go(c, 32, { tol: 4 }); // out of the stone's way, into the corridor
  yield* waitT(c, () => stone(c).x >= 26.9 * TILE && tx(c, 'earth') < 26.9);
  yield* go(c, 28, { tol: 4 });
  yield* leap(c, 27); // onto the stone
  yield* upOntoGallery(c);
  yield* goHome(33).run(c);
};
const stepWater = function* (c) {
  yield* waitT(c, () => stoneIn(c));
  yield* overCurb(c); yield* go(c, 8, { tol: 4 }); yield* leap(c, 9); yield* leap(c, 11);
  yield* go(c, 11, { tol: 3 });
  yield* waitT(c, () => up(c, 'fire') && up(c, 'earth'));
  yield* goHome(37).run(c);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      companions: { fire, water, earth, air },
      shortcuts: [
        { name: 'Earth holds the mark himself and Fire holds the gate on his head', scripts: { fire: holdFire, water: holdWater, earth: holdEarth, air: holdAir } },
        { name: 'The stone is pushed on to the foot of the gallery as a step', scripts: { fire: stepFire, water: stepWater, earth: stepEarth, air: holdAir } },
      ],
    },
  ],
};
