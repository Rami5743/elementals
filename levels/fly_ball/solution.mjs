// Fly Ball: Earth winds the stone to the far end of the belt; Fire turns the belt round and
// outruns the stone to the bottom of the drop, where it falls on his head, then wades it
// across the lava to the scale. Written as each player's steps (docs/SOLUTIONS.md).
import { FOREVER, IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, goHome, until, wait } from '../../kit.mjs';

const BUTTON = 11;          // the timed button that turns the belt toward the drop
const HURDLES = [15, 18];   // the two kerbs in Fire's lane
const WELL = 21;            // the drop column, where Fire stands in the lava to catch

const stone = (c) => c.ent('stone').s;
const onLiftTop = (c) => Math.abs(stone(c).x - WELL * TILE) < 8 && stone(c).y < 12.5 * TILE;
const atFarEnd = (c) => stone(c).x <= 4.3 * TILE && stone(c).y < 12.5 * TILE;
const onHead = (c, who) => {
  const p = who ? c.player(who) : c.me;
  const s = stone(c);
  return Math.abs(s.y + 30 - p.y) < 6 && Math.abs(s.x + 16 - (p.x + 11)) < 22;
};
const scaleDown = (c) => c.ent('scale').s.on === 1;

/** Run right along the lane, hopping each kerb, until the centre passes tile x. */
function* dash(c, x) {
  let held = 0;
  while (c.cx < x * TILE + TILE / 2 - 4) {
    const ahead = HURDLES.some((h) => h * TILE - (c.cx + 11) < 30 && h * TILE - (c.cx + 11) > 0);
    let bits = IN_RIGHT;
    if (ahead && c.me.grounded === 1 && held === 0) held = 12;
    if (held > 0) { bits |= IN_JUMP; held--; }
    yield bits;
  }
}

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Going down to my lane through the lava',
    done: (c) => c.me.y > 14 * TILE,
    *run(c) {
      yield* until(c, () => c.me.y > 14 * TILE, IN_LEFT, 600, 'the shaft');
      yield* until(c, () => c.me.grounded === 1, 0, 200, 'the lane floor');
    },
  },
  {
    say: 'Holding the gallery door open for you',
    done: (c) => c.player('earth').x > 14.5 * TILE,
    *run(c) {
      yield* go(c, 3);
      yield* until(c, () => c.player('earth').x > 14.5 * TILE, 0, FOREVER, 'Earth to get through');
    },
  },
  {
    say: 'Taking my gem',
    done: (c) => c.state.gems && Object.values(c.state.gems).reduce((a, b) => a + b, 0) >= 1,
    *run(c) {
      yield* go(c, 7);
      yield* until(c, () => c.me.grounded === 0, IN_JUMP, 20, 'a jump');
      yield* until(c, () => c.me.grounded === 1, IN_JUMP, 120, 'landing');
    },
  },
  {
    say: 'Waiting for the stone to reach the far end of the belt',
    undoable: true,
    done: (c) => atFarEnd(c) || onHead(c) || scaleDown(c) || c.ent('send').s.on === 1,
    *run(c) {
      yield* go(c, BUTTON);
      yield* until(c, () => atFarEnd(c), 0, FOREVER, 'the stone at the far end');
    },
  },
  {
    say: 'Turning the belt round',
    undoable: true,
    done: (c) => c.ent('send').s.on === 1 || onHead(c) || scaleDown(c),
    *run(c) {
      yield* go(c, BUTTON);
      yield* until(c, () => c.ent('send').s.on === 1, IN_INTERACT, 10, 'the button');
    },
  },
  {
    say: 'Racing the stone to the drop',
    undoable: true,
    done: (c) => onHead(c) || scaleDown(c),
    *run(c) {
      yield* dash(c, WELL);
      yield* until(c, () => onHead(c) || c.ent('send').s.on === 0, 0, 600, 'the stone to land on me');
    },
  },
  {
    say: 'Wading the stone over the lava to the scale',
    done: (c) => scaleDown(c),
    *run(c) {
      yield* until(c, () => scaleDown(c), IN_RIGHT, 400, 'the lintel to take the stone');
    },
  },
  goHome(29),
];

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Waiting at the gallery door',
    done: (c) => c.me.x > 14.5 * TILE,
    *run(c) {
      yield* go(c, 12);
      yield* until(c, () => c.ent('pass').s.open >= 120, 0, FOREVER, 'the gallery door');
      yield* go(c, 16);
    },
  },
  {
    say: 'Going down to the lift',
    done: (c) => c.me.y > 11.5 * TILE && c.me.x > 21.5 * TILE,
    *run(c) {
      yield* go(c, 23);
      yield* until(c, () => c.me.grounded === 1 && c.me.y > 11.5 * TILE, 0, 200, 'the ledge');
    },
  },
  {
    say: 'Pushing the stone off the lift onto the belt',
    undoable: true,
    done: (c) => !onLiftTop(c),
    *run(c) {
      yield* until(c, () => c.ent('lift').s.d === 0 && c.ent('hatch').s.open >= 30, 0, FOREVER, 'the lift and the hatch');
      yield* until(c, () => stone(c).x < 20.45 * TILE || c.cx < 21.8 * TILE, IN_LEFT, 400, 'the stone onto the belt');
    },
  },
  {
    say: 'Stepping back off the lift',
    done: (c) => c.me.x > 22.6 * TILE || scaleDown(c),
    undoable: true,
    *run(c) {
      yield* go(c, 23.5);
    },
  },
  {
    say: 'Waiting for the stone on the scale',
    done: (c) => c.ent('home').s.open >= 60,
    *run(c) {
      yield* until(c, () => c.ent('home').s.open >= 60, 0, FOREVER, 'my door');
    },
  },
  goHome(27),
];

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'earth'],
      companions: { fire, earth },
      shortcuts: [],
    },
  ],
  roles: {
    'earth,fire': {
      fire: 'Holds the gallery door, turns the belt round from his lane, outruns the stone to the drop and wades it over the lava on his head.',
      earth: 'Pushes the stone off the lift and winds it to the far end of the belt; fetches it back off the lift after a miss.',
    },
  },
};
