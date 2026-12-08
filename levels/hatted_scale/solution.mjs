// Hatted Scale: the solution as each player's steps (see docs/SOLUTIONS.md).
//
// Positions: go(c, x) walks until the centre is at the middle of tile x (x + 0.5 tiles);
// c.tx is the centre in tiles.
import { FOREVER, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, goHome, jump, until, wait } from '../../kit.mjs';

const T = TILE;
const stone = (c) => c.ent('stone').s;
const gateOpen = (c) => c.ent('gate').s.open;
/** The stone still lies in the attic, where it starts. */
export const onGallery = (c) => stone(c).y < 13.5 * T && stone(c).x > 3.5 * T && stone(c).x < 14 * T - 2;
/** This player is in the cellar under the well's grating. */
export const inCellar = (c) => c.bottom > 19.5 * T && c.tx > 13.8 && c.tx < 17;
/** This player is in the pit under the trapdoor. */
export const inPit = (c) => c.bottom > 18.5 * T && c.tx > 17.8 && c.tx < 23;
/** The stone rides on Water's head. */
export const hatted = (c) => {
  const w = c.player('water');
  const d = c.ent('stone').def;
  return Math.abs(stone(c).x + d.w / 2 - (w.x + 11)) < 26 && Math.abs(stone(c).y + d.h - w.y) < 6;
};
/** The stone has been scraped off onto the post inside. */
export const onPost = (c) => stone(c).x > 31.5 * T && stone(c).x < 33 * T && stone(c).y > 15.5 * T;
/** Water stands on the floor under the attic's ledge, as a ladder. */
export const waterAtLadder = (c) => { const w = c.player('water'); return w.grounded === 1 && w.x > 2.7 * T && w.x < 3.4 * T; };
export const earthIn = (c) => c.player('earth').x > 26.5 * T;
export const waterIn = (c) => c.player('water').x > 27 * T;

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
/** Out of the well onto the floor at x 17, from its grating, the stone or the cellar. */
export function* outOfTheWell(c) {
  if (inCellar(c)) {
    // up through the grating where the stone is not
    yield* go(c, stone(c).x < 15 * T ? 15.6 : 13.8, { tol: 4 });
    yield* wait(c, 2);
    yield* jump(c, 0);
    yield* wait(c, 2);
  }
  if (c.bottom > 17 * T + 2 && c.tx > 13.5 && c.tx < 17.2) yield* climbUp(c, 17.6, 17);
}
/** Out of the well to the left, onto the floor under the attic: a low hop (the roof is two tiles up there). */
export function* outOfTheWellLeft(c) {
  if (inCellar(c)) {
    yield* go(c, stone(c).x < 15 * T ? 15.6 : 13.8, { tol: 4 });
    yield* wait(c, 2);
    yield* jump(c, 0);
    yield* wait(c, 2);
  }
  if (c.bottom > 17 * T + 2 && c.tx > 13.5 && c.tx < 17.2) {
    yield* wait(c, 2);
    for (let i = 0; i < 90; i++) {
      yield IN_LEFT | (i < 8 ? IN_JUMP : 0);
      if (i > 4 && c.me.grounded === 1) break;
    }
  }
}
/** Earth, from the attic or anywhere left of the gate, to the floor at x 23-24 beside the gate. */
export function* earthToTheGate(c) {
  if (c.bottom <= 14 * T + 2) {
    // off the attic's right end, down into the well after the stone
    yield* until(c, () => c.bottom > 14 * T + 8, IN_RIGHT, 600, 'Earth to step off the attic');
    yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 90, 'Earth to land');
  }
  yield* outOfTheWell(c);
  if (c.tx < 22.5 && !inPit(c)) {
    // onto the trapdoor, which drops him into the pit
    yield* until(c, () => inPit(c) && c.me.grounded === 1, IN_RIGHT, 300, 'Earth to fall through the trapdoor');
  }
  if (inPit(c)) {
    yield* go(c, 21.2, { tol: 4 });
    yield* hopTo(c, 22.4, 1); // onto the step
    yield* go(c, 22, { tol: 3 });
    yield* jump(c, 0); // and up through the grating into the hall
  }
  yield* go(c, 23.6, { tol: 4 });
}
/** Water, from the well, the cellar or the floor left of the trapdoor, onto the trapdoor under the scale. */
export function* waterToScale(c) {
  yield* outOfTheWell(c);
  if (inPit(c)) {
    yield* go(c, 21.2, { tol: 4 });
    yield* hopTo(c, 22.4, 1);
    yield* go(c, 22, { tol: 3 });
    yield* jump(c, 0);
  }
  yield* go(c, 19.5, { tol: 3 });
}
/** Water, from the well's floor, down into the cellar and up under the stone so that it lands on her head. */
export function* waterPutsTheStoneOn(c) {
  if (!inCellar(c)) {
    yield* go(c, stone(c).x < 15 * T ? 15.6 : 13.8, { tol: 4 });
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
    say: 'Climbing onto Water\'s head and up into the attic',
    done: (c) => c.bottom <= 14 * T + 2 || !onGallery(c),
    *run(c) {
      yield* outOfTheWellLeft(c);
      if (c.tx > 2.6) yield* go(c, 1.8, { tol: 4 });
      yield* until(c, () => waterAtLadder(c), 0, FOREVER, 'Water under the attic\'s ledge');
      if (c.bottom > 16.5 * T) yield* climbUp(c, 3.45, 16); // onto Water's head
      yield* climbUp(c, 4.6, 14); // onto the ledge
    },
  },
  {
    say: 'Pushing the stone along the attic and off its end',
    done: (c) => !onGallery(c),
    *run(c) {
      yield* until(c, () => !onGallery(c), IN_RIGHT, 900, 'the stone to fall into the well');
    },
  },
  {
    say: 'Going round to the gate, through the well and the trapdoor',
    done: (c) => c.bottom >= 17 * T - 1 && c.tx > 23.2,
    *run(c) {
      yield* earthToTheGate(c);
    },
  },
  {
    say: 'Jumping for the gem by the gate',
    done: (c) => c.ent('gem_earth').s.gone === 1 || earthIn(c),
    *run(c) {
      yield* go(c, 23, { tol: 3 });
      yield* jump(c, 0);
      yield* go(c, 23.6, { tol: 4 });
    },
  },
  {
    say: 'Going through the gate while the stone weighs the scale',
    done: (c) => earthIn(c),
    *run(c) {
      yield* until(c, () => gateOpen(c) > 150, 0, FOREVER, 'the gate to open');
      yield* go(c, 28);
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
  {
    say: 'Letting Water out through my door before going in',
    done: (c) => c.player('water').x < 33 * T,
    *run(c) {
      yield* until(c, () => c.player('water').x < 33 * T, 0, FOREVER, 'Water to come back over the shelf');
    },
  },
  goHome(36),
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Standing under the attic\'s ledge as Earth\'s ladder',
    done: (c) => c.player('earth').y < 13.5 * T || !onGallery(c),
    *run(c) {
      yield* outOfTheWellLeft(c);
      yield* until(c, () => c.player('earth').x < 2.6 * T, 0, FOREVER, 'Earth to get past');
      yield* go(c, 2.6, { tol: 3 });
      yield* until(c, () => c.player('earth').y < 13.5 * T, 0, FOREVER, 'Earth to climb into the attic');
    },
  },
  {
    say: 'Jumping up under the stone to wear it',
    done: (c) => hatted(c),
    *run(c) {
      if (c.tx < 12) yield* go(c, 12.3);
      yield* until(c, () => !onGallery(c) && c.player('earth').x > 17 * T && c.player('earth').y + 30 <= 17 * T + 1, 0, FOREVER, 'the stone, and Earth out of the well');
      yield* waterPutsTheStoneOn(c);
    },
  },
  {
    say: 'Weighing the scale with the stone while Earth goes through',
    done: (c) => earthIn(c),
    *run(c) {
      yield* until(c, () => c.player('earth').x > 22.5 * T || c.player('earth').x < 17 * T, 0, FOREVER, 'Earth off the trapdoor');
      yield* waterToScale(c);
      yield* until(c, () => earthIn(c), 0, FOREVER, 'Earth to go through');
    },
  },
  {
    say: 'Carrying the stone in while Earth holds the gate',
    done: (c) => waterIn(c),
    *run(c) {
      yield* until(c, () => gateOpen(c) > 150, 0, FOREVER, 'Earth on the post');
      if (c.ent('gem_water').s.gone !== 1 && c.tx < 22.5) {
        yield* go(c, 19.6, { tol: 3 });
        yield* jump(c, -1, { steerUntil: 18.4 }); // up for the gem over the trapdoor
      }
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
  {
    say: 'Walking under the shelf, which scrapes the stone off onto the post',
    done: (c) => onPost(c),
    *run(c) {
      yield* go(c, 37.95, { tol: 2 });
    },
  },
  {
    say: 'Back over the shelf and out through Earth\'s door, which the stone holds open',
    done: (c) => c.tx < 31.5,
    *run(c) {
      if (c.tx > 32.5 && c.bottom > 16 * T) {
        // the stone now blocks the way back under the shelf: on to its far end and up onto it
        yield* go(c, 37.95, { tol: 2 }); // clear of the shelf's end, against the wall
        yield* climbUp(c, 37.3, 15);
      }
      yield* go(c, 31);
    },
  },
  {
    say: 'Out of the gate and all the way home',
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      if (c.tx > 17.2) yield* go(c, 16.6);
      if (c.tx > 13.5 && c.tx < 17.2) {
        yield* go(c, 15, { tol: 4 }); // down into the well
        yield* outOfTheWellLeft(c);
      }
      yield* go(c, 1);
    },
  },
];

// ---------- shortcuts that must fail ----------

/** The obvious plan: Earth rides Water out to the scale, then jumps off and runs for the gate. */
const waterCarriesEarth = function* (c) {
  yield* go(c, 15, { tol: 4 }); // into the well and out of it, beside the trapdoor
  yield* outOfTheWell(c);
  yield* go(c, 17, { tol: 3 });
  yield* until(c, () => c.has('aboard'), 0, 1500, 'Earth aboard');
  yield* go(c, 19.5, { tol: 3 });
  yield* wait(c, 2000);
};
const earthRidesToTheScale = function* (c) {
  yield* until(c, () => c.player('water').x > 16.8 * T && c.player('water').grounded === 1, 0, 1500, 'Water beside the trapdoor');
  yield* go(c, 16.1, { tol: 3 }); // down into the well beside her
  yield* climbUp(c, 17.45, 16); // onto her head
  c.flag('aboard');
  yield* until(c, () => gateOpen(c) > 180, 0, 900, 'the gate to open');
  yield* hopTo(c, 24, 1); // off her head towards the gate
  yield* earthToTheGate(c);
  yield* go(c, 31.85);
  yield* wait(c, 1200);
};

/** Earth leaps at the scale from the rim beside the trapdoor, again and again, while Water waits at the gate. */
const waterWaitsAtTheGate = function* (c) {
  if (!water[0].done(c)) yield* water[0].run(c);
  yield* go(c, 12.3);
  yield* until(c, () => !onGallery(c) && c.player('earth').x > 17 * T, 0, 1500, 'the stone in the well');
  yield* waterPutsTheStoneOn(c);
  yield* outOfTheWell(c);
  yield* go(c, 24.2, { tol: 4 });
  yield* until(c, () => gateOpen(c) > 40, 0, 4000, 'the gate to open');
  yield* go(c, 29.5);
  yield* wait(c, 600);
};
const earthLeapsAtTheScale = function* (c) {
  for (const step of earth.slice(0, 2)) if (!step.done(c)) yield* step.run(c);
  for (let n = 0; n < 1; n++) {
    if (c.bottom <= 14 * T + 2) {
      yield* until(c, () => c.bottom > 14 * T + 8, IN_RIGHT, 600, 'Earth to step off the attic');
      yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 90, 'Earth to land');
    }
    yield* outOfTheWell(c);
    if (inPit(c)) { // round through the pit and back over the hole to the rim
      yield* go(c, 21.2, { tol: 4 });
      yield* hopTo(c, 22.4, 1);
      yield* go(c, 22, { tol: 3 });
      yield* jump(c, 0);
    }
    yield* go(c, 17, { tol: 4 });
    if (n === 0) yield* until(c, () => c.player('water').x > 23 * T, 0, 1500, 'Water at the gate');
    yield* hopTo(c, 19.6, 1); // up into the scale, and down onto the trapdoor
    yield* wait(c, 40);
  }
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['water', 'earth'],
      companions: { water, earth },
      shortcuts: [
        { name: 'Earth rides Water to the scale and runs for the gate', scripts: { water: waterCarriesEarth, earth: earthRidesToTheScale }, maxTicks: 5000 },
        { name: 'Earth leaps at the scale from the rim while Water waits at the gate', scripts: { water: waterWaitsAtTheGate, earth: earthLeapsAtTheScale }, maxTicks: 6000 },
      ],
    },
  ],
  roles: {
    'water,earth': {
      earth: 'Climbs into the attic on Water\'s head, pushes the stone into the well, goes round through the trapdoor, holds the gate from inside.',
      water: 'Is the ladder, wears the stone to the scale, then carries it in and leaves it on the post.',
    },
  },
};
