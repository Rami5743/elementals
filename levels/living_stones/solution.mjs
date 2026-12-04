// Living Stones: Fire, Water and Air hang at the top of a draught, and whoever hangs there is the
// only floor over the moat and the only step up the wall. Only Air hangs in the gentle draught over
// moat 1 (and Air can carry Earth); the stone in the well can never use its own head, so the last
// one up rides the strong updraft, which needs Earth on the keel and both high plates held.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, leap, run, until, wait, waitFlag } from '../../kit.mjs';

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
  c.flag(`${c.me.element}-on-wall`);
  // The nearest plate switches off the well's draught: cross it only once Air is out of the well.
  if (c.me.element !== 'earth') yield* until(c, () => c.player('air').grounded === 1, 0, 600, 'Air out of the well');
  yield* go(c, plate);
  c.flag(upFlag);
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // 1. Over moat 1 on Air: only Air hangs in the gentle draught, and only Air can carry Earth.
  yield* waitFlag(c, 'airstone-earth');
  yield* go(c, 9);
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
  yield* climb(c, 34, 'earth-up');
  yield* waitFlag(c, 'air-up');
  yield* go(c, 28);
  c.flag('earth-home');
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // Into the gentle draught: a stone for Earth, then for Fire and Water (whose gems hang over it).
  yield* hover(c, 10, () => floating(c.me, 10), 600, 'settling in the gentle draught');
  c.flag('airstone-earth');
  yield* hover(c, 10, () => c.has('earth-over'), 3000, 'while Earth crosses');
  c.flag('airstone');
  yield* hover(c, 10, () => c.has('f-over'), 3000, 'while Fire crosses');
  c.flag('airstone-water');
  yield* hover(c, 10, () => c.has('w-over'), 3000, 'while Water crosses');
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 120, 'stepping back to bank A');
  yield* go(c, 9.2);
  yield* jump(c, 1, { steerUntil: 16.5 });
  // Along bank B, over everybody, to the lip of the well.
  yield* go(c, 22.9);
  // Each climber gets on Air's head here and Air carries them into the draught: nobody can get onto
  // a floating head from under the lip roof, and nobody else floats high enough to be the step.
  for (const [who, up] of [['fire', 'fire-up'], ['water', 'water-up'], ['earth', 'earth-up']]) {
    c.flag(`air-at-lip-${who}`);
    yield* until(c, () => { const p = c.player(who); return p.grounded === 1 && Math.abs(p.y + 30 - c.me.y) < 3 && Math.abs(p.x + (who === 'earth' ? 13 : 11) - c.cx) < 20; }, 0, 900, `${who} on Air's head`);
    if (who === 'earth') {
      yield* hover(c, 24, () => c.has('earth-up'), 900, 'carrying Earth into the well');
      break;
    }
    yield* hover(c, 24, () => c.has(`${who}-on-wall`), 900, `carrying ${who} into the well`);
    yield* until(c, () => c.me.grounded === 1, IN_LEFT, 120, 'stepping back to the lip');
    yield* go(c, 22.9);
    yield* until(c, () => c.has(up), 0, 900, `${who} on a plate`);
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
  yield* waitFlag(c, 'keel');
  yield* go(c, 9.1);
  yield* boardStone(c, 10);
  yield* jump(c, 1, { steerUntil: 17.5 });
  yield* go(c, 20.3);
  c.flag('f-over');
  yield* climb(c, 38, 'fire-up');
  yield* waitFlag(c, 'water-home');
  yield* go(c, 30);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // Over moat 1 on Air's head too: her gem hangs over it, out of reach of a jump from the bank.
  yield* waitFlag(c, 'airstone-water');
  yield* go(c, 9.1);
  yield* boardStone(c, 10);
  yield* jump(c, 1, { steerUntil: 17 });
  yield* go(c, 18.6);
  c.flag('w-over');
  yield* climb(c, 36, 'water-up');
  yield* waitFlag(c, 'earth-home');
  yield* go(c, 29);
  c.flag('water-home');
};

// ---------------------------------------------------------------- shortcuts that must fail
const idle = function* (c) { yield* wait(c, 10); };
/** Water over moat 1 before any draught matters, then to tile x. */
function* waterOver(c, x) { yield* go(c, 9.3); yield* jump(c, 1, { steerUntil: 15 }); yield* go(c, x); }
/** Fire over moat 1 on his own (three tiles) once Water has gone, then to tile x. */
function* fireOver(c, x) {
  yield* until(c, () => c.player('water').x > 13 * TILE, 0, 600, 'Water to clear the lip');
  yield* go(c, 9.3); yield* jump(c, 1, { steerUntil: 15 }); yield* go(c, x);
}

/** Fire tries to hang in the gentle draught as Earth's stone: it holds up only Air. */
const fireFloatsForEarth = function* (c) {
  yield* until(c, () => c.player('air').x > 13 * TILE, 0, 600, 'Air to clear the lip');
  yield* go(c, 9.2);
  yield* hover(c, 10, () => floating(c.me, 10), 600, 'settling in the gentle draught');
  c.flag('firestone');
  yield* hover(c, 10, () => false, 5000, 'carrying Earth');
};
const earthBoardsFire = function* (c) {
  yield* go(c, 8.6);
  yield* waitFlag(c, 'firestone');
  yield* boardStone(c, 10);
  yield* jump(c, 1, { steerUntil: 14 });
  yield* go(c, 17);
};

/** Fire stands at the lip of moat 1 and Earth jumps the moat from his head. */
const fireIsALadder = function* (c) {
  yield* until(c, () => c.player('water').x > 13 * TILE, 0, 600, 'Water to clear the lip');
  yield* go(c, 9.2);
  c.flag('ladder');
  yield* wait(c, 3000);
};
const earthJumpsFromAHead = function* (c) {
  yield* go(c, 7.6);
  yield* waitFlag(c, 'ladder');
  yield* leap(c, 9);
  yield* until(c, () => c.me.grounded === 1 && c.bottom < 15.5 * TILE, 0, 120, 'standing on Fire');
  yield* jump(c, 1, { steerUntil: 15 });
  yield* go(c, 17);
};

/** Water is the step up the wall instead of Air: she carries Fire into the well. */
const waterIsTheStep = function* (c) {
  yield* waterOver(c, 22.9);
  c.flag('water-at-lip');
  yield* until(c, () => { const p = c.player('fire'); return p.grounded === 1 && Math.abs(p.y + 30 - c.me.y) < 3; }, 0, 900, 'Fire on Water\'s head');
  yield* hover(c, 24, () => false, 1500, 'carrying Fire');
};
const fireRidesWater = function* (c) {
  yield* fireOver(c, 20.3);
  yield* waitFlag(c, 'water-at-lip');
  yield* go(c, 21.6);
  yield* boardStone(c, 22.9);
  yield* until(c, () => c.me.x >= 24.05 * TILE && c.me.grounded === 1, IN_RIGHT, 600, 'riding Water into the well');
  // Jump at the very top of Water's bob: learn its highest point, then wait for it.
  let top = Infinity;
  for (let t = 0; t < 120; t++) { top = Math.min(top, c.player('water').y); yield IN_RIGHT; }
  yield* until(c, () => c.player('water').y <= top + 4 && c.me.grounded === 1, IN_RIGHT, 300, 'the top of the bob');
  yield* upTheWall(c, 26.5);
  yield* go(c, 30);
};

/** Air jumps for bank C from a partner's head at the lip. */
const waterLadderAtLip = function* (c) {
  yield* waterOver(c, 22.9);
  c.flag('ladder2');
  yield* wait(c, 3000);
};
const airFromWatersHead = function* (c) {
  yield* until(c, () => c.player('fire').x > 13 * TILE && c.player('water').x > 13 * TILE, 0, 900, 'the others over moat 1');
  yield* go(c, 9.2);
  yield* jump(c, 1, { steerUntil: 16.5 });
  yield* waitFlag(c, 'ladder2');
  yield* go(c, 21.6);
  yield* leap(c, 22.9);
  yield* until(c, () => c.me.grounded === 1 && c.bottom < 15.5 * TILE, 0, 120, 'standing on Water');
  yield* jump(c, 1, { steerUntil: 27 });
  yield* go(c, 27);
};
/** Air jumps for bank C from a partner's head just short of the lip roof. */
const fireLadderShort = function* (c) {
  yield* fireOver(c, 20.4);
  c.flag('ladder3');
  yield* wait(c, 3000);
};
const airFromFiresHead = function* (c) {
  yield* until(c, () => c.player('fire').x > 13 * TILE && c.player('water').x > 13 * TILE, 0, 900, 'the others over moat 1');
  yield* go(c, 9.2);
  yield* jump(c, 1, { steerUntil: 16.5 });
  yield* waitFlag(c, 'ladder3');
  yield* go(c, 18.6);
  yield* leap(c, 20.4);
  yield* until(c, () => c.me.grounded === 1 && c.bottom < 15.5 * TILE, 0, 120, 'standing on Fire');
  yield* jump(c, 1, { steerUntil: 27 });
  yield* go(c, 27);
};
/** Air alone: a running jump at the wall. */
const airJumpsTheWall = function* (c) {
  yield* until(c, () => c.player('fire').x > 13 * TILE && c.player('water').x > 13 * TILE, 0, 900, 'the others over moat 1');
  yield* go(c, 9.2);
  yield* jump(c, 1, { steerUntil: 16.5 });
  yield* go(c, 18);
  yield* run(c, 23.4);
  yield* jump(c, 1, { steerUntil: 27 });
  yield* go(c, 27);
};

/** Nobody puts the boulder on the keel: Earth climbs with the others and Air is left in the well. */
const earthSkipsTheBoulder = function* (c) {
  yield* waitFlag(c, 'airstone-earth');
  yield* go(c, 9);
  yield* boardStone(c, 10);
  yield* jump(c, 1, { steerUntil: 14 });
  c.flag('earth-over');
  c.flag('keel');
  yield* go(c, 14.2);
  yield* climb(c, 34, 'earth-up');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [
      { name: 'Fire hangs in the gentle draught for Earth', scripts: { fire: fireFloatsForEarth, water: idle, earth: earthBoardsFire, air: function* (c) { yield* go(c, 9.3); yield* jump(c, 1, { steerUntil: 15 }); yield* go(c, 16); } } },
      { name: 'Air climbs from Water\'s head at the lip', scripts: { fire: function* (c) { yield* fireOver(c, 17); }, water: waterLadderAtLip, earth: idle, air: airFromWatersHead } },
      { name: 'Air climbs from Fire\'s head short of the lip roof', scripts: { fire: fireLadderShort, water: function* (c) { yield* waterOver(c, 16); }, earth: idle, air: airFromFiresHead } },
      { name: 'Air jumps the wall alone', scripts: { fire: function* (c) { yield* fireOver(c, 15.5); }, water: function* (c) { yield* waterOver(c, 16.5); }, earth: idle, air: airJumpsTheWall } },
      { name: 'No boulder on the keel: Earth climbs too', scripts: { fire, water, earth: earthSkipsTheBoulder, air } },
    ],
  }],
  roles: {
    'fire,water,earth,air': {
      fire: 'Rides Air over moat 1 for his gem, climbs the wall on Air\'s head, holds a high plate.',
      water: 'Jumps moat 1, climbs the wall on Air\'s head, holds a high plate.',
      earth: 'Rides Air over moat 1, puts the boulder on the keel, climbs on Air\'s head, holds the third high plate.',
      air: 'The stone: the only one the gentle draught holds up and the only one who hangs high enough in the well; left behind every time, it comes up last on the updraft.',
    },
  },
};
