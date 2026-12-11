// Shoulder Round: each player's steps (docs/SOLUTIONS.md, "Computer partners").
// Every key hangs a body high over a liquid that is not its owner's, so the shoulders go round a
// ring: Water carries Earth to the scale, Fire carries Water to the pad, Earth carries Fire to the
// torch. Whoever a pair leaves free walks through what that pair opens.
import { FOREVER, IN_DOWN, IN_LEFT, IN_RIGHT, TILE, climbOnto, go, goHome, leap, toFloor, until, wait } from '../../kit.mjs';

const T = TILE;
const P = (c, el) => c.player(el);
const WID = { fire: 22, water: 22, earth: 26 };
const cx = (c, el) => (P(c, el).x + WID[el] / 2) / T;
const feet = (c, el) => P(c, el).y + 30;
const grounded = (c, el) => P(c, el).grounded === 1;
const onHead = (c, top, under) => Math.abs(cx(c, top) - cx(c, under)) < 0.8 && Math.abs(feet(c, top) - P(c, under).y) < 4;
const frozen = (c) => c.ent('ford').s.on === 1;
const lit = (c) => c.ent('torch').s.on === 1;
// past the middle block: in the far hall
const far = (c, el) => cx(c, el) > 18.7;
// standing on the floor whose top is at row r
const onRow = (c, el, r) => grounded(c, el) && Math.abs(feet(c, el) - r * T) < 3;
const atTop = (c, el) => far(c, el) && feet(c, el) <= 9 * T + 2;

/** Straight up the stack of ledges at x21-22 in the far hall, to the top floor (row 9). */
function* climbToTop(c) {
  const el = c.me.element;
  if (atTop(c, el)) return;
  if (feet(c, el) > 13 * T + 2) yield* go(c, 21.5, { tol: 4 });
  for (let n = 0; n < 6 && !atTop(c, el); n++) {
    yield* go(c, 21.5, { tol: 4 });
    yield* leap(c, 21.5);
    yield* until(c, () => c.me.grounded === 1, 0, 120, el + ' landing on a ledge');
  }
  if (!atTop(c, el)) throw new Error(el + ' could not climb to the top');
}

/** From the ground of the far hall up onto the walkway by the mud bay (row 13). */
function* climbToWalkway(c) {
  const el = c.me.element;
  for (let n = 0; n < 4 && !onRow(c, el, 13); n++) {
    yield* go(c, 21.5, { tol: 4 });
    yield* leap(c, 21.5);
    yield* until(c, () => c.me.grounded === 1, 0, 120, el + ' landing on a ledge');
  }
  if (!onRow(c, el, 13)) throw new Error(el + ' could not climb to the walkway');
}

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Up by the lava road, waiting for the door',
    done: (c) => far(c, 'fire'),
    *run(c) {
      if (feet(c, 'fire') > 15 * T + 2) { yield* go(c, 8); yield* leap(c, 9.5); }
      if (feet(c, 'fire') > 13 * T + 2) { yield* leap(c, 11.5); }
      yield* until(c, () => c.ent('door').s.open >= 30, 0, FOREVER, 'the scale to open the door');
      yield* go(c, 19.5);
    },
  },
  {
    say: 'Carrying Water through the lava to her freeze pad',
    undoable: true,
    done: (c) => far(c, 'earth') || (frozen(c) && !onHead(c, 'water', 'fire') && cx(c, 'fire') < 24.9),
    *run(c) {
      if (feet(c, 'fire') < 17 * T - 2) { yield* go(c, 21.5); yield* toFloor(c, 17); }
      yield* go(c, 24);
      yield* until(c, () => onHead(c, 'water', 'fire') && grounded(c, 'water'), 0, FOREVER, 'Water to climb on');
      yield* go(c, 27);
      yield* until(c, () => frozen(c), 0, 120, 'the ford to freeze');
      yield* go(c, 24);
      yield* until(c, () => !onHead(c, 'water', 'fire'), 0, FOREVER, 'Water to step off');
    },
  },
  {
    say: 'Riding Earth through the mud to my torch',
    done: (c) => lit(c) && !onHead(c, 'fire', 'earth') && cx(c, 'fire') < 24.9,
    *run(c) {
      yield* until(c, () => onRow(c, 'earth', 13) && cx(c, 'earth') > 23.8, 0, FOREVER, 'Earth at the mud bay');
      if (!onHead(c, 'fire', 'earth')) {
        yield* climbToWalkway(c);
        yield* climbOnto(c, 'earth', -1);
      }
      yield* until(c, () => lit(c), 0, FOREVER, 'the torch');
      yield* until(c, () => grounded(c, 'earth') && cx(c, 'earth') < 24.9, 0, FOREVER, 'Earth back out of the mud');
      yield* until(c, () => !onHead(c, 'fire', 'earth') && c.me.grounded === 1, IN_LEFT, 120, 'off Earth');
    },
  },
  {
    say: 'Up to the top floor',
    done: (c) => atTop(c, 'fire'),
    *run(c) {
      yield* until(c, () => cx(c, 'earth') > 22.8 || atTop(c, 'earth'), 0, FOREVER, 'Earth clear of the ledges');
      yield* climbToTop(c);
    },
  },
  goHome(36),
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Carrying Earth into my pond, under the scale',
    done: (c) => cx(c, 'fire') > 13.7,
    *run(c) {
      yield* go(c, 5);
      yield* until(c, () => onHead(c, 'earth', 'water') && grounded(c, 'earth'), 0, FOREVER, 'Earth to climb on');
      yield* go(c, 2);
      yield* until(c, () => cx(c, 'fire') > 13.7, 0, FOREVER, 'Fire through the door');
    },
  },
  {
    say: 'Setting Earth down by the ledge',
    done: (c) => !onHead(c, 'earth', 'water') && cx(c, 'water') > 4.9,
    *run(c) {
      yield* go(c, 7);
      yield* until(c, () => !onHead(c, 'earth', 'water'), 0, FOREVER, 'Earth to step off');
    },
  },
  {
    say: 'Through the flooded tunnel to the far hall',
    done: (c) => far(c, 'water'),
    *run(c) {
      yield* until(c, () => cx(c, 'earth') < 6.5 || feet(c, 'earth') < 16 * T, 0, FOREVER, 'Earth out of the way');
      yield* go(c, 20);
    },
  },
  {
    say: 'Riding Fire into the lava, over my freeze pad',
    undoable: true,
    done: (c) => far(c, 'earth') || (frozen(c) && !onHead(c, 'water', 'fire') && cx(c, 'water') < 24.9),
    *run(c) {
      if (!onHead(c, 'water', 'fire')) {
        yield* until(c, () => onRow(c, 'fire', 17) && Math.abs(cx(c, 'fire') - 24.5) < 0.3, 0, FOREVER, 'Fire at the lava bay');
        yield* climbOnto(c, 'fire', -1);
      }
      yield* until(c, () => frozen(c), 0, FOREVER, 'the pad');
      yield* until(c, () => grounded(c, 'fire') && cx(c, 'fire') < 24.9, 0, FOREVER, 'Fire back out of the lava');
      yield* until(c, () => !onHead(c, 'water', 'fire') && c.me.grounded === 1, IN_LEFT, 120, 'off Fire');
    },
  },
  {
    say: 'Up to the top floor, out of everyone\'s way',
    done: (c) => atTop(c, 'water'),
    *run(c) {
      yield* climbToTop(c);
    },
  },
  {
    say: 'Waiting by the gate for the torch',
    done: (c) => lit(c),
    *run(c) {
      yield* go(c, 31);
      yield* until(c, () => lit(c), 0, FOREVER, 'the torch');
    },
  },
  goHome(37),
];

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'On Water\'s head in her pond, weighing the scale',
    done: (c) => cx(c, 'fire') > 13.7,
    *run(c) {
      if (!onHead(c, 'earth', 'water')) {
        yield* until(c, () => grounded(c, 'water') && Math.abs(cx(c, 'water') - 5.5) < 0.3, 0, FOREVER, 'Water by her pond');
        yield* climbOnto(c, 'water', 1);
      }
      yield* until(c, () => cx(c, 'fire') > 13.7, 0, FOREVER, 'Fire through the door');
    },
  },
  {
    say: 'Off Water, onto the ledge out of her way',
    done: (c) => far(c, 'earth') || (onRow(c, 'earth', 15) && cx(c, 'earth') > 8.5),
    *run(c) {
      yield* until(c, () => grounded(c, 'water') && Math.abs(cx(c, 'water') - 7.5) < 0.3, 0, FOREVER, 'Water out of the pond');
      yield* leap(c, 9.5);
      yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on the ledge');
    },
  },
  {
    say: 'Over the frozen ford to the far hall',
    done: (c) => far(c, 'earth'),
    *run(c) {
      yield* until(c, () => frozen(c) && !onHead(c, 'water', 'fire'), 0, FOREVER, 'the ford to freeze');
      if (feet(c, 'earth') < 17 * T - 2) yield* toFloor(c, 17);
      yield* go(c, 19.5);
    },
  },
  {
    say: 'Carrying Fire through my mud to his torch',
    done: (c) => lit(c) && !onHead(c, 'fire', 'earth') && cx(c, 'earth') < 24.9,
    *run(c) {
      if (!onRow(c, 'earth', 13)) yield* climbToWalkway(c);
      yield* go(c, 24);
      yield* until(c, () => onHead(c, 'fire', 'earth') && grounded(c, 'fire'), 0, FOREVER, 'Fire to climb on');
      yield* go(c, 27);
      yield* until(c, () => lit(c), 0, 120, 'the torch');
      yield* go(c, 24);
      yield* until(c, () => !onHead(c, 'fire', 'earth'), 0, FOREVER, 'Fire to step off');
    },
  },
  {
    say: 'Up to the top floor',
    done: (c) => atTop(c, 'earth'),
    *run(c) {
      yield* until(c, () => atTop(c, 'fire'), 0, FOREVER, 'Fire up first');
      yield* climbToTop(c);
    },
  },
  goHome(35),
];

export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      companions: { fire, water, earth },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth': {
      water: 'Carries Earth to the scale in her pond, then rides Fire to her own freeze pad.',
      earth: 'Weighs the scale from Water\'s head, crosses the frozen ford, and carries Fire to the torch.',
      fire: 'Goes through the door the others hold, carries Water to the pad, and rides Earth to the torch.',
    },
  },
};
