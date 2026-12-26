// Stowaway: Fire rides Earth down through the hatch, flies back up the gale to throw the lever
// that opens the gate below, and is let down again when Earth stands on the plate that stills it.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, until, wait, waitFlag } from '../../kit.mjs';

const T = TILE;
export const pitHeld = (c) => c.ent('pitFeet').s.on === 1;
export const stone = (c) => c.ent('stone').s;
const landed = (c, row) => c.me.grounded === 1 && c.me.y > row * T;

/** Step into the pit column (dir -1 left, 1 right) and fall, hands off, until landing below `row`. */
export function* dropIn(c, dir, row, what) {
  const bits = dir < 0 ? IN_LEFT : IN_RIGHT;
  for (let t = 0; t < 900; t++) {
    if (landed(c, row)) return;
    const inColumn = Math.abs(c.cx - (8 * T + 16)) < 4;
    yield inColumn || c.me.grounded === 0 ? 0 : bits;
  }
  throw new Error(`${c.me.element} timed out: ${what}`);
}

/** Climb onto a partner from their right: jump straight up, steer left once above their head. */
export function* climbFromRight(c, who) {
  const p = () => c.player(who);
  yield* go(c, (p().x + 26) / T + 0.45, { tol: 3 });
  for (let t = 0; t < 120; t++) {
    const above = c.bottom < p().y - 2;
    const onHead = c.me.grounded === 1 && Math.abs(c.bottom - p().y) < 3;
    if (t > 5 && onHead) break;
    const cx = p().x + 13;
    let bits = t < 14 ? IN_JUMP : 0;
    if (above && c.cx > cx + 2) bits |= IN_LEFT;
    yield bits;
  }
  if (!(Math.abs(c.bottom - p().y) < 3)) throw new Error(`${c.me.element} failed to climb onto ${who}`);
  for (let t = 0; t < 20 && Math.abs(c.cx - (p().x + 13)) > 2; t++) yield c.cx > p().x + 13 ? IN_LEFT : IN_RIGHT;
}

// ---- Fire ----
export function* fireBoards(c) {
  yield* waitFlag(c, 'earthReady');
  yield* climbFromRight(c, 'earth');
  c.flag('aboard');
  yield* until(c, () => landed(c, 7), 0, 900, 'Fire to ride down into the middle hall');
  yield* wait(c, 6);
}
/** Across the lava to the pit's mouth; drop onto whatever stills the gale; land in the bottom hall. */
export function* fireDrops(c, flag) {
  yield* go(c, 9, { max: 900 });
  yield* waitFlag(c, flag);
  yield* until(c, () => pitHeld(c), 0, 1200, 'the pit to be loaded');
  yield* dropIn(c, -1, 16, 'Fire to drop down the pit and through the trap');
  yield* wait(c, 6);
}
/** Up the return gale from the bottom hall to the middle hall. */
export function* fireFliesBack(c) {
  yield* until(c, () => c.me.y < 9 * T, IN_LEFT, 600, 'the return gale to lift Fire');
  yield* until(c, () => landed(c, 9) && c.me.y < 11 * T, IN_RIGHT, 300, 'Fire to step off at the top');
  yield* go(c, 5, { tol: 4 });
  c.flag('fireBack');
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* fireBoards(c);
  yield* fireDrops(c, 'stoneIn');            // rides the stone down
  yield* fireFliesBack(c);
  yield* waitFlag(c, 'earthInPit');
  yield* go(c, 7);
  yield* dropIn(c, 1, 16, 'Fire to drop onto Earth and through the trap');
  yield* wait(c, 6);
  yield* waitFlag(c, 'earthHome');
  yield* go(c, 16, { max: 900 });
};

// ---- Earth ----
export function* earthRides(c) {
  yield* go(c, 28);
  c.flag('earthReady');
  yield* waitFlag(c, 'aboard');
  yield* wait(c, 10);
  yield* until(c, () => c.me.y > 8 * T, IN_LEFT, 900, 'Earth to go through the upper hatch');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'Earth to land');
  yield* until(c, () => c.player('fire').x < c.me.x - T, 0, 600, 'Fire to step off');
}
/** Down through the stilt hatch, then push the stone along the tunnel into the pit. */
export function* earthLoadsThePit(c) {
  yield* go(c, 20);
  yield* until(c, () => landed(c, 14), 0, 300, 'Earth to drop into the tunnel');
  yield* until(c, () => stone(c).x <= 8 * T + 1, IN_LEFT, 900, 'the stone into the pit');
  c.flag('stoneIn');
  yield* until(c, () => stone(c).y > 17 * T, 0, 3000, 'the stone to go down');
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* earthRides(c);
  yield* earthLoadsThePit(c);
  yield* waitFlag(c, 'fireBack');
  yield* until(c, () => landed(c, 14) && c.tx < 8.6, IN_LEFT, 300, 'Earth into the pit');
  c.flag('earthInPit');
  yield* until(c, () => landed(c, 17), 0, 900, 'Earth to go down with Fire');
  yield* go(c, 17, { max: 900 });   // carries Fire off the stone and home
  c.flag('earthHome');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'earth'],
      scripts: { fire, earth },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,earth': {
      fire: 'Rides Earth down as the key to the hatch, flies back up the gale to throw the lever.',
      earth: 'The only heavy body: opens the hatch with Fire on his head, and stills the gale to let Fire down.',
    },
  },
};
