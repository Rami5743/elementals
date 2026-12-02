// Ballast Band: one cage on a rope against a fixed ballast of 3. On the rope Air weighs 1/2,
// Fire 1, Water 1, Earth 2. The cage sinks only for more than 3, climbs only for less than 3,
// and stays put on a tie. Fire is the only one with no other way up; Water and Earth have no
// other way down.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, waitFlag } from '../../kit.mjs';

const RANGE = 12 * TILE;
const cageDown = (c) => c.ent('cage').s.d >= RANGE - 1;
const cageUp = (c) => c.ent('cage').s.d <= 1;

/** Hop along to tile x: over a partner. */
function* bound(c, x, hold = 14, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 10 && c.me.grounded === 1) return;
    if (c.me.grounded === 1) h = hold;
    yield (d > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(2)})`);
}

// Water: first aboard (1, the cage stays), first off at the bottom after Fire is on (a tie, it stays).
const water = function* (c) {
  yield* go(c, 12);                       // her gem, across the empty cage (1 < 3: it stays up)
  yield* go(c, 15);                       // the far end of the cage
  c.flag('W_on');
  yield* until(c, () => cageDown(c), 0, 1500, 'the cage to reach the bottom');
  yield* waitFlag(c, 'F_on');
  yield* until(c, () => c.tx <= 13.5, IN_LEFT, 300, 'Water off the cage');
  c.flag('W_off');
  yield* go(c, 10);
};

// Earth: second aboard (3, a tie: still it stays), last off: her stepping off is what sends Fire up.
const earth = function* (c) {
  yield* waitFlag(c, 'W_on');
  yield* go(c, 16);
  c.flag('E_on');
  yield* waitFlag(c, 'W_off');
  yield* until(c, () => c.player('water').x < 12 * TILE, 0, 600, 'Water to clear the way');
  yield* go(c, 12);
};

// Air: the half that tips 3 into 3.5, first off at the bottom (back to a tie), then home on the draught.
const air = function* (c) {
  yield* waitFlag(c, 'E_on');
  yield* go(c, 17);                       // 3.5 > 3: down they go
  yield* until(c, () => cageDown(c), 0, 1500, 'the cage to reach the bottom');
  yield* bound(c, 24);                    // off to the right, over Fire
  c.flag('A_off');
  yield* go(c, 27);                       // into the draught
  yield* until(c, () => c.me.y < 3 * TILE, 0, 900, 'Air up the draught');
  yield* until(c, () => c.tx >= 28.7, IN_RIGHT, 300, 'Air out of the draught');
  yield* go(c, 31);
};

// Fire: starts downstairs and is the only one who must end upstairs.
const fire = function* (c) {
  yield* go(c, 29);                       // his gem
  yield* go(c, 20);
  yield* waitFlag(c, 'A_off');
  yield* go(c, 17);                       // onto the cage: 4, it stays down
  c.flag('F_on');
  yield* until(c, () => cageUp(c), 0, 2000, 'the cage to carry Fire up');
  yield* go(c, 6);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'The passenger: the only one with no way up but the cage, so the cage has to be brought down and then sent up with him alone.',
      water: 'Weight 1 on the way down, and the one who steps off second so that the cage still ties at 3.',
      earth: 'Weight 2: the anchor who holds the cage at the bottom on a tie and sends it up by stepping off last.',
      air: 'The half that tips Earth and Water (3) past the ballast; rides down as dead weight and flies home.',
    },
  },
};
