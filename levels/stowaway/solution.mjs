// Stowaway: every trapdoor opens only for something heavy with Fire standing on top of it. Fire
// rides the first stone down, flies back up and rides Earth down; flies up again to turn the lever
// off; rides the second stone down (Earth has pushed it into the pit); flies back up and rides
// Earth down to the doors.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, interact, jump, until, wait, waitFlag } from '../../kit.mjs';

const T = TILE;
export const pitHeld = (c) => c.ent('pitFeet').s.on === 1;
export const stone = (c) => c.ent('stone').s;
export const stoneA = (c) => c.ent('stoneA').s;
export const landed = (c, row) => c.me.grounded === 1 && c.me.y > row * T;

/** Step into a one-wide column (dir -1 left, 1 right) and fall, hands off, until landing below `row`. */
export function* dropIn(c, dir, row, what, col = 8) {
  const bits = dir < 0 ? IN_LEFT : IN_RIGHT;
  for (let t = 0; t < 900; t++) {
    if (landed(c, row)) return;
    const inColumn = Math.abs(c.cx - (col * T + 16)) < 4;
    yield inColumn || c.me.grounded === 0 ? 0 : bits;
  }
  throw new Error(`${c.me.element} timed out: ${what}`);
}

/** Stand still in a gale column until it has lifted us above `row`. */
function* rideUp(c, col, row, what) {
  for (let t = 0; t < 600 && c.me.y >= row * T; t++) {
    const d = c.cx - (col * T + 16);
    yield Math.abs(d) > 3 ? (d > 0 ? IN_LEFT : IN_RIGHT) : 0;
  }
  if (c.me.y >= row * T) throw new Error(`${what} did not lift ${c.me.element}`);
}

/** From the top of a gale, steer sideways onto the floor (dir -1 left, 1 right), stopping at tile `stopAt`. */
function* stepOff(c, dir, stopAt, floorRow, what) {
  const ok = () => c.me.grounded === 1 && c.me.y < floorRow * T && c.me.y > (floorRow - 2) * T;
  for (let t = 0; t < 300 && !ok(); t++) yield (dir < 0 ? c.tx > stopAt : c.tx < stopAt) ? (dir < 0 ? IN_LEFT : IN_RIGHT) : 0;
  if (!ok()) throw new Error(`${c.me.element} did not step off ${what}`);
}

// ---- Fire ----
/** Out of the dip and along the middle hall to the pit column, whose gale lifts him upstairs. */
export function* fireFliesUp(c, flag) {
  if (c.tx > 19.3) yield* jump(c, -1, { hold: 5, steerUntil: 19 });   // off the stone in its pocket
  yield* go(c, 9, { max: 900 });
  yield* rideUp(c, 8, 4, 'the pit gale');
  c.flag(flag);
  yield* stepOff(c, -1, 7.5, 6, 'the pit gale');
}
/** Back over the upper lava to the upper pit and down into it, onto whatever is waiting there. */
export function* fireDropsIntoUpperPit(c, waitFor) {
  yield* go(c, 19, { max: 900 });
  if (waitFor) yield* waitFlag(c, waitFor);
  yield* dropIn(c, 1, 9, 'Fire to ride down the upper trapdoor', 20);
  yield* wait(c, 6);
}
export function* fireThrowsLever(c) {
  yield* go(c, 4);                   // Fire's gem, at the end of the upper hall
  yield* go(c, 7);
  yield* interact(c);                // lever OFF: the shutter in the pit column opens (the upper trapdoor is disarmed)
  c.flag('leverOff');
}
/** Up the tall gale from the bottom hall, stepping off in the middle hall. */
export function* fireFliesBack(c) {
  yield* go(c, 4);
  yield* rideUp(c, 3, 10, 'the tall gale');
  yield* stepOff(c, 1, 4.5, 12, 'the tall gale');
  yield* go(c, 7, { tol: 4 });
  c.flag('fireBack');
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* fireDropsIntoUpperPit(c, null);   // rides the first stone down
  c.flag('stoneADown');
  yield* fireFliesUp(c, 'fireUp1');
  yield* fireDropsIntoUpperPit(c, 'earthInUpperPit');   // rides Earth down
  c.flag('bothDown');
  yield* fireFliesUp(c, 'fireUp2');
  yield* fireThrowsLever(c);
  yield* until(c, () => pitHeld(c), 0, 1500, 'the stone in the pit');
  yield* dropIn(c, 1, 17, 'Fire to drop onto the stone and through the trap');   // rides the second stone down
  yield* wait(c, 6);
  yield* fireFliesBack(c);
  yield* waitFlag(c, 'earthInPit');
  yield* dropIn(c, 1, 17, 'Fire to drop onto Earth and through the trap');
  yield* wait(c, 6);
  yield* waitFlag(c, 'earthHome');
  yield* go(c, 16, { max: 900 });
};

// ---- Earth ----
export const cellOpen = (c) => c.ent('cell').s.open >= 4 * T - 4;
export function* earthRides(c) {
  yield* until(c, () => cellOpen(c), 0, 3000, 'the cell door (it opens once the first stone has gone)');
  yield* go(c, 21);
  yield* until(c, () => landed(c, 6), IN_LEFT, 300, 'Earth to step into the upper pit');
  c.flag('earthInUpperPit');
  yield* until(c, () => landed(c, 10), 0, 1500, 'Fire to ride Earth down');
  yield* until(c, () => c.player('fire').x < c.me.x - T, 0, 600, 'Fire to step off');
}
/** Off the first stone, up out of the dip onto the stilts, down into the tunnel; push the stone into the pit. */
export function* earthLoadsThePit(c) {
  if (c.tx > 19.3) yield* jump(c, -1, { hold: 5, steerUntil: 19 });   // off the stone in its pocket
  for (let t = 0; t < 600 && !landed(c, 15); t++) yield IN_LEFT;
  if (!landed(c, 15)) throw new Error('Earth did not drop through the stilts into the tunnel');
  yield* go(c, 19.5);               // Earth's gem, a step along the tunnel
  yield* waitFlag(c, 'fireUp2');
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

/** Hop on the carrier's head (hold h ticks, release r) until it drops away or `ticks` pass. */
function* hopOn(c, h, r, ticks, belowRow) {
  for (let t = 0; t < ticks; t++) {
    if (c.me.y > belowRow * T) return;
    yield t % (h + r) < h ? IN_JUMP | (t % 7 === 0 ? IN_LEFT : 0) : 0;
  }
}

/** Earth waits in the upper pit alone once the first stone has gone. */
const earthAlone = function* (c) {
  yield* until(c, () => cellOpen(c), 0, 3000, 'the cell door');
  yield* go(c, 21);
  yield* until(c, () => c.me.y > 9 * T, IN_LEFT, 1500, 'Earth to go down the upper trapdoor alone');
};
const fireRidesStoneOnly = function* (c) {
  yield* fireDropsIntoUpperPit(c, null);
  c.flag('stoneADown');
  yield* fireFliesUp(c, 'fireUp1');
  yield* wait(c, 3000);
};

/** Fire drops onto the first stone and keeps hopping, hoping it drops away without him. */
const upperBounce = (h, r) => function* (c) {
  yield* go(c, 19, { max: 900 });
  yield* dropIn(c, 1, 5, 'Fire to drop onto the first stone', 20);
  yield* hopOn(c, h, r, 300, 8);
  if (c.me.y > 8 * T) throw new Error(`Fire went down with the stone (hops ${h}/${r})`);
  if (stoneA(c).y < 8 * T) throw new Error(`the trapdoor never let the stone drop while Fire hopped (${h}/${r})`);
  // stayed upstairs: hop out and ride Earth down, and so on
  for (let t = 0; t < 200 && !(landed(c, 3) && c.me.y < 6 * T); t++) yield t % 30 < 16 ? IN_JUMP | IN_LEFT : IN_LEFT;
  c.flag('stoneADown');
  yield* fireDropsIntoUpperPit(c, 'earthInUpperPit');
  yield* fireFliesUp(c, 'fireUp2');
  yield* fireThrowsLever(c);
  yield* until(c, () => pitHeld(c), 0, 1500, 'the stone in the pit');
  yield* dropIn(c, 1, 17, 'Fire to drop onto the stone');
  yield* fireFliesBack(c);
  yield* waitFlag(c, 'earthInPit');
  yield* dropIn(c, 1, 17, 'Fire to drop onto Earth');
  yield* waitFlag(c, 'earthHome');
  yield* go(c, 16, { max: 900 });
};

/** Fire drops onto the second stone and keeps hopping, hoping to stay in the pit and skip the bottom hall. */
const lowerBounce = (h, r) => function* (c) {
  yield* fireDropsIntoUpperPit(c, null);
  c.flag('stoneADown');
  yield* fireFliesUp(c, 'fireUp1');
  yield* fireDropsIntoUpperPit(c, 'earthInUpperPit');
  yield* fireFliesUp(c, 'fireUp2');
  yield* fireThrowsLever(c);
  yield* until(c, () => pitHeld(c), 0, 1500, 'the stone in the pit');
  for (let t = 0; t < 300 && !(landed(c, 13) && c.me.y < 16 * T); t++) yield Math.abs(c.cx - (8 * T + 16)) > 4 && c.me.grounded ? IN_RIGHT : 0;
  yield* hopOn(c, h, r, 400, 16);
  if (c.me.y > 16 * T) throw new Error(`Fire went down with the stone (hops ${h}/${r})`);
  if (stone(c).y < 17 * T) throw new Error(`the trap never let the stone drop while Fire hopped (${h}/${r})`);
  // stayed in the pit: up the pit gale, then drop onto Earth from upstairs
  for (let t = 0; t < 300 && c.me.y > 9 * T; t++) yield t % 20 < 12 ? IN_JUMP : 0;
  yield* rideUp(c, 8, 4, 'the pit gale');
  yield* stepOff(c, -1, 7.5, 6, 'the pit gale');
  c.flag('fireBack');
  yield* waitFlag(c, 'earthInPit');
  yield* dropIn(c, 1, 17, 'Fire to drop onto Earth');
  yield* waitFlag(c, 'earthHome');
  yield* go(c, 16, { max: 900 });
};

/** Fire never goes back upstairs after riding Earth down: he drops onto the second stone from the middle hall. */
const fireSkipsTheLever = function* (c) {
  yield* fireDropsIntoUpperPit(c, null);
  c.flag('stoneADown');
  yield* fireFliesUp(c, 'fireUp1');
  yield* fireDropsIntoUpperPit(c, 'earthInUpperPit');
  c.flag('fireUp2');
  yield* jump(c, -1, { hold: 5, steerUntil: 19 });
  yield* go(c, 9, { max: 900 });
  yield* until(c, () => pitHeld(c), 0, 1500, 'the stone in the pit');
  yield* dropIn(c, -1, 17, 'Fire to drop onto the stone past the shut shutter');
  yield* fireFliesBack(c);
  yield* waitFlag(c, 'earthInPit');
  yield* dropIn(c, 1, 17, 'Fire to drop onto Earth');
  yield* waitFlag(c, 'earthHome');
  yield* go(c, 16, { max: 900 });
};

/** Fire turns the lever off on his first trip up, before riding Earth down. */
const fireLeverTooSoon = function* (c) {
  yield* fireDropsIntoUpperPit(c, null);
  c.flag('stoneADown');
  yield* fireFliesUp(c, 'fireUp1');
  yield* fireThrowsLever(c);
  yield* fireDropsIntoUpperPit(c, 'earthInUpperPit');
  c.flag('fireUp2');
  yield* jump(c, -1, { hold: 5, steerUntil: 19 });
  yield* go(c, 9, { max: 900 });
  yield* until(c, () => pitHeld(c), 0, 1500, 'the stone in the pit');
  yield* dropIn(c, -1, 17, 'Fire to drop onto the stone');
  yield* fireFliesBack(c);
  yield* waitFlag(c, 'earthInPit');
  yield* dropIn(c, 1, 17, 'Fire to drop onto Earth');
  yield* waitFlag(c, 'earthHome');
  yield* go(c, 16, { max: 900 });
};

/** Earth walks for the shaft tops over the upper hall's lava. */
const earthOverLava = function* (c) {
  yield* until(c, () => cellOpen(c), 0, 3000, 'the cell door');
  yield* go(c, 21);
  yield* jump(c, -1, { hold: 14, steerUntil: 19 });  // over the upper pit
  yield* go(c, 7, { max: 600 });
};

/** Earth tries to ride the first stone himself: out of his cell and onto it, leaving Fire upstairs. */
const earthRidesStoneA = function* (c) {
  yield* until(c, () => c.me.y > 9 * T, IN_LEFT | (c.state.tick % 40 < 14 ? IN_JUMP : 0), 1500, 'Earth to ride the first stone down');
};

/** Climb onto a partner standing still: stand beside them, jump, steer over their head. */
function* climbOnto(c, who) {
  const p = () => c.player(who);
  const mid = () => p().x + (who === 'earth' ? 13 : 11);
  const side = c.cx > mid() ? 1 : -1;
  for (let t = 0; t < 600 && Math.abs(c.cx - (mid() + side * 30)) >= 4; t++) yield c.cx > mid() + side * 30 ? IN_LEFT : IN_RIGHT;
  for (let t = 0; t < 4; t++) yield 0;
  for (let t = 0; t < 120; t++) {
    if (t > 5 && c.me.grounded === 1 && Math.abs(c.bottom - p().y) < 3) return;
    let bits = t < 14 ? IN_JUMP : 0;
    if (c.bottom < p().y - 2 && Math.abs(c.cx - mid()) > 2) bits |= c.cx > mid() ? IN_LEFT : IN_RIGHT;
    yield bits;
  }
  throw new Error(`${c.me.element} failed to climb onto ${who}`);
}

/** Fire carries Earth on his head along the stilt strip, so that Earth never touches its plates. */
const fireCarries = function* (c) {
  yield* fireDropsIntoUpperPit(c, null);
  c.flag('stoneADown');
  yield* fireFliesUp(c, 'fireUp1');
  yield* fireDropsIntoUpperPit(c, 'earthInUpperPit');
  yield* jump(c, 1, { hold: 5, steerUntil: 21.5 });     // off Earth and the stone, to the right
  yield* go(c, 23);
  c.flag('carrierReady');
  yield* until(c, () => c.player('earth').grounded === 1 && Math.abs(c.player('earth').y + 30 - c.me.y) < 3, 0, 600, 'Earth to climb onto Fire');
  yield* go(c, 20.6, { max: 300, noHop: true });
  yield* jump(c, -1, { hold: 5, steerUntil: 19 });       // over the stone's lip, rider aboard
  yield* go(c, 12, { max: 600, noHop: true });
  if (c.player('earth').x > 14.5 * T || c.player('earth').y > 12 * T) throw new Error('Earth was scraped off at the low passage and dropped through the stilts');
  // carried across: Earth goes for the pit column while Fire turns the lever off, then Fire drops onto him
  c.flag('carried');
  yield* fireFliesUp(c, 'fireUp2');
  yield* fireThrowsLever(c);
  yield* waitFlag(c, 'earthInPit');
  yield* go(c, 7);
  yield* dropIn(c, 1, 17, 'Fire to drop onto Earth');
  yield* waitFlag(c, 'earthHome');
  yield* go(c, 16, { max: 900 });
};
const earthIsCarried = function* (c) {
  yield* until(c, () => cellOpen(c), 0, 3000, 'the cell door');
  yield* go(c, 21);
  yield* until(c, () => landed(c, 6), IN_LEFT, 300, 'Earth to step into the upper pit');
  c.flag('earthInUpperPit');
  yield* until(c, () => landed(c, 10), 0, 1500, 'Fire to ride Earth down');
  yield* waitFlag(c, 'carrierReady');
  yield* jump(c, 1, { hold: 5, steerUntil: 20.9 });     // off the stone in its pocket
  yield* climbOnto(c, 'fire');
  yield* waitFlag(c, 'carried');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'Earth to get down');
  yield* waitFlag(c, 'leverOff');
  yield* go(c, 9, { max: 900 });
  yield* until(c, () => landed(c, 14), IN_LEFT, 600, 'Earth to drop down the pit column');
  c.flag('earthInPit');
  yield* until(c, () => landed(c, 18), 0, 900, 'Earth to go down with Fire');
  yield* go(c, 17, { max: 900 });
  c.flag('earthHome');
};

const HOPS = [[1, 1], [2, 3], [4, 4], [10, 2], [14, 8], [20, 20]];

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'earth'],
      scripts: { fire, earth },
      shortcuts: [
        { name: 'Earth goes down the upper trapdoor alone', scripts: { fire: fireRidesStoneOnly, earth: earthAlone }, maxTicks: 2500 },
        { name: 'Earth walks over the lava to the shafts', scripts: { fire: fireRidesStoneOnly, earth: earthOverLava }, maxTicks: 2500 },
        { name: 'Earth rides the first stone down himself', scripts: { fire: idle, earth: earthRidesStoneA }, maxTicks: 2000 },
        { name: 'Fire carries Earth across the stilts on his head', scripts: { fire: fireCarries, earth: earthIsCarried } },
        { name: 'Fire turns the lever off before riding Earth down', scripts: { fire: fireLeverTooSoon, earth } },
        { name: 'Fire rides the second stone without turning the lever off', scripts: { fire: fireSkipsTheLever, earth } },
        ...HOPS.map(([h, r]) => ({ name: `Fire hops on the first stone (${h}/${r})`, scripts: { fire: upperBounce(h, r), earth } })),
        ...HOPS.map(([h, r]) => ({ name: `Fire hops on the second stone (${h}/${r})`, scripts: { fire: lowerBounce(h, r), earth } })),
      ],
    },
  ],
  roles: {
    'fire,earth': {
      fire: 'The only rider: rides each stone down and Earth down, flies back up after each, and turns the lever.',
      earth: 'The only heavy body with legs: carries Fire down, drops alone through the stilts and pushes the stone into the pit.',
    },
  },
};
