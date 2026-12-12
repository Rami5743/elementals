// Kicked Upstairs: Air is the ladder into Fire's clock pocket and then waits at the foot of the
// dead draught under its mouth. Fire presses: the pocket's belt throws him out onto Air, who is
// already rising in the wind the same clock started; she carries him up and glides him through
// the shelf gate before the clock runs out. Fire melts the ice in front of Air's turbine and
// drops home through the grating; Air spins the turbine, which opens Fire's door downstairs.
// Written as each player's steps (docs/SOLUTIONS.md).
import { FOREVER, IN_DOWN, IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, climbOnto, go, goHome, until, wait } from '../../kit.mjs';

const FOOT = 7;        // the draught's column, under the pocket mouth
const MOUTH = 6;       // the pocket's two-tall mouth tile
const BUTTON = 1;      // the clock, at the pocket's dead end
const GRATING = 24;    // the hole in the shelf floor
const ICE = 29;        // the ice wall in front of Air's turbine
const GA = 32;         // Fire's door downstairs

const clockOn = (c) => c.ent('clock').s.on === 1;
const inPocket = (c, p = c.me) => p.x < 7 * TILE && p.y > 14.5 * TILE && p.y < 17 * TILE;
const onShelf = (c, p = c.me) => p.x > 20.6 * TILE && p.y < 11 * TILE && p.y > 6 * TILE;
const downstairs = (c, p = c.me) => p.x > 19.5 * TILE && p.y > 12.5 * TILE;
const fireOnHead = (c) => {
  const f = c.player('fire'), a = c.player('air');
  return Math.abs(f.y + 30 - a.y) < 4 && Math.abs(f.x + 11 - (a.x + 10)) < 21;
};

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Climbing into the clock pocket off your head',
    undoable: true,
    done: (c) => inPocket(c) || clockOn(c) || onShelf(c) || downstairs(c),
    *run(c) {
      yield* until(c, () => Math.abs(c.player('air').x + 10 - (FOOT + 0.5) * TILE) < 6 && c.player('air').grounded === 1, 0, FOREVER, 'Air at the foot of the draught');
      yield* climbOnto(c, 'air', 1);
      yield* wait(c, 4, 0);
      // jump up and to the left into the mouth
      for (let t = 0; t < 40 && !(c.me.grounded === 1 && inPocket(c)); t++) yield IN_LEFT | (t < 16 ? IN_JUMP : 0);
      yield* until(c, () => c.me.grounded === 1, IN_LEFT, 120, 'the pocket floor');
    },
  },
  {
    say: 'Pressing the clock',
    undoable: true,
    done: (c) => clockOn(c) || onShelf(c) || downstairs(c),
    *run(c) {
      yield* until(c, () => c.tx < BUTTON + 0.6, IN_LEFT, 300, 'the button');
      yield* until(c, () => clockOn(c), IN_INTERACT, 10, 'the clock');
    },
  },
  {
    say: 'Riding up and across on your head',
    undoable: true,
    done: (c) => onShelf(c) || downstairs(c),
    *run(c) {
      yield* until(c, () => onShelf(c) && c.me.grounded === 1, 0, 900, 'the shelf');
    },
  },
  {
    say: 'Melting the ice in front of your turbine',
    done: (c) => c.ent('ice').s.gone === 1,
    *run(c) {
      yield* until(c, () => c.player('air').grounded === 1, 0, 300, 'Air to land');
      yield* until(c, () => c.ent('ice').s.gone === 1, IN_RIGHT, 600, 'the ice to melt');
    },
  },
  {
    say: 'Dropping home through the grating',
    done: (c) => downstairs(c),
    *run(c) {
      yield* go(c, GRATING);
      yield* until(c, () => c.me.y > 12.5 * TILE, IN_DOWN, 60, 'the drop');
      yield* until(c, () => c.me.grounded === 1, 0, 200, 'the undercroft floor');
    },
  },
  {
    say: 'Waiting at my door for your turbine',
    done: (c) => c.ent('ga').s.open >= 200,
    *run(c) {
      yield* go(c, GA - 1);
      yield* until(c, () => c.ent('ga').s.open >= 200, 0, FOREVER, 'my door');
    },
  },
  goHome(36),
];

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Standing at the foot of the draught',
    undoable: true,
    done: (c) => clockOn(c) || onShelf(c),
    *run(c) {
      yield* go(c, FOOT, { tol: 3 });
      yield* until(c, () => clockOn(c), 0, FOREVER, 'Fire to press the clock');
    },
  },
  {
    say: 'Carrying you up and across to the shelf',
    undoable: true,
    done: (c) => onShelf(c),
    *run(c) {
      yield* until(c, () => c.me.y < 4 * TILE, 0, 400, 'the top of the draught');
      yield* until(c, () => onShelf(c) && c.me.grounded === 1, IN_RIGHT | IN_JUMP, 400, 'the shelf');
    },
  },
  {
    say: 'Waiting for the ice to melt',
    done: (c) => c.ent('ice').s.gone === 1 && downstairs(c, c.player('fire')),
    *run(c) {
      yield* go(c, 22);
      yield* until(c, () => c.ent('ice').s.gone === 1 && downstairs(c, c.player('fire')), 0, FOREVER, 'the ice and Fire downstairs');
    },
  },
  {
    say: 'Spinning the turbine for your door',
    done: (c) => c.ent('ga').s.open >= 200 || c.player('fire').inDoor === 1,
    *run(c) {
      yield* go(c, 33);
      yield* until(c, () => c.ent('ga').s.open >= 200, 0, 300, 'Fire\'s door');
    },
  },
  goHome(37),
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
      fire: 'Presses the clock and is thrown onto Air; melts the ice in front of her turbine and drops home.',
      air: 'Ladder, catcher, lift and glider; spins the turbine that opens Fire\'s door.',
    },
  },
};
