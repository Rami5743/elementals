// Well Keeper: the solution as each player's steps (see docs/SOLUTIONS.md).
//
// The rope: left pan (A) at x=2-3, from the hall floor (row 10) down to the pocket (row 20);
// right pan (B) at x=7, geared 2:1, from the hall floor up to the bank (row 5).
// `rope.s.d` is how far A has sunk, 0..320 px.
import { FOREVER, IN_LEFT, IN_RIGHT, TILE, go, goHome, until, wait } from '../../kit.mjs';

const HALL = 10 * TILE, BANK = 5 * TILE, POCKET = 20 * TILE;
const P = (c, el) => c.player(el);
const tileX = (p) => (p.x + (p.element === 'earth' ? 13 : p.element === 'air' ? 10 : 11)) / TILE;
const feet = (p) => p.y + (p.element === 'air' ? 28 : 30);
const lakeFrozen = (c) => c.ent('lake').s.on === 1;
const galeOn = (c) => c.ent('key').s.on === 1;
const onB = (p, row) => Math.abs(tileX(p) - 8) < 0.9 && Math.abs(feet(p) - row) < 3;
const onA = (p) => tileX(p) > 2 && tileX(p) < 4 && p.grounded === 1;
// How far Fire has got: 0 in the hall, 1 down in the pocket, 2 out on the belt/room/ramp,
// 3 at the foot of the gale, 4 home. Steps read it so a character handed back mid-level
// carries on from where it is instead of starting over.
const fireStage = (c) => {
  const f = P(c, 'fire'), x = tileX(f), y = feet(f);
  if (f.inDoor === 1 || (x >= 24.5 && y <= BANK + 1)) return 4;
  if (x >= 22.8 && y <= HALL + 1) return 3;
  if ((x >= 7.5 && y > HALL + 1) || (x >= 17 && y <= HALL + 1)) return 2;
  if (y >= POCKET - 1 && x < 7.5) return 1;
  return 0;
};
const fireHome = (c) => fireStage(c) === 4;

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Riding the right pan up to the bank',
    done: (c) => feet(c.me) <= BANK + 1 || fireHome(c),
    *run(c) {
      yield* go(c, 7.5);
      yield* until(c, () => feet(c.me) <= BANK + 1, 0, FOREVER, 'the rope to lift Earth');
    },
  },
  {
    say: 'Crossing the ice to the gale key',
    done: (c) => c.ent('key').s.on === 1 || fireHome(c),
    *run(c) {
      yield* until(c, () => lakeFrozen(c), 0, FOREVER, 'the lake to freeze');
      yield* go(c, 18); // the gem
      yield* go(c, 20);
    },
  },
  {
    say: 'Holding the gale for Fire',
    done: (c) => fireHome(c),
    *run(c) {
      yield* until(c, () => fireHome(c), 0, FOREVER, 'Fire to get home');
    },
  },
  {
    say: 'Back over the ice and down on the right pan',
    done: (c) => feet(c.me) >= HALL - 1 && c.tx < 12,
    *run(c) {
      yield* until(c, () => lakeFrozen(c), 0, FOREVER, 'the lake to be frozen');
      yield* go(c, 7.5);
      yield* until(c, () => feet(c.me) >= HALL - 1, 0, FOREVER, 'the rope to lower Earth');
    },
  },
  {
    say: 'Getting off the pan so Water can take it',
    done: (c) => onB(P(c, 'water'), HALL) || feet(P(c, 'water')) <= BANK + 1 || feet(c.me) >= POCKET - 1,
    *run(c) {
      // Water must be off the left pan first, or she sinks again the moment Earth steps off.
      yield* until(c, () => !onA(P(c, 'water')) && feet(P(c, 'water')) === HALL, 0, FOREVER, 'Water to step off her pan');
      yield* go(c, 9.7);
      yield* until(c, () => onB(P(c, 'water'), HALL), 0, FOREVER, 'Water to take the right pan');
    },
  },
  {
    say: 'Sinking into the well as Water\'s counterweight',
    done: (c) => feet(c.me) >= POCKET - 1,
    *run(c) {
      yield* go(c, 2.6);
      yield* until(c, () => feet(c.me) >= POCKET - 1, 0, FOREVER, 'the rope to lower Earth');
    },
  },
  {
    say: 'Staying on the pan until Water is off hers',
    done: (c) => feet(P(c, 'water')) <= BANK + 1 && tileX(P(c, 'water')) > 9.2,
    *run(c) {
      yield* until(c, () => feet(P(c, 'water')) <= BANK + 1 && tileX(P(c, 'water')) > 9.2, 0, FOREVER, 'Water to step onto the bank');
    },
  },
  goHome(4),
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Sinking with Fire to lift Earth',
    done: (c) => feet(c.me) >= POCKET - 1 || fireHome(c),
    *run(c) {
      yield* until(c, () => onB(P(c, 'earth'), HALL), 0, FOREVER, 'Earth to board the right pan');
      yield* go(c, 2);
      yield* until(c, () => feet(c.me) >= POCKET - 1, 0, FOREVER, 'the rope to lower Water');
    },
  },
  {
    say: 'Keeping the lake frozen from the pad',
    done: (c) => feet(c.me) <= HALL + 1,
    *run(c) {
      yield* until(c, () => feet(c.me) <= HALL + 1, 0, FOREVER, 'Earth to ride down and lift Water');
    },
  },
  {
    say: 'Taking the right pan up',
    done: (c) => feet(c.me) <= BANK + 1,
    *run(c) {
      yield* go(c, 5);
      yield* until(c, () => tileX(P(c, 'earth')) >= 9.4, 0, FOREVER, 'Earth to step off the right pan');
      yield* go(c, 7.5);
      yield* until(c, () => feet(c.me) <= BANK + 1, 0, FOREVER, 'the rope to lift Water');
    },
  },
  {
    say: 'Swimming home',
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      yield* go(c, 16); // the gem
      yield* go(c, 17);
    },
  },
];

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Sinking with Water to lift Earth',
    done: (c) => fireStage(c) >= 1,
    *run(c) {
      yield* until(c, () => onB(P(c, 'earth'), HALL), 0, FOREVER, 'Earth to board the right pan');
      yield* go(c, 3);
      yield* until(c, () => feet(c.me) >= POCKET - 1, 0, FOREVER, 'the rope to lower Fire');
    },
  },
  {
    say: 'Out along the belt once Earth is off his pan',
    done: (c) => fireStage(c) >= 2,
    *run(c) {
      // leaving before Earth is off the right pan would hand the rope back to him
      yield* until(c, () => feet(P(c, 'earth')) <= BANK + 1 && tileX(P(c, 'earth')) > 9.2, 0, FOREVER, 'Earth to step onto the bank');
      yield* go(c, 9);
    },
  },
  {
    say: 'Up the ramp to the gale',
    done: (c) => fireStage(c) >= 3,
    *run(c) {
      yield* go(c, 22); // the gem
      yield* go(c, 23);
    },
  },
  {
    say: 'Riding the gale to my door',
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      yield* until(c, () => galeOn(c), 0, FOREVER, 'Earth to hold the gale key');
      yield* go(c, 24, { tol: 4 });
      yield* until(c, () => c.me.y < 2 * TILE, 0, 600, 'the gale to lift Fire');
      yield* until(c, () => c.tx >= 25.6 && c.me.grounded === 1, IN_RIGHT, 300, 'Fire to step into the chamber');
      yield* go(c, 26);
    },
  },
];

/** @type {import('../../kit.mjs').Solutions} */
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
      earth: 'Rides the geared rope up, holds the gale key across the lake, then comes back and sinks as Water\'s counterweight.',
      water: 'Sinks with Fire to lift Earth, and her landing on the pad freezes the lake; later rides up on Earth\'s weight.',
      fire: 'The second half of Earth\'s counterweight, then out along the belt and up the gale to his door.',
    },
  },
};
