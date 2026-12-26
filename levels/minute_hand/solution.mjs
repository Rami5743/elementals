// Minute Hand: the dial (a crate on a slow shuttle in the slot at the top) moves only while Air
// holds the crank in the loft. Mark B opens the gate past the lake, mark A (with the torch) Air's
// hatch down. Water wades through on B and freezes the lake from the far side, Fire walks the ice
// and lights the torch, and only then does Air turn the hand on to A, shutting the gate behind
// the others, and come down himself.
import { IN_DOWN, IN_INTERACT, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait } from '../../kit.mjs';

export const on = (c, id) => c.ent(id).s.on === 1;
export const gateOpen = (c) => c.ent('gate').s.open >= 40;

/** Ride the breeze up the left shaft and step out onto the loft floor. */
export function* upToLoft(c) {
  yield* go(c, 2.5);
  yield* until(c, () => c.bottom < 7 * TILE - 6, 0, 600, 'the breeze to lift me');
  yield* until(c, () => c.tx > 4.2 && c.me.grounded === 1, IN_RIGHT, 300, 'to step onto the loft floor');
  yield* go(c, 8);
}

/** Ride the back draught up from the far hall and step out onto the loft floor beside it. */
export function* backUp(c) {
  yield* until(c, () => c.bottom < 7 * TILE - 6, IN_RIGHT, 600, 'the back draught to lift me (hugging the wall)');
  yield* until(c, () => c.tx < 36.2 && c.me.grounded === 1, IN_LEFT, 300, 'to step onto the loft floor');
}

/** Hold the crank until the hand is on B, then a little longer into the mark, and let go. */
export function* stopOnB(c) {
  yield* until(c, () => on(c, 'markB'), IN_INTERACT, 3000, 'the hand to reach B');
  for (let i = 0; i < 40; i++) yield IN_INTERACT; // into the middle of the mark
}

/** The hatch is open: Air's gem under the loft roof on the way, then down it. */
export function* airDown(c) {
  yield* until(c, () => c.ent('hatch').s.open >= 30, 0, 300, 'the hatch to open');
  yield* go(c, 20);
  yield* jump(c, 0); // Air's gem, up under the loft roof
  yield* go(c, 28);
  yield* until(c, () => c.bottom >= 12 * TILE && c.me.grounded === 1, 0, 300, 'to land in the far hall');
  yield* go(c, 30);
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* upToLoft(c);
  yield* until(c, () => c.has('waterAtGate'), 0, 1200, 'Water at the gate');
  yield* stopOnB(c); // the precise moment: let go while the hand is on B
  yield* until(c, () => c.has('fireThrough'), 0, 3000, 'Fire through the gate');
  yield* until(c, () => on(c, 'markA'), IN_INTERACT, 2000, 'the hand to reach A');
  yield* airDown(c);
};

export function* waterToGate(c) {
  yield* go(c, 21); // wading under the low roof
  c.flag('waterAtGate');
  yield* until(c, () => gateOpen(c), 0, 4000, 'the gate to open');
}
export function* waterToPad(c) {
  yield* go(c, 36); // the freeze pad, at the far end of the hall
  c.flag('waterOnPad');
  yield* go(c, 35);
  yield* jump(c, 0); // Water's gem, over the pad
  yield* go(c, 36);
  yield* until(c, () => c.has('fireOffIce'), 0, 4000, 'Fire off the ice');
  yield* go(c, 32);
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waterToGate(c);
  yield* waterToPad(c);
};

export function* fireCross(c) {
  yield* go(c, 12);
  yield* until(c, () => on(c, 'lake'), 0, 4000, 'the lake to freeze');
  yield* go(c, 21);
  c.flag('fireOffIce');
}
export function* fireThrough(c) {
  yield* until(c, () => gateOpen(c), 0, 4000, 'the gate');
  yield* go(c, 25);
  yield* jump(c, 0); // the torch
  c.flag('fireThrough');
  yield* go(c, 28);
  yield* jump(c, 0); // Fire's gem
  yield* go(c, 31);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* fireCross(c);
  yield* fireThrough(c);
};

// ---- Shortcuts that must fail ----

/** Fire climbs on Water's head in the hall and rides her across the lake. */
const waterCarries = function* (c) {
  yield* go(c, 11);
  c.flag('carrier');
  yield* until(c, () => c.has('riding'), 0, 600, 'Fire on my head');
  yield* go(c, 21);
  yield* wait(c, 3000);
};
const fireRides = function* (c) {
  yield* until(c, () => c.has('carrier'), 0, 600, 'Water');
  yield* go(c, 9);
  yield* jump(c, 1, { steerUntil: 11 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'to land on Water');
  c.flag('riding');
  yield* wait(c, 600);
  yield* go(c, 25);
  yield* go(c, 31);
};

/** Air turns the hand to B and tries to come back down the breeze (or the back draught) to help. */
const airTriesToComeDown = function* (c) {
  yield* upToLoft(c);
  yield* stopOnB(c);
  yield* go(c, 4.4);
  yield* until(c, () => c.bottom >= 12 * TILE, IN_LEFT | IN_DOWN, 600, 'to sink down the breeze');
  yield* go(c, 30);
};
const airTriesTheBackDraught = function* (c) {
  yield* upToLoft(c);
  yield* stopOnB(c);
  yield* go(c, 36);
  yield* until(c, () => c.bottom >= 12 * TILE, IN_RIGHT | IN_DOWN, 600, 'to sink down the back draught');
  yield* go(c, 30);
};

/** Water holds the gate with her head as the hand sweeps past B; Fire comes through behind her. */
const airSweepsPast = function* (c) {
  yield* upToLoft(c);
  yield* until(c, () => c.has('waterAtGate'), 0, 1200, 'Water at the gate');
  yield* until(c, () => on(c, 'markA'), IN_INTERACT, 3000, 'the hand to reach A');
  yield* wait(c, 5000);
};
const waterHoldsTheGate = function* (c) {
  yield* go(c, 21);
  c.flag('waterAtGate');
  yield* until(c, () => gateOpen(c), 0, 4000, 'the gate to open');
  yield* go(c, 22); // under the gate as it shuts
  yield* wait(c, 5000);
};
const fireFollowsHer = function* (c) {
  yield* go(c, 12);
  yield* until(c, () => c.has('waterAtGate'), 0, 1200, 'Water at the gate');
  yield* until(c, () => on(c, 'lake'), 0, 3000, 'the lake to freeze');
  yield* go(c, 25);
  yield* go(c, 31);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'air'],
      scripts: { fire, water, air },
      shortcuts: [
        { name: 'Fire rides across the lake on Water\'s head', scripts: { fire: fireRides, water: waterCarries, air } },
        { name: 'Air comes back down the breeze after setting the dial', scripts: { fire, water, air: airTriesToComeDown } },
        { name: 'Air comes down the back draught after setting the dial', scripts: { fire, water, air: airTriesTheBackDraught } },
        { name: 'Water holds the gate with her head as the hand sweeps past B', scripts: { fire: fireFollowsHer, water: waterHoldsTheGate, air: airSweepsPast } },
      ],
    },
  ],
  roles: {
    'fire,water,air': {
      air: 'Rides the breeze to the loft, the only place the dial can be turned; stops the hand on B, then turns it on to A and comes down the hatch last.',
      water: 'Wades the lake under the low roof, goes through the gate on B, and freezes the lake from the far side for Fire.',
      fire: 'Walks the ice once Water has frozen it, and lights the torch that, with mark A, opens Air\'s hatch.',
    },
  },
};
