// Give Way: the solution and the shortcuts that must fail.
import {
  IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE,
  go, until, wait,
} from '../../kit.mjs';

const T = TILE;
const GALLERY = 4 * T;        // hoist top stop, flush with the gallery floor
const TUNNEL = 20 * T;        // hoist bottom stop, flush with the tunnel floor
const L_PASSED = 11 * T;      // (the gate is at x = 10)      // the stone's left edge past the launch gate
const ON_E = (c) => { const s = c.ent('stone').s; return s.x >= 25 * T - 4 && s.x <= 25 * T + 4 && s.y < 16 * T; };
const homesOpen = (c) => c.ent('homeF').s.open >= 96 && c.ent('homeW').s.open >= 64 && c.ent('homeEA').s.open >= 128;

/** Wait until the hoist deck is at `y` (px) and has stopped. */
function* deckAt(c, y, max = 2400) {
  yield* until(c, () => Math.abs(c.ent('hoist').s.y - y) < 1, 0, max, `the hoist at ${y / T}`);
}

/** A jump of `hold` ticks, steering with `dir` from tick `steerFrom`; returns on landing. */
function* hopTo(c, dir, hold = 14, steerFrom = 0, max = 120) {
  const d = dir > 0 ? IN_RIGHT : dir < 0 ? IN_LEFT : 0;
  for (let t = 0; t < max; t++) {
    yield (t < hold ? IN_JUMP : 0) | (t >= steerFrom ? d : 0);
    if (t > 4 && c.me.grounded === 1) return;
  }
  throw new Error(`${c.me.element} never landed`);
}

/** Step into the chimney in column `shaft` and stop once standing at `floor` (px) below. */
function* dropDown(c, shaft, floor, what, max = 240) {
  for (let t = 0; t < max; t++) {
    if (c.me.grounded === 1 && c.bottom === floor) return;
    yield c.cx > shaft * T + 16 ? IN_LEFT : c.cx < shaft * T + 12 ? IN_RIGHT : 0;
  }
  throw new Error(`${c.me.element}: ${what} never happened (at ${c.tx.toFixed(2)}, bottom ${c.bottom})`);
}

/** Walk into the exit in column `x` and stop there. */
function* home(c, x, max = 1200) {
  for (let t = 0; t < max; t++) {
    if (c.me.inDoor === 1) return;
    const d = (x + 0.5) * T - c.cx;
    yield Math.abs(d) < 3 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
  throw new Error(`${c.me.element} never got home to ${x}`);
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // ride up beside the stone (Air keeps the turbine turning)
  yield* deckAt(c, GALLERY);
  // push the stone off the deck and along the gallery: it drops onto the chute head and rests
  // against the launch gate
  yield* until(c, () => c.ent('stone').s.x >= 9.1 * T, IN_RIGHT, 600, 'the stone onto the chute head');
  yield* go(c, 4.5);                                   // back onto the deck
  c.flag('earthAboard');
  yield* deckAt(c, TUNNEL);
  yield* until(c, () => homesOpen(c), 0, 4000, 'the doors home to open');
  yield* home(c, 1);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 11.5);                                  // into the turbine: the hoist rises
  yield* deckAt(c, GALLERY);
  yield* until(c, () => c.has('earthAboard'), 0, 2400, 'Earth back on the deck');
  yield* go(c, 13.5);                                  // let go: the hoist comes back down with Earth
  yield* until(c, () => homesOpen(c), 0, 4000, 'the doors home to open');
  yield* until(c, () => c.player('earth').x < 4 * T, 0, 1200, 'Earth to go past');
  yield* home(c, 2);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 21.5, { noHop: true });                // along the lane onto the lava at its mouth
  yield* dropDown(c, 20, 14 * T, 'Fire on the plate');     // and down the chimney onto the plate
  // hold the gate until the stone is through it
  yield* until(c, () => c.ent('stone').s.x >= L_PASSED, 0, 3000, 'the stone past the gate');
  // give way: up the chimney onto the lava
  yield* hopTo(c, 1, 30, 10);
  yield* until(c, () => homesOpen(c), 0, 1200, 'the doors home to open');
  yield* home(c, 38);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 26.5, { noHop: true });                // along her lane onto the water at its mouth
  yield* dropDown(c, 25, 16 * T, 'Water in the bay');      // and down her chimney into the bay
  // stand in the stone's way: it stops on the key, and the key drops her into the tunnel
  yield* until(c, () => c.bottom === 20 * T && c.me.grounded === 1, 0, 3000, 'the key to drop Water home');
  yield* until(c, () => homesOpen(c), 0, 600, 'the doors home to open');
  yield* home(c, 27);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [],
  }],
  roles: {
    'fire,water,earth,air': {
      earth: 'Rides the hoist up with the stone and pushes it to the head of the chute.',
      air: 'Turns the hoist\'s turbine, and lets it down again with Earth.',
      fire: 'Holds the launch gate from the plate in the stone\'s path, then jumps clear up his chimney.',
      water: 'Stands at the far end so the stone stops on the key.',
    },
  },
};
