// Living Stones: Fire, Water and Air hang at the top of a draught, and whoever hangs there is the
// only floor over the moat and the only step up the wall. Only Air hangs in the gentle draught over
// moat 1 (and Air can carry Earth); the stone in the well can never use its own head, so the last
// one up rides the strong updraft, which needs Earth on the keel and both high plates held.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, leap, until, wait, waitFlag } from '../../kit.mjs';

/** Float in the draught whose column is tile x until pred() holds. */
function* hover(c, x, pred, max = 3000, what = 'hovering') {
  const goal = x * TILE + TILE / 2;
  for (let t = 0; t < max; t++) {
    if (pred()) return;
    const d = goal - c.cx;
    yield d > 3 ? IN_RIGHT : d < -3 ? IN_LEFT : 0;
  }
  throw new Error(`${c.me.element} gave up ${what} at ${c.tx.toFixed(2)}`);
}
/** Settled near the top of a column: not grounded, inside it, above the bank. */
const floating = (p, x) => p.grounded === 0 && Math.abs(p.x / TILE - x) < 0.6 && p.y < 15.2 * TILE - 30;

/** Jump from where you stand onto the head of whoever floats at column x. */
function* boardStone(c, x) {
  yield* leap(c, x);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on the stone');
  yield* wait(c, 2);
}
/** Off a bobbing stone's head: re-press Jump until the jump actually starts, then hold it. */
function* jumpOff(c, dir, toX, max = 90) {
  const goal = toX * TILE + TILE / 2;
  const steer = () => (dir > 0 ? (c.cx < goal ? IN_RIGHT : 0) : (c.cx > goal ? IN_LEFT : 0));
  let t = 0;
  for (; t < 40 && !(c.me.vy < -7); t++) yield (t % 2 === 0 ? IN_JUMP : 0);
  if (!(c.me.vy < -7)) throw new Error(`${c.me.element} could not jump off the stone (at ${c.tx.toFixed(2)})`);
  for (let h = 0; h < 16; h++) yield IN_JUMP | steer();
  for (; t < max + 40; t++) {
    if (c.me.grounded === 1 && c.me.vy >= 0) return;
    yield steer();
  }
  throw new Error(`${c.me.element} jump off the stone never landed (at ${c.tx.toFixed(2)})`);
}
/** Off a stone's head and up the wall onto bank C. */
function* upTheWall(c, toX) {
  yield* jumpOff(c, 1, toX);
  if (c.bottom > 12 * TILE + 1) throw new Error(`${c.me.element} fell short of bank C (at ${c.tx.toFixed(2)}, feet ${(c.bottom / TILE).toFixed(2)})`);
}

/** Climb: stand on Air's head at the lip, ride into the well, jump up the wall, take a plate. */
function* climb(c, plate, upFlag) {
  yield* waitFlag(c, `air-at-lip-${c.me.element}`);
  yield* go(c, 21.6);
  yield* boardStone(c, 22.9);
  // Ride in, edge right against the wall (clear of the lip roof), and jump at the top of the bob.
  yield* until(c, () => c.me.x >= 24.05 * TILE && c.me.grounded === 1 && c.me.y < 13.3 * TILE, IN_RIGHT, 600, `Air floating with ${c.me.element} aboard`);
  yield* upTheWall(c, 26.5);
  yield* go(c, plate);
  c.flag(upFlag);
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // 1. Over moat 1 on Air: only Air hangs in the gentle draught, and only Air can carry Earth.
  yield* go(c, 9);
  yield* waitFlag(c, 'airstone-earth');
  yield* boardStone(c, 10);
  yield* jump(c, 1, { steerUntil: 14 });
  c.flag('earth-over');
  // 2. Over the boulder, and push it back onto the keel (the first tile of bank B).
  yield* leap(c, 17.3);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 16 * TILE - 1, IN_RIGHT, 120, 'getting down past the boulder');
  yield* go(c, 16.8);
  yield* until(c, () => c.ent('stone').s.x <= 13 * TILE + 1 || c.tx < 14.3, IN_LEFT, 600, 'the boulder onto the keel');
  c.flag('keel');
  yield* go(c, 14.6);
  // 3. Third up the wall.
  yield* climb(c, 32, 'earth-up');
  yield* waitFlag(c, 'air-up');
  yield* go(c, 28);
  c.flag('earth-home');
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // Into the gentle draught: a stone for Earth, then for Fire (whose gem hangs over the moat).
  yield* go(c, 9.2);
  yield* hover(c, 10, () => floating(c.me, 10), 600, 'settling in the gentle draught');
  c.flag('airstone-earth');
  yield* hover(c, 10, () => c.has('earth-over'), 3000, 'while Earth crosses');
  c.flag('airstone');
  yield* hover(c, 10, () => c.has('f-over'), 3000, 'while Fire crosses');
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 120, 'stepping back to bank A');
  yield* waitFlag(c, 'keel');
  yield* go(c, 9.2);
  yield* jump(c, 1, { steerUntil: 16.5 });
  // Along bank B, over everybody, to the lip of the well.
  yield* go(c, 22.9);
  // Each climber gets on Air's head here and Air carries them into the draught: nobody can get onto
  // a floating head from under the lip roof, and nobody else floats high enough to be the step.
  for (const [who, up] of [['fire', 'fire-up'], ['water', 'water-up'], ['earth', 'earth-up']]) {
    c.flag(`air-at-lip-${who}`);
    yield* until(c, () => { const p = c.player(who); return p.grounded === 1 && Math.abs(p.y + 30 - c.me.y) < 3 && Math.abs(p.x + (who === 'earth' ? 13 : 11) - c.cx) < 20; }, 0, 900, `${who} on Air's head`);
    yield* hover(c, 24, () => c.has(up), 900, `carrying ${who} into the well`);
    if (who === 'earth') break;
    yield* until(c, () => c.me.grounded === 1, IN_LEFT, 120, 'stepping back to the lip');
    yield* go(c, 22.9);
  }
  // The updraft (boulder on the keel + three plates up top) carries the stone up last.
  yield* hover(c, 24, () => c.me.y + 28 <= 11.3 * TILE, 900, 'riding the updraft');
  yield* until(c, () => c.me.grounded === 1 && c.cx > 25 * TILE, IN_RIGHT, 120, 'stepping onto bank C');
  c.flag('air-up');
  yield* go(c, 26);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // Over moat 1 on Air's head: the only way up to the gem hanging over it.
  yield* waitFlag(c, 'airstone');
  yield* go(c, 9.1);
  yield* boardStone(c, 10);
  yield* jump(c, 1, { steerUntil: 17 });
  yield* go(c, 20.3);
  c.flag('f-over');
  yield* climb(c, 36, 'fire-up');
  yield* waitFlag(c, 'water-home');
  yield* go(c, 30);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // Moat 1 is three tiles: Water jumps it before anyone hangs in the draught.
  yield* go(c, 9.3);
  yield* jump(c, 1, { steerUntil: 15 });
  yield* go(c, 18.6);
  yield* climb(c, 34, 'water-up');
  yield* waitFlag(c, 'earth-home');
  yield* go(c, 29);
  c.flag('water-home');
};

// ---------------------------------------------------------------- shortcuts that must fail
const idle = function* (c) { yield* wait(c, 10); };
/** Water clears the spawn: over moat 1 before any draught runs. */
const waterAway = function* (c) { yield* go(c, 9.3); yield* jump(c, 1, { steerUntil: 15 }); yield* go(c, 16); };
const earthPushes = function* (c) {
  yield* until(c, () => c.ent('stone').s.x >= 6 * TILE + 1, IN_RIGHT, 600, 'the stone onto the anchor');
  c.flag('anchored');
  yield* go(c, 4.5);
};
/** Earth over moat 1 the intended way (on Air), then to tile x and waiting. */
function* earthOverTo(c, x) {
  yield* earthPushes(c);
  yield* waitFlag(c, 'airstone-earth');
  yield* leap(c, 8.5);
  yield* go(c, 9);
  yield* boardStone(c, 10);
  yield* jump(c, 1, { steerUntil: 14 });
  c.flag('earth-over');
  yield* go(c, x);
}
/** Air ferries Earth over moat 1 the intended way, then is back on bank B. */
function* airFerriesEarth(c) {
  yield* waitFlag(c, 'anchored');
  yield* waitFlag(c, 'w-over');
  yield* go(c, 3.3);
  yield* jump(c, 1, { steerUntil: 9.2 });
  yield* go(c, 9.2);
  yield* hover(c, 10, () => floating(c.me, 10), 600, 'settling in the gentle draught');
  c.flag('airstone-earth');
  yield* hover(c, 10, () => c.has('earth-over'), 3000, 'while Earth crosses');
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 120, 'stepping back to bank A');
  yield* go(c, 9.2);
  yield* jump(c, 1, { steerUntil: 13.5 });
}

/** Fire tries to float in the gentle draught for Earth. */
const fireFloatsForEarth = function* (c) {
  yield* waitFlag(c, 'anchored');
  yield* until(c, () => c.player('water').x > 13 * TILE, 0, 600, 'Water to clear the lip');
  yield* go(c, 9.2);
  yield* hover(c, 10, () => floating(c.me, 10), 600, 'settling in the gentle draught');
  c.flag('firestone');
  yield* hover(c, 10, () => false, 5000, 'carrying Earth');
};
const earthBoardsFire = function* (c) {
  yield* earthPushes(c);
  yield* waitFlag(c, 'firestone');
  yield* leap(c, 8.5);
  yield* go(c, 9);
  yield* boardStone(c, 10);
  yield* jump(c, 1, { steerUntil: 14 });
  yield* go(c, 17);
};

/** Fire stands at the lip of moat 1 and Earth jumps the moat from his head. */
const fireIsALadder = function* (c) {
  yield* waitFlag(c, 'anchored');
  yield* until(c, () => c.player('water').x > 13 * TILE, 0, 600, 'Water to clear the lip');
  yield* go(c, 9);
  c.flag('ladder');
  yield* wait(c, 3000);
};
const earthJumpsFromAHead = function* (c) {
  yield* earthPushes(c);
  yield* waitFlag(c, 'ladder');
  yield* leap(c, 8);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing beside Fire');
  yield* leap(c, 9);
  yield* until(c, () => c.me.grounded === 1 && c.bottom < 15.5 * TILE, 0, 120, 'standing on Fire');
  yield* jump(c, 1, { steerUntil: 15 });
  yield* go(c, 17);
};

/** Earth rides on Air's head while Air jumps and glides over moat 1. */
const fireOver = function* (c) {
  yield* until(c, () => c.player('water').x > 13 * TILE, 0, 600, 'Water to clear the lip');
  yield* go(c, 9.3); yield* jump(c, 1, { steerUntil: 15 }); yield* go(c, 20);
};
const airGlidesEarth = function* (c) {
  yield* waitFlag(c, 'anchored');
  yield* until(c, () => c.player('fire').x > 13 * TILE, 0, 900, 'Fire to clear the bank');
  yield* go(c, 3.3);
  yield* jump(c, 1, { steerUntil: 8.2 });
  yield* go(c, 8.6);
  c.flag('air-ready');
  yield* waitFlag(c, 'earth-on-air');
  yield* jump(c, 1, { steerUntil: 16 });
  yield* go(c, 17);
};
const earthRidesTheGlide = function* (c) {
  yield* earthPushes(c);
  yield* waitFlag(c, 'air-ready');
  yield* leap(c, 7.6);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing beside Air');
  yield* leap(c, 8.6);
  yield* until(c, () => c.me.grounded === 1 && c.bottom < 15.5 * TILE, 0, 120, 'standing on Air');
  c.flag('earth-on-air');
  yield* wait(c, 200);
  yield* go(c, 17);
};

/** At the wall: Fire on Water's head at the lip, jumping for bank C. */
const waterLadderAtLip = function* (c) {
  yield* go(c, 9.3); yield* jump(c, 1, { steerUntil: 15 });
  yield* go(c, 23);
  c.flag('ladder2');
  yield* wait(c, 3000);
};
const fireFromWatersHeadAtLip = function* (c) {
  yield* fireOver(c);
  yield* waitFlag(c, 'ladder2');
  yield* go(c, 21.5);
  yield* leap(c, 23);
  yield* until(c, () => c.me.grounded === 1 && c.bottom < 15.5 * TILE, 0, 120, 'standing on Water');
  yield* upTheWall(c, 27);
  yield* go(c, 31);
};

/** Air jumps for bank C from Earth's head, at the last spot before the lip roof. */
const airFromEarthsHead = function* (c) {
  yield* airFerriesEarth(c);
  yield* until(c, () => c.player('earth').x > 17.5 * TILE && c.player('earth').grounded === 1, 0, 3000, 'Earth at 18');
  yield* go(c, 16.5);
  yield* leap(c, 18);
  yield* until(c, () => c.me.grounded === 1 && c.bottom < 15.5 * TILE, 0, 120, 'standing on Earth');
  yield* jump(c, 1, { steerUntil: 27 });
  yield* go(c, 27);
};
const earthStandsAt18 = function* (c) { yield* earthOverTo(c, 18); yield* wait(c, 3000); };
const waterJumpsAhead = function* (c) { yield* go(c, 9.3); yield* jump(c, 1, { steerUntil: 15 }); yield* go(c, 22); c.flag('w-over'); };

/** Air alone, a run and a jump at the wall. */
const airJumpsTheWall = function* (c) {
  yield* airFerriesEarth(c);
  yield* go(c, 14);
  yield* until(c, () => c.player('earth').x > 16.5 * TILE, 0, 3000, 'Earth on the keel');
  yield* go(c, 18.6);
  for (let i = 0; i < 3; i++) {
    yield* go(c, 18.6);
    yield* jump(c, 1, { steerUntil: 27 });
    if (c.bottom <= 12 * TILE + 1) break;
  }
  yield* go(c, 27);
};
const earthToKeel = function* (c) { yield* earthOverTo(c, 17); yield* wait(c, 3000); };

/** The last stone without the keel: Earth goes home instead of holding it. */
const earthOffTheKeel = function* (c) {
  yield* earthOverTo(c, 15);
  c.flag('keel');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [
      { name: 'Fire floats for Earth in the gentle draught', scripts: { fire: fireFloatsForEarth, water: waterAway, earth: earthBoardsFire, air: idle } },
      { name: 'Earth jumps moat 1 from Fire\'s head on the bank', scripts: { fire: fireIsALadder, water: waterAway, earth: earthJumpsFromAHead, air: idle } },
      { name: 'Air glides Earth over moat 1', scripts: { fire: fireOver, water: waterAway, earth: earthRidesTheGlide, air: airGlidesEarth } },
      { name: 'Fire climbs the wall from Water\'s head at the lip', scripts: { fire: fireFromWatersHeadAtLip, water: waterLadderAtLip, earth: idle, air: idle } },
      { name: 'Air climbs the wall from Earth\'s head', scripts: { fire: idle, water: waterJumpsAhead, earth: earthStandsAt18, air: airFromEarthsHead } },
      { name: 'Air jumps the wall alone', scripts: { fire: idle, water: waterJumpsAhead, earth: earthToKeel, air: airJumpsTheWall } },
      { name: 'The last stone rides up without Earth on the keel', scripts: { fire, water, earth: earthOffTheKeel, air } },
    ],
  }],
  roles: {
    'fire,water,earth,air': {
      fire: 'Rides Air over moat 1 for his gem, climbs the wall on Water\'s head and holds a high plate.',
      water: 'The first stone in the well; climbs on Air\'s head and holds the other high plate.',
      earth: 'Puts the boulder on the anchor, rides Air over moat 1 and holds the keel.',
      air: 'The only stone the gentle draught holds up (Earth\'s ferry), then the last stone in the well, carried up by the updraft.',
    },
  },
};
