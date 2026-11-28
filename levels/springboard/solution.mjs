// Springboard: every way up is four tiles, and only a boost (the rider jumps a moment after the
// one underneath) gets there. Whoever stands in the liquid at the foot of a shaft is the springboard,
// and the springboard always stays behind.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, drop, go, interact, jump, leap, until, wait, waitFlag } from '../../kit.mjs';
import { climbAboard, rideAlong } from '../_lib.mjs';

const MID = 13 * TILE;   // middle floor (feet)
const TOP = 9 * TILE;    // top floor (feet)

/** Up the two steps to the raised corridor in front of the lava shaft. */
function* upSteps(c, x) {
  yield* go(c, 27);
  yield* jump(c, 1, { hold: 20, steerUntil: 28.3 });
  yield* jump(c, 1, { hold: 14, steerUntil: 29.5 });
  yield* go(c, x);
}

/** Be the springboard: wait for the partner on our head, then jump at full height. */
function* springboard(c, flag) {
  yield* waitFlag(c, flag);
  yield* wait(c, 4);
  yield* jump(c, 0, { hold: 30 });
}

/** Be the rider: wait until the springboard leaves the ground, then jump `delay` ticks later
 *  (anything from 1 to 24 ticks works; 0 or less is a plain jump off a head, and falls short). */
function* ride(c, partner, delay = 12) {
  yield* until(c, () => c.player(partner).grounded === 0, 0, 600, `${partner} to jump`);
  if (delay > 0) yield* wait(c, delay);
  yield* jump(c, 0, { hold: 30 });
}

/** Jump straight up off a partner who stays put (no boost). */
function* headJump(c) {
  yield* jump(c, 0, { hold: 30 });
}

/** Ride a gale up a one-wide column at `x`, then step off to `exitX` once the feet clear `floor`. */
function* galeUp(c, x, exitX, floor) {
  const goal = x * TILE + TILE / 2;
  for (let t = 0; c.bottom >= floor - 6; t++) {
    const d = goal - c.cx;
    yield (t < 12 ? IN_JUMP : 0) | (Math.abs(d) < 3 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT);
    if (t > 300) throw new Error(`the gale at x=${x} never lifted ${c.me.element}`);
  }
  const dir = exitX > x ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => c.me.grounded === 1 && c.bottom === floor, dir, 300, `${c.me.element} to step off the gale`);
  yield* go(c, exitX);
}

function* expectFloor(c, floor, where) {
  yield* until(c, () => c.me.grounded === 1 && (c.bottom === floor || c.me.vy === 0), 0, 200, `${c.me.element} to land`);
  yield* wait(c, 20);
  if (c.bottom !== floor) throw new Error(`${c.me.element} did not reach ${where} (feet at ${c.bottom}, wanted ${floor}, x=${c.tx.toFixed(2)}, water y=${c.player("water").y} x=${(c.player("water").x/32).toFixed(2)})`);
}

// ---- phase 1: Fire throws Water up the lava shaft, Water starts the gale for Fire ----------------

function* fireOpening(c) {
  yield* upSteps(c, 33);                 // the lava foot: only Fire can stand here
  c.flag('fireInLava');
  yield* springboard(c, 'mounted1');
  yield* go(c, 29);
  yield* go(c, 4);
  c.flag('fireAtGale');
  yield* until(c, () => c.ent('fan1').s.on === 1, 0, 1200, 'the gale to start');
  yield* galeUp(c, 5, 7, MID);
  c.flag('fireUp');
}

function* waterOpening(c) {
  yield* waitFlag(c, 'fireInLava');
  yield* upSteps(c, 32);
  yield* climbAboard(c, 'fire');
  c.flag('mounted1');
  yield* ride(c, 'fire');
  yield* expectFloor(c, MID, 'the middle floor');
  yield* go(c, 8);
  yield* waitFlag(c, 'fireAtGale');
  yield* interact(c);                    // the gale runs for five seconds
  yield* waitFlag(c, 'fireUp');
}

// ---- the solution --------------------------------------------------------------------------------

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* fireOpening(c);
  // Water goes back down to freeze the pool. When it is on the pad, start the gale for it and
  // race to the ice: the pool starts thawing the moment Water steps off the pad.
  yield* go(c, 8);
  yield* waitFlag(c, 'waterOnPad');
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 300, 'the pool to freeze');
  yield* interact(c);
  c.flag('galeForWater');
  yield* go(c, 35);
  yield* go(c, 36);                      // standing on the frozen pool: Fire is the springboard now
  c.flag('fireOnIce');
  yield* springboard(c, 'mounted2');
  yield* go(c, 34);                      // off the ice before it thaws
  yield* go(c, 6);
  yield* leap(c, 4);                     // over the gale hole
  yield* go(c, 3);
  yield* until(c, () => c.ent('fan2').s.on === 1, 0, 1500, 'the second gale');
  yield* galeUp(c, 2, 4, TOP);
  yield* go(c, 8);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waterOpening(c);
  // Give up the middle floor: down to the freeze pad.
  yield* go(c, 24);
  yield* drop(c);
  yield* go(c, 10);
  c.flag('waterOnPad');
  yield* waitFlag(c, 'galeForWater');
  yield* go(c, 6);
  yield* galeUp(c, 5, 6, MID);
  yield* go(c, 35);
  yield* waitFlag(c, 'fireOnIce');
  yield* climbAboard(c, 'fire');
  c.flag('mounted2');
  yield* ride(c, 'fire');
  yield* expectFloor(c, TOP, 'the top floor');
  yield* go(c, 27);                      // wade the strip
  yield* interact(c);                    // the second gale, for Fire
  yield* go(c, 19);
};

// ---- shortcuts that must fail ----------------------------------------------------------------------

/** The obvious plan at the water shaft: Water stands in its own pool and throws Fire up. */
const fireThrownUpWaterShaft = function* (c) {
  yield* fireOpening(c);
  yield* go(c, 35);
  yield* waitFlag(c, 'waterInPool');
  yield* climbAboard(c, 'water');
  c.flag('mountedW');
  yield* ride(c, 'water');
  yield* expectFloor(c, TOP, 'the top floor');
  yield* go(c, 37);
  // a full running jump over the strip, for the lever and the doors
  for (let t = 0; t < 60 && c.me.grounded; t++) yield IN_LEFT | (c.cx < 35.6 * TILE ? IN_JUMP : 0);
  yield* jump(c, -1, { hold: 30, steerUntil: 27 });
  yield* go(c, 27);
  yield* interact(c);
  yield* go(c, 8);
};
const waterSpringboardsInPool = function* (c) {
  yield* waterOpening(c);
  yield* go(c, 36);
  c.flag('waterInPool');
  yield* springboard(c, 'mountedW');
  yield* wait(c, 600);
};

/** No timing: Water stands on Fire in the lava and simply jumps off its head. */
const fireStandsStill = function* (c) {
  yield* upSteps(c, 33);
  c.flag('fireInLava');
  yield* wait(c, 3000);
};
const waterHeadJumps = function* (c) {
  yield* waitFlag(c, 'fireInLava');
  yield* upSteps(c, 32);
  for (let i = 0; i < 3; i++) {
    yield* climbAboard(c, 'fire');
    yield* headJump(c);
    if (c.bottom === MID) break;
  }
  yield* expectFloor(c, MID, 'the middle floor');
};

/** Water is the springboard on the corridor floor beside the lava and throws Fire in sideways. */
const waterBesideLava = function* (c) {
  yield* upSteps(c, 32);
  c.flag('waterReady');
  yield* waitFlag(c, 'mountedS');
  yield* wait(c, 4);
  yield* jump(c, 0, { hold: 30 });
  yield* wait(c, 3000);
};
const fireThrownSideways = function* (c) {
  yield* waitFlag(c, 'waterReady');
  yield* upSteps(c, 31);
  yield* climbAboard(c, 'water');
  c.flag('mountedS');
  yield* until(c, () => c.player('water').grounded === 0, 0, 600, 'water to jump');
  yield* wait(c, 10);
  yield* jump(c, 1, { hold: 30 });       // jump and lean into the shaft
  yield* expectFloor(c, MID, 'the middle floor');
};

/** A boost on the ground floor, under the drop ledge in the middle floor (seven tiles up). */
const fireUnderTheDrop = function* (c) {
  yield* go(c, 24);
  c.flag('fireReady');
  yield* springboard(c, 'mountedD');
  yield* wait(c, 3000);
};
const waterBoostsAtTheDrop = function* (c) {
  yield* waitFlag(c, 'fireReady');
  yield* go(c, 23);
  yield* climbAboard(c, 'fire');
  c.flag('mountedD');
  yield* ride(c, 'fire', 14);
  yield* expectFloor(c, MID, 'the middle floor');
};

/** Skip the freeze: on the middle floor, Fire throws Water into the hole of the idle second gale. */
const fireBesideGaleTwo = function* (c) {
  yield* fireOpening(c);
  yield* go(c, 6);
  yield* leap(c, 4);
  c.flag('fireAt4');
  yield* waitFlag(c, 'mountedG');
  yield* go(c, 3, { noHop: true });      // carry Water to the edge of the hole
  c.flag('fireAt3');
  yield* wait(c, 10);
  yield* jump(c, 0, { hold: 30 });
  yield* wait(c, 3000);
};
const waterIntoGaleTwoHole = function* (c) {
  yield* waterOpening(c);
  yield* waitFlag(c, 'fireAt4');
  yield* go(c, 6);
  yield* climbAboard(c, 'fire');
  c.flag('mountedG');
  yield* rideAlong(c, 'fire', () => c.has('fireAt3'));
  yield* until(c, () => c.player('fire').grounded === 0, 0, 600, 'fire to jump');
  yield* wait(c, 10);
  yield* jump(c, -1, { hold: 30 });      // jump and lean into the hole over the sludge
  yield* expectFloor(c, TOP, 'the top floor');
};

/** Skip the freeze: Fire stands on the floor beside the liquid pool and throws Water in sideways. */
const fireBesidePool = function* (c) {
  yield* fireOpening(c);
  yield* go(c, 35);
  c.flag('fireAt27');
  yield* springboard(c, 'mountedP');
  yield* wait(c, 3000);
};
const waterIntoPoolShaft = function* (c) {
  yield* waterOpening(c);
  yield* waitFlag(c, 'fireAt27');
  yield* go(c, 34);
  yield* climbAboard(c, 'fire');
  c.flag('mountedP');
  yield* until(c, () => c.player('fire').grounded === 0, 0, 600, 'fire to jump');
  yield* wait(c, 10);
  yield* jump(c, 1, { hold: 30 });       // jump and lean into the water shaft
  yield* expectFloor(c, TOP, 'the top floor');
};

/** From the top of the step (the highest place on the ground floor), lean for the drop ledge. */
const fireOnTheStep = function* (c) {
  yield* go(c, 12);
  c.flag('fireAside');
  yield* waitFlag(c, 'waterInCorridor');
  yield* go(c, 27);
  yield* jump(c, 1, { hold: 20, steerUntil: 28.3 });
  yield* go(c, 28.2);
  c.flag('fireReady');
  yield* springboard(c, 'mountedD');
  yield* wait(c, 3000);
};
const waterLeansForTheDrop = function* (c) {
  yield* waitFlag(c, 'fireAside');
  yield* upSteps(c, 31);
  c.flag('waterInCorridor');
  yield* waitFlag(c, 'fireReady');
  // Fire's head is level with the corridor floor: walk straight onto it
  yield* until(c, () => c.me.grounded === 1 && c.bottom === c.player('fire').y && c.cx < c.player('fire').x + 15,
    IN_LEFT, 300, 'water to step onto fire');
  c.flag('mountedD');
  yield* until(c, () => c.player('fire').grounded === 0, 0, 600, 'fire to jump');
  yield* wait(c, 10);
  yield* jump(c, -1, { hold: 30, steerUntil: 24 });
  yield* expectFloor(c, MID, 'the middle floor');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [
        { name: 'Water throws Fire up the water shaft, Fire jumps the strip', scripts: { fire: fireThrownUpWaterShaft, water: waterSpringboardsInPool }, maxTicks: 4000 },
        { name: 'Water jumps off Fire\'s head without a boost', scripts: { fire: fireStandsStill, water: waterHeadJumps }, maxTicks: 2000 },
        { name: 'Water throws Fire sideways into the lava shaft', scripts: { fire: fireThrownSideways, water: waterBesideLava }, maxTicks: 2000 },
        { name: 'a boost on the ground floor reaches the middle floor', scripts: { fire: fireUnderTheDrop, water: waterBoostsAtTheDrop }, maxTicks: 2000 },
        { name: 'a boost from the top of the step leans for the drop ledge', scripts: { fire: fireOnTheStep, water: waterLeansForTheDrop }, maxTicks: 2000 },
        { name: 'Fire throws Water sideways into the unfrozen water shaft', scripts: { fire: fireBesidePool, water: waterIntoPoolShaft }, maxTicks: 4000 },
        { name: 'Fire throws Water into the idle second gale\'s hole', scripts: { fire: fireBesideGaleTwo, water: waterIntoGaleTwoHole }, maxTicks: 4000 },
      ],
    },
  ],
  roles: {
    'fire,water': {
      fire: 'The springboard twice: in the lava, then on the frozen pool in a race against the thaw. Starts the gale that brings Water back up.',
      water: 'Rides both boosts, starts the gale for Fire, goes back down to freeze the pool, and starts the last gale.',
    },
  },
};
