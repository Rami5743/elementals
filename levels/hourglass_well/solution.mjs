// Hourglass Well: solution scripts (fire + water + earth + air).
// The well (x6) is a queue: in at the top (the hole in the hall floor), out at the bottom (the crawl
// to the right of its floor). Storey plates: heavy plate at storey 3 (row 11), with light plates at
// storeys 2 and 1, runs Fire's lift (all three at once); a heavy plate at storey 2 (row 12) opens Water's door; the torch in the left room opens Air's door.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';
import { climbAboard, rideAlong } from '../_lib.mjs';

const WELL = 6;
const WELL_FLOOR = 14 * TILE;
const LOW = 20 * TILE;                       // floor of the left and right rooms
const lit = (c) => c.ent('torch').s.on === 1;
const liftTop = (c) => c.ent('fireLift').s.y <= 10 * TILE;

/** From the hall: walk over the hole and drop into the well, onto whoever is already in it. */
export function* dropIn(c) {
  yield* go(c, WELL);
  yield* until(c, () => c.me.grounded === 1 && c.tx > 5.2 && c.tx < 6.8 && c.bottom > 5 * TILE, 0, 300, 'land in the well');
}

/** From the foot of the well: walk out through the crawl and fall down the shaft to the rooms. */
export function* leaveFoot(c) {
  yield* until(c, () => c.tx >= 9 && !c.me.grounded, IN_RIGHT, 300, 'walk out of the foot');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === LOW, 0, 300, 'land at the foot of the shaft');
}

/** From the chamber at the top of the thermal: right, over the pocket, through the tunnel, into the well. */
export function* intoWellFromChamber(c, max = 300) {
  let h = 0;
  for (let t = 0; t < max; t++) {
    if (c.tx >= 6 && !c.me.grounded) return;
    if (c.me.grounded && c.tx > 2.4 && c.tx < 4.2 && c.bottom > 7 * TILE) h = 12;   // in the pocket, or on whoever waits in it: hop on
    yield IN_RIGHT | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not get from the chamber into the well`);
}

/** Wait until this player is the foot of the stack (standing on the well floor). */
export function* waitFoot(c, max = 6000) {
  yield* until(c, () => c.me.grounded === 1 && c.bottom === WELL_FLOOR, 0, max, 'be the foot');
}

/** From the right room's low floor up the first step (top at row 18). */
export function* upStep1(c) {
  yield* go(c, 18);
  yield* jump(c, 1, { steerUntil: 19.5 });
}
/** From the first step up the second (top at row 16). */
export function* upStep2(c) {
  yield* go(c, 20);
  yield* jump(c, 1, { steerUntil: 21.5 });
}

const fire = function* (c) {
  yield* dropIn(c);
  yield* leaveFoot(c);
  yield* go(c, 3);
  c.flag('fireDown');
  yield* waitFlag(c, 'waterUnderTorch');
  yield* climbAboard(c, 'water');
  yield* until(c, () => lit(c), IN_JUMP, 60, 'the torch');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'land back on Water');
  yield* jump(c, 1, { steerUntil: 6.4 });             // off Water's head, through Fire's gem
  yield* until(c, () => c.me.grounded === 1 && c.bottom === LOW, 0, 200, 'land in the left room');
  c.flag('torch');
  yield* go(c, 13);
  c.flag('fireGone');
  yield* go(c, 36);                                   // along row 19 to the lift
  c.flag('onLift');
  yield* until(c, () => liftTop(c), 0, 9000, 'the lift to carry Fire up');
  yield* go(c, 38);
  c.flag('fireHome');
};

const water = function* (c) {
  yield* waitFlag(c, 'fireDown');
  yield* dropIn(c);
  yield* leaveFoot(c);
  yield* go(c, 4);
  c.flag('waterUnderTorch');
  yield* waitFlag(c, 'torch');
  yield* until(c, () => c.ent('flames').s.gone === 1, IN_LEFT, 200, 'douse the flames');
  yield* waitFlag(c, 'fireGone');
  yield* go(c, 7);
  yield* jump(c, 0);                                  // Water's gem, high in the corner
  yield* go(c, 3);
  c.flag('doused');
  yield* waitFlag(c, 'airReady');
  yield* climbAboard(c, 'air');
  c.flag('waterAboard');
  yield* rideAlong(c, 'air', () => c.has('airInChamber'), 1200);
  yield* intoWellFromChamber(c);
  yield* waitFoot(c, 300);
  c.flag('waterIn');
  yield* waitFlag(c, 'fireHome');
  yield* leaveFoot(c);
  yield* upStep1(c);
  yield* go(c, 31);
  c.flag('waterHome');
};

const air = function* (c) {
  yield* waitFlag(c, 'doused');
  yield* waitFlag(c, 'fireGone');
  yield* dropIn(c);
  yield* leaveFoot(c);
  yield* go(c, 14);
  yield* jump(c, 0);                                  // Air's gem in the right room
  yield* go(c, 4);
  c.flag('airDown');
  c.flag('airReady');
  yield* waitFlag(c, 'waterAboard');
  yield* until(c, () => c.tx <= 1.5, IN_LEFT, 200, 'into the thermal');
  yield* until(c, () => c.bottom <= 7 * TILE - 4, 0, 600, 'rise to the top of the thermal');
  yield* until(c, () => c.me.grounded === 1 && c.tx >= 2, IN_RIGHT, 200, 'into the chamber');
  yield* go(c, 2);
  c.flag('airInChamber');
  yield* waitFlag(c, 'waterIn');
  yield* intoWellFromChamber(c);
  yield* until(c, () => c.me.grounded === 1 && c.tx > 5.2 && c.tx < 6.8, 0, 300, 'land on Water');
  c.flag('airIn');
  yield* waitFlag(c, 'waterHome');
  yield* waitFoot(c);
  yield* leaveFoot(c);
  yield* upStep1(c);
  yield* upStep2(c);
  yield* go(c, 27);
  c.flag('airHome');
};

const earth = function* (c) {
  yield* waitFlag(c, 'airIn');
  yield* waitFlag(c, 'onLift');
  yield* dropIn(c);
  c.flag('earthIn');
  yield* waitFlag(c, 'airHome');
  yield* waitFoot(c);
  yield* leaveFoot(c);
  yield* go(c, 5);
  yield* jump(c, 0);                                  // Earth's gem, back in the left room
  yield* go(c, 12);
};


// ---- Shortcuts that must fail -------------------------------------------------------------------

/** 1. Nobody comes back up: Fire goes down alone and waits on his lift, and the hall loads W, A, E. */
const s1 = {
  fire: function* (c) {
    yield* dropIn(c);
    yield* leaveFoot(c);
    yield* go(c, 36);
    c.flag('onLift');
    yield* until(c, () => liftTop(c), 0, 3000, 'the lift to carry Fire up');
    yield* go(c, 38);
    c.flag('fireHome');
  },
  water: function* (c) {
    yield* waitFlag(c, 'onLift');
    yield* dropIn(c);
    c.flag('waterIn');
    yield* waitFlag(c, 'fireHome');
    yield* leaveFoot(c);
    yield* upStep1(c);
    yield* go(c, 31);
    c.flag('waterHome');
  },
  air: function* (c) {
    yield* waitFlag(c, 'waterIn');
    yield* dropIn(c);
    c.flag('airIn');
    yield* waitFlag(c, 'waterHome');
    yield* waitFoot(c);
    yield* leaveFoot(c);
    yield* upStep1(c);
    yield* upStep2(c);
    yield* go(c, 27, { max: 600 });                   // Air's door: the torch was never lit
  },
  earth: function* (c) {
    yield* waitFlag(c, 'airIn');
    yield* dropIn(c);
    yield* waitFlag(c, 'waterHome');
    yield* wait(c, 900);
    yield* waitFoot(c);
    yield* leaveFoot(c);
    yield* go(c, 12);
  },
};

/** 2. Earth alone at the foot of the well hops, to pump Fire's lift up with the storey-3 plate. */
const s2 = {
  fire: function* (c) {
    yield* dropIn(c);
    yield* leaveFoot(c);
    yield* go(c, 36);
    c.flag('onLift');
    yield* until(c, () => liftTop(c), 0, 2400, 'the lift to carry Fire up');
    yield* go(c, 38);
  },
  earth: function* (c) {
    yield* waitFlag(c, 'onLift');
    yield* dropIn(c);
    for (let t = 0; t < 2400; t++) yield (t % 10) < 8 ? IN_JUMP : 0;
  },
  water: function* (c) { yield* wait(c, 1); },
  air: function* (c) { yield* wait(c, 1); },
};

/** 3. Fire lights the torch alone, jumping under it every way he can. */
const s3 = {
  fire: function* (c) {
    yield* dropIn(c);
    yield* leaveFoot(c);
    yield* go(c, 4);
    for (let k = 0; k < 12 && !lit(c); k++) {
      const dir = [0, 1, -1][k % 3];
      yield* jump(c, dir, { steerUntil: 4 + dir * 0.4 });
      yield* go(c, 4);
    }
    if (!lit(c)) throw new Error('fire could not reach the torch alone');
  },
  water: function* (c) { yield* wait(c, 1); },
  earth: function* (c) { yield* wait(c, 1); },
  air: function* (c) { yield* wait(c, 1); },
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [
      { name: 'Nobody comes back up: Fire waits on his lift and the hall loads Water, Air, Earth', scripts: s1 },
      { name: 'Earth hops at the foot of the well to pump Fire\'s lift', scripts: s2, maxTicks: 3000 },
      { name: 'Fire lights the torch alone', scripts: s3, maxTicks: 2000 },
    ],
  }],
  roles: {
    'fire,water,earth,air': {
      fire: 'Lights the torch from Water\'s head (Air\'s door), then rides his lift while Earth stands third in the well.',
      water: 'Douses the flames at the foot of the thermal, then is flown back up to be the floor of the second load.',
      earth: 'The heavy key: dropped in last, onto two others, so he stands at storey 3 for Fire\'s lift and sinks to storey 2 for Water\'s door.',
      air: 'The only one the warm draught lifts: flies Water back up, then stands between her and Earth in the second load.',
    },
  },
};
