// Stowaway: Fire rides Earth down through the hatch, flies back up the gale to throw the lever
// that opens the gate below, and is let down again when Earth stands on the plate that stills it.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, interact, until, wait, waitFlag } from '../../kit.mjs';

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

/** Climb onto a partner from the side we are on: stand beside them, jump, steer over their head. */
export function* climbOnto(c, who) {
  const p = () => c.player(who);
  const mid = () => p().x + 13;
  const side = c.cx > mid() ? 1 : -1;
  for (let t = 0; t < 600; t++) {
    const goal = mid() + side * 30;
    if (Math.abs(c.cx - goal) < 4) break;
    yield c.cx > goal ? IN_LEFT : IN_RIGHT;
  }
  for (let t = 0; t < 4; t++) yield 0;
  for (let t = 0; t < 120; t++) {
    const above = c.bottom < p().y - 2;
    const onHead = c.me.grounded === 1 && Math.abs(c.bottom - p().y) < 3;
    if (t > 5 && onHead) break;
    let bits = t < 14 ? IN_JUMP : 0;
    if (above && Math.abs(c.cx - mid()) > 2) bits |= c.cx > mid() ? IN_LEFT : IN_RIGHT;
    yield bits;
  }
  if (!(Math.abs(c.bottom - p().y) < 3)) throw new Error(`${c.me.element} failed to climb onto ${who}`);
  for (let t = 0; t < 20 && Math.abs(c.cx - mid()) > 2; t++) yield c.cx > mid() ? IN_LEFT : IN_RIGHT;
}

// ---- Fire ----
export function* fireArms(c) {
  yield* go(c, 7);
  yield* interact(c); // lever ON: the upper hatch can open, the shutter in the pit column shuts
  c.flag('armed');
}
export function* fireBoards(c) {
  yield* waitFlag(c, 'earthReady');
  yield* climbOnto(c, 'earth');
  c.flag('aboard');
  yield* until(c, () => landed(c, 7), 0, 900, 'Fire to ride down into the middle hall');
  yield* wait(c, 6);
}
/** Over the middle hall's lava to the pit column; its gale (on while the pit is empty) lifts him upstairs. */
export function* fireFliesUp(c) {
  yield* go(c, 9, { max: 900 });
  for (let t = 0; t < 600 && c.me.y >= 5 * T; t++) yield Math.abs(c.cx - (8 * T + 16)) > 3 ? (c.cx > 8 * T + 16 ? IN_LEFT : IN_RIGHT) : 0;
  if (c.me.y >= 5 * T) throw new Error('the pit gale did not lift Fire');
  c.flag('fireUp');
  for (let t = 0; t < 300 && !(landed(c, 4) && c.me.y < 7 * T); t++) yield c.tx > 7.5 ? IN_LEFT : 0;
  if (!(landed(c, 4) && c.me.y < 7 * T)) throw new Error('Fire did not step off upstairs');
}
export function* fireThrowsLever(c) {
  yield* go(c, 7);
  yield* interact(c); // lever OFF: the shutter in the pit column opens (and the upper hatch is disarmed)
  c.flag('leverOff');
  yield* go(c, 7);
}
/** Up the tall gale from the bottom hall, stepping off in the middle hall. */
export function* fireFliesBack(c) {
  for (let t = 0; t < 600 && c.me.y >= 10 * T; t++) yield Math.abs(c.cx - (3 * T + 16)) > 3 ? (c.cx > 3 * T + 16 ? IN_LEFT : IN_RIGHT) : 0;
  if (c.me.y >= 10 * T) throw new Error('the tall gale did not lift Fire');
  for (let t = 0; t < 300 && !(landed(c, 8) && c.me.y < 11 * T); t++) yield c.tx < 4.5 ? IN_RIGHT : 0;
  if (!(landed(c, 8) && c.me.y < 11 * T)) throw new Error('Fire did not step off in the middle hall');
  yield* go(c, 7, { tol: 4 });
  c.flag('fireBack');
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* fireArms(c);
  yield* fireBoards(c);
  yield* fireFliesUp(c);
  yield* fireThrowsLever(c);
  yield* until(c, () => pitHeld(c), 0, 1500, 'the stone in the pit');
  yield* dropIn(c, 1, 16, 'Fire to drop onto the stone and through the trap');   // rides the stone down
  yield* wait(c, 6);
  yield* fireFliesBack(c);
  yield* waitFlag(c, 'earthInPit');
  yield* dropIn(c, 1, 16, 'Fire to drop onto Earth and through the trap');
  yield* wait(c, 6);
  yield* waitFlag(c, 'earthHome');
  yield* go(c, 16, { max: 900 });
};

// ---- Earth ----
export function* earthRides(c) {
  yield* waitFlag(c, 'armed');
  yield* go(c, 19);
  c.flag('earthReady');
  yield* waitFlag(c, 'aboard');
  yield* wait(c, 10);
  yield* until(c, () => c.me.y > 8 * T, IN_RIGHT, 900, 'Earth to go through the upper hatch');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'Earth to land');
  yield* until(c, () => c.player('fire').x < c.me.x - T, 0, 600, 'Fire to step off');
}
/** Down through the stilt hatch, then push the stone along the tunnel into the pit. */
export function* earthLoadsThePit(c) {
  yield* go(c, 25);
  yield* until(c, () => landed(c, 14), 0, 300, 'Earth to drop into the tunnel');
  yield* waitFlag(c, 'fireUp');
  yield* until(c, () => stone(c).x <= 8 * T + 1, IN_LEFT, 900, 'the stone into the pit');
  yield* go(c, 11);                 // back out of the pit's mouth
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
