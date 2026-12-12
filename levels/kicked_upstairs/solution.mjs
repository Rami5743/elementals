// Kicked Upstairs: Air is the ladder into Fire's clock pocket and waits at the foot of the dead
// draught under its mouth. Fire presses: the pocket's belt throws him out onto Air, already rising
// in the wind the same clock started; she carries him up, glides him onto the shelf and rides the
// shelf's shaft (on the same clock) until his head melts the ice plug. Both come back down. Fire
// stands on his trapdoor; Air presses the clock herself, is thrown into the wind alone, flies back
// up the shaft and spins the turbine at its top, which drops Fire into his door.
// Written as each player's steps (docs/SOLUTIONS.md).
import { FOREVER, IN_DOWN, IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, climbOnto, go, goHome, until, wait } from '../../kit.mjs';

export const FOOT = 7;      // the draught's column, under the pocket mouth
export const BUTTON = 4;    // the clock, at the pocket's dead end
export const SHAFT = 27;    // the shelf's wind shaft, with the plug and the turbine
export const GRATING = 32;  // the way down from the shelf
export const HATCH = 11;    // Fire's trapdoor, over his door

export const clockOn = (c) => c.ent('clock').s.on === 1;
export const plugGone = (c) => c.ent('plug').s.gone === 1;
export const inPocket = (p) => p.x < 7 * TILE && p.y > 12.5 * TILE && p.y < 15 * TILE;
export const upstairs = (p) => p.x > 19.5 * TILE && p.y < 10 * TILE;
export const onHatch = (p) => p.grounded === 1 && p.y > 16.5 * TILE && p.y < 18 * TILE && Math.abs(p.x + 11 - (HATCH + 1) * TILE) < 20;

/** Walk to the grating and drop through it to the undercroft. */
export function* dropDown(c) {
  yield* go(c, GRATING);
  yield* until(c, () => c.me.y > 10.5 * TILE, IN_DOWN, 60, 'the drop');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'the undercroft floor');
}

/** Air: walk into the shelf's shaft and ride it up until `done`. */
export function* rideTheShaft(c, done) {
  yield* go(c, SHAFT, { tol: 2 });
  yield* until(c, done, 0, 600, 'the top of the shaft');
}

/** Air: carried to the top of the west draught, glide east onto the shelf. */
export function* glideToShelf(c) {
  yield* until(c, () => c.me.y < 3.5 * TILE, 0, 400, 'the top of the draught');
  yield* until(c, () => upstairs(c.me) && c.me.grounded === 1, IN_RIGHT | IN_JUMP, 400, 'the shelf');
}

/** From the foot of the draught, jump up into the pocket's mouth. */
export function* jumpIntoPocket(c) {
  for (let t = 0; t < 40 && !(c.me.grounded === 1 && inPocket(c.me)); t++) yield IN_LEFT | (t < 16 ? IN_JUMP : 0);
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 120, 'the pocket floor');
}

const fireIn = (c) => c.player('fire').y > 18.5 * TILE;
/** Upstairs with the clock run out and the plug still there: the run failed. */
const stranded = (c) => upstairs(c.me) && !clockOn(c) && !plugGone(c);

/** @type {import('../../kit.mjs').Companion} */
export const fire = [
  {
    say: 'Coming back down to try again',
    undoable: true,
    done: (c) => !stranded(c),
    *run(c) {
      yield* until(c, () => c.me.grounded === 1, 0, 600, 'the shelf floor');
      yield* dropDown(c);
    },
  },
  {
    say: 'Climbing into the clock pocket off your head',
    undoable: true,
    done: (c) => plugGone(c) || inPocket(c.me) || clockOn(c) || upstairs(c.me),
    *run(c) {
      yield* until(c, () => Math.abs(c.player('air').x + 10 - (FOOT + 0.5) * TILE) < 6 && c.player('air').grounded === 1, 0, FOREVER, 'Air at the foot of the draught');
      yield* climbOnto(c, 'air', 1);
      yield* wait(c, 4, 0);
      yield* jumpIntoPocket(c);
    },
  },
  {
    say: 'Pressing the clock',
    undoable: true,
    done: (c) => plugGone(c) || clockOn(c) || upstairs(c.me),
    *run(c) {
      yield* until(c, () => c.tx < BUTTON + 0.6, IN_LEFT, 300, 'the button');
      yield* until(c, () => clockOn(c), IN_INTERACT, 10, 'the clock');
    },
  },
  {
    say: 'Riding your head up to the ice plug',
    undoable: true,
    done: (c) => plugGone(c),
    *run(c) {
      yield* until(c, () => plugGone(c) || !clockOn(c), 0, FOREVER, 'the plug to melt');
    },
  },
  {
    say: 'Going back down',
    undoable: true,
    done: (c) => !upstairs(c.me),
    *run(c) {
      yield* until(c, () => c.me.grounded === 1 && !upstairs(c.player('air')), 0, FOREVER, 'Air to go down first');
      yield* dropDown(c);
    },
  },
  {
    say: 'Standing on my trapdoor',
    undoable: true,
    done: (c) => onHatch(c.me) || c.me.y > 18.5 * TILE,
    *run(c) {
      yield* until(c, () => c.player('air').x < (HATCH - 1) * TILE || c.player('air').y < 15 * TILE, 0, FOREVER, 'Air past my trapdoor');
      yield* go(c, HATCH + 0.5, { tol: 3 });
    },
  },
  {
    say: 'Waiting for your turbine to drop me in',
    done: (c) => c.me.y > 18.5 * TILE,
    *run(c) {
      yield* until(c, () => c.me.y > 18.5 * TILE, 0, FOREVER, 'the trapdoor to open');
    },
  },
  { ...goHome(HATCH + 1), *run(c) { yield* go(c, HATCH + 1, { tol: 3 }); } },
];

/** @type {import('../../kit.mjs').Companion} */
export const air = [
  {
    say: 'Coming back down to try again',
    undoable: true,
    done: (c) => !stranded(c),
    *run(c) {
      yield* until(c, () => c.me.grounded === 1, 0, 600, 'the shelf floor');
      yield* until(c, () => !upstairs(c.player('fire')) || c.player('fire').x > c.me.x, 0, 300, 'Fire out of the way');
      yield* dropDown(c);
    },
  },
  {
    say: 'Being your ladder at the foot of the draught',
    undoable: true,
    done: (c) => plugGone(c) || clockOn(c) || upstairs(c.me),
    *run(c) {
      yield* go(c, FOOT, { tol: 3 });
      yield* until(c, () => clockOn(c), 0, FOREVER, 'Fire to press the clock');
    },
  },
  {
    say: 'Carrying you up and gliding to the shelf',
    undoable: true,
    done: (c) => plugGone(c) || upstairs(c.me),
    *run(c) {
      yield* glideToShelf(c);
    },
  },
  {
    say: 'Riding the shaft so your head melts the plug',
    undoable: true,
    done: (c) => plugGone(c),
    *run(c) {
      yield* go(c, SHAFT, { tol: 2 });
      yield* until(c, () => plugGone(c) || !clockOn(c), 0, FOREVER, 'the plug to melt');
    },
  },
  {
    say: 'Going back down to the clock',
    undoable: true,
    done: (c) => !upstairs(c.me) || clockOn(c) || fireIn(c),
    *run(c) {
      yield* until(c, () => c.me.grounded === 1, 0, 600, 'the shelf floor');
      yield* dropDown(c);
    },
  },
  {
    say: 'Pressing the clock myself',
    undoable: true,
    done: (c) => clockOn(c) || upstairs(c.me) || fireIn(c),
    *run(c) {
      if (!inPocket(c.me)) {
        yield* go(c, FOOT, { tol: 4 });
        yield* wait(c, 3, 0);
        yield* jumpIntoPocket(c);
      }
      yield* until(c, () => c.tx < BUTTON + 0.6, IN_LEFT, 300, 'the button');
      yield* until(c, () => onHatch(c.player('fire')), 0, FOREVER, 'Fire on his trapdoor');
      yield* until(c, () => clockOn(c), IN_INTERACT, 10, 'the clock');
    },
  },
  {
    say: 'Flying up past the turbine to my nook',
    undoable: true,
    done: (c) => c.me.inDoor === 1,
    *run(c) {
      if (!upstairs(c.me)) {
        // the belt shoves her into the wind's corner under the mouth: steer out into the column
        yield* until(c, () => c.me.x >= FOOT * TILE + 4 || c.me.y < 11 * TILE, IN_RIGHT, 120, 'out of the mouth');
        yield* glideToShelf(c);
      }
      yield* go(c, SHAFT, { tol: 2 });
      yield* until(c, () => c.me.y < 1.5 * TILE || !clockOn(c), 0, 600, 'the top of the shaft');
      yield* until(c, () => c.me.inDoor === 1 || !clockOn(c), IN_RIGHT, 120, 'my nook');
    },
  },
];

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'air'],
      companions: { fire, air },
      shortcuts: [],
    },
  ],
  roles: {
    'air,fire': {
      fire: 'Presses the clock and is thrown onto Air; melts the ice plug in the shelf shaft with his head; waits on his trapdoor.',
      air: 'Ladder, catcher, lift and glider; presses the clock herself the second time and spins the turbine that drops Fire into his door.',
    },
  },
};
