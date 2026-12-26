// Minute Hand: the dial (a crate on a slow shuttle in the slot at the top) moves only while Air
// holds the crank in the loft. Mark B opens the gate past the lake, mark A (with the torch) Air's
// hatch down. Water wades through on B and freezes the lake from the far side, Fire walks the ice
// and lights the torch, and only then does Air turn the hand on to A, shutting the gate behind
// the others, and come down himself.
import { IN_INTERACT, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait } from '../../kit.mjs';

const on = (c, id) => c.ent(id).s.on === 1;
const gateOpen = (c) => c.ent('gate').s.open >= 40;

/** Ride the breeze up the left shaft and step out onto the loft floor. */
function* upToLoft(c) {
  yield* go(c, 2.5);
  yield* until(c, () => c.bottom < 7 * TILE - 6, 0, 600, 'the breeze to lift me');
  yield* until(c, () => c.tx > 4.2 && c.me.grounded === 1, IN_RIGHT, 300, 'to step onto the loft floor');
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* upToLoft(c);
  yield* go(c, 8);
  yield* until(c, () => c.has('waterAtGate'), 0, 1200, 'Water at the gate');
  // Turn the hand towards B, and let go while it is on the mark.
  yield* until(c, () => on(c, 'markB'), IN_INTERACT, 2000, 'the hand to reach B');
  for (let i = 0; i < 40; i++) yield IN_INTERACT; // into the middle of the mark
  // Gate open. Wait for both partners to be through and the torch lit.
  yield* until(c, () => c.has('fireThrough'), 0, 3000, 'Fire through the gate');
  yield* until(c, () => on(c, 'markA'), IN_INTERACT, 2000, 'the hand to reach A');
  yield* until(c, () => c.ent('hatch').s.open >= 30, 0, 300, 'the hatch to open');
  yield* go(c, 18);
  yield* jump(c, 0); // Air's gem, up under the loft roof
  yield* go(c, 28);
  yield* until(c, () => c.bottom >= 12 * TILE && c.me.grounded === 1, 0, 300, 'to land in the far hall');
  yield* go(c, 30);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 17); // wading; her gem hangs over the lake
  yield* go(c, 21);
  c.flag('waterAtGate');
  yield* until(c, () => gateOpen(c), 0, 2000, 'the gate to open');
  yield* go(c, 36); // the freeze pad, at the far end of the hall
  c.flag('waterOnPad');
  yield* until(c, () => c.has('fireOffIce'), 0, 2000, 'Fire off the ice');
  yield* go(c, 32);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 12);
  yield* until(c, () => c.has('waterOnPad') && on(c, 'lake'), 0, 3000, 'the lake to freeze');
  yield* go(c, 21);
  c.flag('fireOffIce');
  yield* until(c, () => gateOpen(c), 0, 600, 'the gate');
  yield* go(c, 25);
  yield* jump(c, 0); // the torch and Fire's gem
  c.flag('fireThrough');
  yield* go(c, 31);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'air'],
      scripts: { fire, water, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,air': {
      air: 'Rides the breeze to the loft, the only place the dial can be turned; stops the hand on B, then turns it on to A and comes down the hatch last.',
      water: 'Wades the lake under the low roof, goes through the gate on B, and freezes the lake from the far side for Fire.',
      fire: 'Walks the ice once Water is on the pad, and lights the torch that, with mark A, opens Air\'s hatch.',
    },
  },
};
