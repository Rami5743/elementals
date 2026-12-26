// Stowaway: Fire rides Earth down through the hatch, flies back up the gale to throw the lever
// that opens the gate below, and is let down again when Earth stands on the plate that stills it.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, interact, jump, until, wait, waitFlag } from '../../kit.mjs';

const T = TILE;
export const pitHeld = (c) => c.ent('pitFeet').s.on === 1;
export const stone = (c) => c.ent('stone').s;
const landed = (c, row) => c.me.grounded === 1 && c.me.y > row * T;

/** Step into the pit column (dir -1 left, 1 right) and fall, hands off, until landing below `row`. */
export function* dropIn(c, dir, row, what, col = 8) {
  const bits = dir < 0 ? IN_LEFT : IN_RIGHT;
  for (let t = 0; t < 900; t++) {
    if (landed(c, row)) return;
    const inColumn = Math.abs(c.cx - (col * T + 16)) < 4;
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
  yield* interact(c); // lever ON: the upper trap can open, the shutter in the pit column shuts
  c.flag('armed');
}
/** Drop into the upper pit onto Earth's head; the trap opens and both land in the middle hall. */
export function* fireBoards(c) {
  yield* go(c, 18, { max: 900 });
  yield* waitFlag(c, 'earthInUpperPit');
  yield* dropIn(c, 1, 8, 'Fire to drop onto Earth and ride him down to the middle hall', 20);
  yield* wait(c, 6);
}
/** Over the middle hall's lava to the pit column; its gale (on while the pit is empty) lifts him upstairs. */
export function* fireFliesUp(c) {
  yield* go(c, 9, { max: 900 });
  for (let t = 0; t < 600 && c.me.y >= 4 * T; t++) yield Math.abs(c.cx - (8 * T + 16)) > 3 ? (c.cx > 8 * T + 16 ? IN_LEFT : IN_RIGHT) : 0;
  if (c.me.y >= 4 * T) throw new Error('the pit gale did not lift Fire');
  c.flag('fireUp');
  for (let t = 0; t < 300 && !(landed(c, 3) && c.me.y < 6 * T); t++) yield c.tx > 7.5 ? IN_LEFT : 0;
  if (!(landed(c, 3) && c.me.y < 6 * T)) throw new Error('Fire did not step off upstairs');
}
export function* fireThrowsLever(c) {
  yield* go(c, 4);                   // Fire's gem, at the end of the upper hall
  yield* go(c, 7);
  yield* interact(c); // lever OFF: the shutter in the pit column opens (and the upper trap is disarmed)
  c.flag('leverOff');
}
/** Up the tall gale from the bottom hall, stepping off in the middle hall. */
export function* fireFliesBack(c) {
  yield* go(c, 4);
  for (let t = 0; t < 600 && c.me.y >= 10 * T; t++) yield Math.abs(c.cx - (3 * T + 16)) > 3 ? (c.cx > 3 * T + 16 ? IN_LEFT : IN_RIGHT) : 0;
  if (c.me.y >= 10 * T) throw new Error('the tall gale did not lift Fire');
  for (let t = 0; t < 300 && !(landed(c, 8) && c.me.y < 12 * T); t++) yield c.tx < 4.5 ? IN_RIGHT : 0;
  if (!(landed(c, 8) && c.me.y < 12 * T)) throw new Error('Fire did not step off in the middle hall');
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
  yield* dropIn(c, 1, 17, 'Fire to drop onto the stone and through the trap');   // rides the stone down
  yield* wait(c, 6);
  yield* fireFliesBack(c);
  yield* waitFlag(c, 'earthInPit');
  yield* dropIn(c, 1, 17, 'Fire to drop onto Earth and through the trap');
  yield* wait(c, 6);
  yield* waitFlag(c, 'earthHome');
  yield* go(c, 16, { max: 900 });
};

// ---- Earth ----
export function* earthRides(c) {
  yield* waitFlag(c, 'armed');
  yield* go(c, 19);
  yield* until(c, () => landed(c, 6), IN_RIGHT, 300, 'Earth to step into the upper pit');
  c.flag('earthInUpperPit');
  yield* until(c, () => landed(c, 10), 0, 900, 'Fire to ride Earth down');
  yield* until(c, () => c.player('fire').x < c.me.x - T, 0, 600, 'Fire to step off');
}
/** Down through the stilt hatch, then push the stone along the tunnel into the pit. */
export function* earthLoadsThePit(c) {
  yield* go(c, 21);
  yield* jump(c, 0, { hold: 14 });   // Earth's gem, under the middle hall's roof
  yield* until(c, () => landed(c, 15), IN_LEFT, 600, 'Earth to drop through the floor into the tunnel');
  yield* waitFlag(c, 'fireUp');
  yield* until(c, () => stone(c).x <= 8 * T + 1, IN_LEFT, 900, 'the stone into the pit');
  yield* go(c, 11);                 // back out of the pit's mouth
  c.flag('stoneIn');
  yield* until(c, () => stone(c).y > 18 * T, 0, 3000, 'the stone to go down');
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* earthRides(c);
  yield* earthLoadsThePit(c);
  yield* waitFlag(c, 'fireBack');
  yield* until(c, () => landed(c, 15) && c.tx < 8.6, IN_LEFT, 300, 'Earth into the pit');
  c.flag('earthInPit');
  yield* until(c, () => landed(c, 18), 0, 900, 'Earth to go down with Fire');
  yield* go(c, 17, { max: 900 });   // carries Fire off the stone and home
  c.flag('earthHome');
};

// ---- Shortcuts that must fail ----
const idle = function* (c) { yield* wait(c, 6000); };

/** Earth walks onto the upper hatch alone, with the lever armed. */
const earthAlone = function* (c) {
  yield* waitFlag(c, 'armed');
  yield* go(c, 19);
  yield* until(c, () => c.me.y > 8 * T, IN_RIGHT, 1200, 'Earth to go down the upper hatch alone');
};

/** Hop on the carrier's head (hold h ticks, release r) until it drops away or `ticks` pass. */
function* hopOn(c, h, r, ticks, belowRow) {
  for (let t = 0; t < ticks; t++) {
    if (c.me.y > belowRow * T) return;
    yield t % (h + r) < h ? IN_JUMP | (t % 7 === 0 ? IN_LEFT : 0) : 0;
  }
}

/** Fire drops onto Earth in the upper pit and keeps hopping, hoping Earth drops away without him. */
const upperBounce = (h, r) => function* (c) {
  yield* fireArms(c);
  yield* go(c, 18, { max: 900 });
  yield* waitFlag(c, 'earthInUpperPit');
  yield* dropIn(c, 1, 5, 'Fire to drop onto Earth', 20);
  yield* hopOn(c, h, r, 300, 8);
  if (c.me.y > 8 * T) throw new Error(`Fire went down with Earth (hops ${h}/${r})`);
  if (c.player('earth').y < 8 * T) throw new Error(`the trap never let Earth drop while Fire hopped (${h}/${r})`);
  // stayed upstairs: out of the pit, throw the lever, ride the stone from the top
  for (let t = 0; t < 200 && !(landed(c, 3) && c.me.y < 6 * T); t++) yield t % 30 < 16 ? IN_JUMP | IN_LEFT : IN_LEFT;
  c.flag('fireUp');
  yield* go(c, 7, { max: 900 });
  yield* fireThrowsLever(c);
  yield* until(c, () => pitHeld(c), 0, 1500, 'the stone in the pit');
  yield* dropIn(c, 1, 17, 'Fire to drop onto the stone');
  yield* fireFliesBack(c);
  yield* waitFlag(c, 'earthInPit');
  yield* dropIn(c, 1, 17, 'Fire to drop onto Earth');
  yield* waitFlag(c, 'earthHome');
  yield* go(c, 16, { max: 900 });
};

/** Earth walks for the shaft tops over the upper hall's lava. */
const earthOverLava = function* (c) {
  yield* go(c, 7, { max: 600 });
};

/** Fire never goes back upstairs: once the stone is in the pit he drops onto it from the middle hall. */
const fireSkipsTheLever = function* (c) {
  yield* fireArms(c);
  yield* fireBoards(c);
  c.flag('fireUp');
  yield* go(c, 9, { max: 900 });
  c.flag('leverOff');
  yield* until(c, () => pitHeld(c), 0, 1500, 'the stone in the pit');
  yield* dropIn(c, -1, 16, 'Fire to drop onto the stone past the shut shutter');
  yield* fireFliesBack(c);
  yield* waitFlag(c, 'earthInPit');
  yield* dropIn(c, 1, 16, 'Fire to drop onto Earth');
  yield* waitFlag(c, 'earthHome');
  yield* go(c, 16, { max: 900 });
};

/** Fire opens the trap on the stone but jumps off as it falls, to stay in the pit and skip the bottom hall. */
const bounce = (h, r) => function* (c) {
  yield* fireArms(c);
  yield* fireBoards(c);
  yield* fireFliesUp(c);
  yield* fireThrowsLever(c);
  yield* until(c, () => pitHeld(c), 0, 1500, 'the stone in the pit');
  for (let t = 0; t < 300 && !(landed(c, 13) && c.me.y < 16 * T); t++) yield Math.abs(c.cx - (8 * T + 16)) > 4 && c.me.grounded ? IN_RIGHT : 0;
  yield* hopOn(c, h, r, 400, 16);
  if (c.me.y > 16 * T) throw new Error(`Fire went down with the stone (hops ${h}/${r})`);
  if (stone(c).y < 17 * T) throw new Error(`the trap never let the stone drop while Fire hopped (${h}/${r})`);
  // stayed in the pit: jump up into the pit gale, then drop onto Earth from upstairs
  for (let t = 0; t < 300 && c.me.y > 9 * T; t++) yield t % 20 < 12 ? IN_JUMP : 0;
  yield* until(c, () => c.me.y < 5 * T, 0, 600, 'the pit gale to lift Fire');
  for (let t = 0; t < 300 && !(landed(c, 4) && c.me.y < 7 * T); t++) yield c.tx > 7.5 ? IN_LEFT : 0;
  c.flag('fireBack');
  yield* waitFlag(c, 'earthInPit');
  yield* dropIn(c, 1, 16, 'Fire to drop onto Earth');
  yield* waitFlag(c, 'earthHome');
  yield* go(c, 16, { max: 900 });
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'earth'],
      scripts: { fire, earth },
      shortcuts: [
        { name: 'Earth goes down the upper hatch alone', scripts: { fire: fireArms, earth: earthAlone }, maxTicks: 2000 },
        ...[[1, 1], [2, 3], [4, 4], [10, 2], [14, 8], [20, 20]].map(([h, r]) => ({ name: `Fire hops on Earth in the upper pit (${h}/${r})`, scripts: { fire: upperBounce(h, r), earth } })),
        { name: 'Earth walks over the lava to the shafts', scripts: { fire: idle, earth: earthOverLava }, maxTicks: 1200 },
        { name: 'Fire rides the stone without throwing the lever back', scripts: { fire: fireSkipsTheLever, earth } },
        ...[[1, 1], [2, 3], [4, 4], [10, 2], [14, 8], [20, 20]].map(([h, r]) => ({ name: `Fire hops on the stone in the pit (${h}/${r})`, scripts: { fire: bounce(h, r), earth } })),
      ],
    },
  ],
  roles: {
    'fire,earth': {
      fire: 'Rides Earth down as the key to the hatch, flies back up the gale to throw the lever.',
      earth: 'The only heavy body: opens the hatch with Fire on his head, and stills the gale to let Fire down.',
    },
  },
};
