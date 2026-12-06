// Both Banks: every gate opens only while a key on each of its banks is held.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, leap, until, wait, waitFlag } from '../../kit.mjs';

const open = (c, id) => c.ent(id).s.open >= 30;
const BW = { fire: 22, water: 22, earth: 26, air: 20 };
const P = (c, el) => { const p = c.player(el); return { ...p, tx: (p.x + BW[el] / 2) / TILE }; };

/** Hopping walk (for passing a partner who stands still). */
function* bound(c, x, hold = 14, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 8 && c.me.grounded === 1) return;
    if (c.me.grounded === 1 && h <= -4) h = hold;
    yield (d > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
}

/** From the middle hall's floor up onto the ledge (two tiles). */
function* climbLedge(c) {
  yield* go(c, 20);
  yield* leap(c, 22, 30);
}

// ---------- Fire: the lava key, until the crate floats in beside him ----------
const fire = function* (c) {
  yield* go(c, 2.4);                                   // into the lava, on the west key
  yield* until(c, () => c.ent('crate').s.x < 5 * TILE && c.has('crateIn'), 0, 4000, 'the crate in the lava');
  yield* until(c, () => P(c, 'earth').tx > 9, 0, 600, 'Earth back through the gate');
  yield* bound(c, 6);
  yield* until(c, () => open(c, 'gateW'), 0, 600, 'the west gate');
  yield* go(c, 12);
  yield* until(c, () => P(c, 'earth').tx > 22, 0, 2000, 'Earth up on the ledge');
  yield* climbLedge(c);
  yield* go(c, 22.2);
  c.flag('fireWaiting');
  yield* until(c, () => c.has('airPast'), 0, 4000, 'Air to come through');
  yield* go(c, 38);
};

// ---------- Water: the pool key, to the very end ----------
const water = function* (c) {
  yield* go(c, 14);                                    // into her pool, on the west key
  yield* until(c, () => P(c, 'air').tx < 7.5, 0, 9000, 'Air home past the west gate');
  yield* go(c, 19);
  yield* climbLedge(c);
  yield* go(c, 29);
  yield* until(c, () => open(c, 'gateE'), 0, 600, 'the east gate');
  yield* go(c, 36);
};

// ---------- Earth: sends the crate to Fire, then sets the stone on his own plate ----------
const earth = function* (c) {
  yield* until(c, () => open(c, 'gateW'), 0, 600, 'the west gate');
  yield* bound(c, 13);                                 // over Water in her pool
  // push the crate west through the gate and into Fire's lava
  yield* until(c, () => c.ent('crate').s.x < 4.02 * TILE || c.tx < 5.2, IN_LEFT, 900, 'the crate into the lava');
  c.flag('crateIn');
  yield* wait(c, 10);
  yield* go(c, 12);
  yield* bound(c, 15.5);
  yield* climbLedge(c);
  // the stone onto the slope: it rolls down onto the heavy plate
  yield* until(c, () => c.ent('stone').s.x > 25 * TILE, IN_RIGHT, 600, 'the stone onto the slope');
  yield* until(c, () => c.ent('keyHeavy').s.on === 1, 0, 300, 'the stone on the plate');
  yield* wait(c, 40);
  yield* go(c, 23.6);
  c.flag('earthWaiting');
  yield* until(c, () => c.has('airPast'), 0, 4000, 'Air to come through');
  yield* wait(c, 30);
  yield* go(c, 37);
};

// ---------- Air: the turbine, then home through both gates on the one spin ----------
const air = function* (c) {
  yield* until(c, () => c.has('fireWaiting') && c.has('earthWaiting'), 0, 9000, 'Fire and Earth at the east gate');
  yield* go(c, 35);                                   // spin the turbine
  yield* wait(c, 5);
  yield* go(c, 30.5);
  yield* bound(c, 20.3);                              // over Fire and Earth waiting at the gate
  c.flag('airPast');
  yield* go(c, 17.5);
  yield* bound(c, 12.5);                              // over Water in her pool
  yield* go(c, 6);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    { elements: ['fire', 'water', 'earth', 'air'], scripts: { fire, water, earth, air }, shortcuts: [] },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Holds the west gate from his lava until the crate floats in to take over.',
      water: 'Holds the west gate from her pool until Air is home, then runs east on the last spin.',
      earth: 'Sends the crate into the lava and rolls the stone onto his own plate.',
      air: 'Spins the turbine and goes home west through both gates while the spin lasts.',
    },
  },
};
