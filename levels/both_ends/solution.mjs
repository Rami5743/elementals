// Both Ends: one stone is the heavy key at both ends of the lift.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const F = 4000;
const liftAt = (c, row) => Math.abs(c.ent('lift').s.y - row * TILE) < 2;

const keyLowOn = (c) => c.ent('keyLow').s.on === 1;
const stoneDown = (c) => c.ent('stoneLow').s.on === 1;
const gateOpen = (c) => c.ent('gate').s.open >= 120;
const frozen = (c) => c.ent('pool').s.on === 1;

/**
 * Ride the two-wide lift from the hall to the loft, standing on `slot` (3 = far side, 4 = near
 * side). The far rider boards first and calls `tag`; the near rider waits for it.
 */
function* rideUp(c, slot, to, tag) {
  yield* go(c, slot === 3 ? 5 : 6);
  if (slot === 4) yield* waitFlag(c, tag + 'Ready');
  else c.flag(tag + 'Ready');
  for (;;) {
    yield* until(c, () => liftAt(c, 18), 0, F, 'the lift at the bottom');
    if (slot === 4) yield* until(c, () => c.has(tag + 'Aboard') || !liftAt(c, 18), 0, 120, 'the far rider aboard');
    if (!liftAt(c, 18)) continue;
    yield* jump(c, -1, { hold: 10, steerUntil: slot });
    yield* until(c, () => c.me.grounded === 1, 0, 60, 'landing');
    if (c.bottom <= 18 * TILE + 1) break; // aboard
    yield* go(c, slot === 3 ? 5 : 6); // missed it: back off and wait for the next one
  }
  yield* go(c, slot, { noHop: true });
  if (slot === 3) c.flag(tag + 'Aboard');
  yield* until(c, () => c.bottom <= 6 * TILE + 1 && c.me.grounded === 1 && liftAt(c, 6), 0, F, 'the lift at the top');
  if (slot === 3) {
    const partner = c.state.players.find((p) => p !== c.me && Math.abs(p.y + p.h - c.bottom) < 3 && Math.abs(p.x / TILE - 4) < 0.8);
    if (partner) yield* until(c, () => partner.x > 6 * TILE, 0, 200, 'the near rider off');
  }
  yield* go(c, to);
}

/** Hop over the sludge under the gate, from x 22 to x 24. */
function* overSludge(c) {
  yield* go(c, 22);
  yield* jump(c, 1, { hold: 12, steerUntil: 24 });
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // mount Fire, who waits at x 10
  yield* waitFlag(c, 'fireReady');
  yield* go(c, 8.6);
  yield* jump(c, 1, { steerUntil: 10 });
  c.flag('earthAboard');
  yield* until(c, () => c.has('ferried'), 0, F, 'the ferry');
  yield* jump(c, 1, { steerUntil: 18 });
  yield* go(c, 18);
  c.flag('earthOn');
  yield* until(c, () => stoneDown(c), 0, F, 'the stone to come down');
  // back onto Fire, who waits at x 17
  yield* waitFlag(c, 'fireBack');
  yield* jump(c, -1, { steerUntil: 17 });
  c.flag('earthAboard2');
  yield* until(c, () => c.has('ferried2'), 0, F, 'the ferry home');
  yield* jump(c, -1, { steerUntil: 8 });
  yield* rideUp(c, 4, 6, 'pair2');
  yield* jump(c, 0); // the gem over the landing
  yield* go(c, 9);
  yield* until(c, () => frozen(c), 0, F, 'the pool to freeze');
  yield* go(c, 18);
  c.flag('earthHigh');
  yield* until(c, () => c.has('fireHome') && c.has('waterHome'), 0, F, 'the others home');
  yield* go(c, 19);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 10);
  c.flag('fireReady');
  yield* waitFlag(c, 'earthAboard');
  yield* go(c, 17);
  c.flag('ferried');
  yield* until(c, () => c.has('earthOn'), 0, F, 'earth on the key');
  yield* go(c, 16);
  yield* jump(c, 0); // the gem over the pocket
  yield* until(c, () => stoneDown(c), 0, F, 'the stone down');
  yield* go(c, 17);
  c.flag('fireBack');
  yield* waitFlag(c, 'earthAboard2');
  yield* go(c, 9);
  c.flag('ferried2');
  yield* wait(c, 30);
  yield* rideUp(c, 3, 6, 'pair2');
  yield* until(c, () => c.has('earthHigh') && gateOpen(c) && frozen(c), 0, F, 'the gate');
  yield* go(c, 17);
  yield* overSludge(c);
  yield* go(c, 30);
  c.flag('fireHome');
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* until(c, () => keyLowOn(c), 0, F, 'the lift to run');
  yield* rideUp(c, 4, 10, 'pair1');
  yield* jump(c, 0); // the gem over the landing
  yield* go(c, 16);
  c.flag('waterPad');
  // stay on the pad until Earth is upstairs, then step aside: the pool keeps 10 s
  yield* until(c, () => c.player('earth').y < 7 * TILE && c.player('earth').x > 9 * TILE, 0, F, 'earth upstairs');
  yield* go(c, 20);
  yield* until(c, () => gateOpen(c), 0, F, 'the gate');
  yield* overSludge(c);
  yield* go(c, 32);
  c.flag('waterHome');
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* until(c, () => keyLowOn(c), 0, F, 'the lift to run');
  yield* rideUp(c, 3, 9, 'pair1');
  yield* until(c, () => frozen(c), 0, F, 'the pool to freeze');
  yield* overSludge(c);
  yield* go(c, 27);
  yield* jump(c, 0); // the gem by the turbine
  yield* go(c, 28);
  yield* until(c, () => stoneDown(c), 0, F, 'the stone to go down');
  yield* go(c, 34);
};


// ---- shortcuts that must fail ----

/** Earth tries to reach the lift key by herself, jumping the lava under its low roof. */
const earthJumpsTheLava = function* (c) {
  yield* go(c, 9);
  yield* jump(c, 1, { steerUntil: 17 });
  yield* go(c, 18);
};
const idle = function* (c) { yield* wait(c, 10); };

/** A tower of all four under the lift shaft at the start, Air on top, everyone jumping in turn. */
const towerEarth = function* (c) {
  yield* waitFlag(c, 'cleared');
  yield* go(c, 3.5, { noHop: true });
  c.flag('base');
  yield* waitFlag(c, 'top');
  yield* wait(c, 20, IN_JUMP);
};
/** Climb onto the tower from `from`, once `below` is on it, centre on them; then jump `delay` ticks after the top is set. */
const towerClimber = (from, cleared, below, onto, after, delay) => function* (c) {
  yield* go(c, from);
  if (cleared) c.flag(cleared);
  yield* waitFlag(c, below);
  if (from > 3.5) yield* go(c, 5.4, { noHop: true });
  const under0 = () => { const p = c.player(onto); return p.x + (onto === 'earth' ? 13 : 11); };
  if (onto === 'fire') {
    // rise straight up first (the hall ceiling caps the arc here), then steer in over Fire
    yield IN_JUMP;
    for (let i = 0; i < 60 && c.me.grounded !== 1; i++) yield IN_JUMP | (c.me.vy >= -2 ? (c.cx < under0() - 1 ? IN_RIGHT : 0) : 0);
  } else {
    yield* jump(c, from < 3.5 ? 1 : -1, { steerUntil: 3.5 });
  }
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'a landing');
  const under = () => { const p = c.player(onto); return p.x + (onto === 'earth' ? 13 : 11); };
  for (let i = 0; i < 120 && Math.abs(c.cx - under()) > 1.5; i++) yield c.cx < under() ? IN_RIGHT : IN_LEFT;
  yield* wait(c, 10);
  c.flag(after);
  if (after !== 'top') yield* waitFlag(c, 'top');
  yield* wait(c, delay);
  yield* wait(c, 20, IN_JUMP);
};
const towerWater = towerClimber(10, null, 'base', 'earth', 'w_on', 16);
const towerFire = towerClimber(2, null, 'w_on', 'water', 'f_on', 32);
const towerAirClimb = towerClimber(1, 'cleared', 'f_on', 'fire', 'top', 48);
const towerAir = function* (c) {
  yield* towerAirClimb(c);
  yield* until(c, () => c.bottom <= 6 * TILE, 0, 200, 'the loft floor (the lift caps the shaft)');
  yield* go(c, 28);
};

/** Fire stands under the gate as the stone leaves, to hold it on his head for Earth. */
const fireHoldsTheGate = function* (c) {
  yield* go(c, 10);
  c.flag('fireReady');
  yield* waitFlag(c, 'earthAboard');
  yield* go(c, 17);
  c.flag('ferried');
  yield* until(c, () => c.has('earthOn'), 0, F, 'earth on the key');
  yield* go(c, 9);
  yield* until(c, () => c.player('water').y < 7 * TILE && c.player('air').y < 7 * TILE, 0, F, 'the others up');
  yield* rideUp(c, 3, 6, 'pairF');
  yield* until(c, () => frozen(c), 0, F, 'the pool');
  yield* until(c, () => c.player('air').x > 25 * TILE, 0, F, 'air past the gate');
  yield* go(c, 22);
  c.flag('fireAtGate');
  yield* go(c, 23.5, { noHop: true }); // under the gate, where the sludge is
  yield* wait(c, 600);
};
const waterForTheHold = function* (c) {
  yield* until(c, () => keyLowOn(c), 0, F, 'the lift to run');
  yield* rideUp(c, 4, 16, 'pair1');
};
const airForTheHold = function* (c) {
  yield* until(c, () => keyLowOn(c), 0, F, 'the lift to run');
  yield* rideUp(c, 3, 9, 'pair1');
  yield* until(c, () => frozen(c), 0, F, 'the pool to freeze');
  yield* overSludge(c);
  yield* go(c, 27);
  yield* waitFlag(c, 'fireAtGate');
  yield* wait(c, 20);
  yield* go(c, 28);
  yield* until(c, () => c.player('fire').dead || c.ent('gate').s.open < 120, 0, F, 'the stone to go');
  yield* go(c, 34);
};
const earthForTheHold = function* (c) {
  yield* waitFlag(c, 'fireReady');
  yield* go(c, 8.6);
  yield* jump(c, 1, { steerUntil: 10 });
  c.flag('earthAboard');
  yield* until(c, () => c.has('ferried'), 0, F, 'the ferry');
  yield* jump(c, 1, { steerUntil: 18 });
  yield* go(c, 18);
  c.flag('earthOn');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Earth jumps the lava to the lift key alone', scripts: { earth: earthJumpsTheLava, fire: idle, water: idle, air: idle }, maxTicks: 1200 },
        { name: 'a tower of four climbs the lift shaft before anyone holds the key', scripts: { earth: towerEarth, water: towerWater, fire: towerFire, air: towerAir }, maxTicks: 2400 },
        { name: 'Fire holds the gate on his head as the stone leaves', scripts: { fire: fireHoldsTheGate, water: waterForTheHold, air: airForTheHold, earth: earthForTheHold }, maxTicks: 4000 },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Carries Earth over the lava to the lift key, and back again once the stone has taken her place.',
      water: 'Freezes the pool upstairs so Earth can reach the door key.',
      earth: 'Holds the lift for the others, then holds the door for them once the stone is down.',
      air: 'Spins the turbine that sends the stone down.',
    },
  },
};

/** Pieces for recovery.mjs. */
export const parts = { F, rideUp, overSludge, liftAt, keyLowOn, stoneDown, gateOpen, frozen, scripts: { fire, water, earth, air } };
