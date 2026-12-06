// Both Banks: every gate opens only while a key on each of its banks is held.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, leap, until, wait } from '../../kit.mjs';

const open = (c, id) => c.ent(id).s.open >= 30;
const BW = { fire: 22, water: 22, earth: 26, air: 20 };
const P = (c, el) => { const p = c.player(el); return { ...p, tx: (p.x + BW[el] / 2) / TILE }; };
const crateHome = (c) => c.ent('crate').s.y > 15 * TILE;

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

/** From the ledge to the east room, over the east gate's sludge sill while the gate is up. */
function* eastThroughTheGate(c, home) {
  yield* go(c, 29.3);
  yield* until(c, () => open(c, 'gateE'), 0, 600, 'the east gate');
  yield* go(c, 31);
  yield* leap(c, 33.6);
  yield* go(c, home);
}

// ---------- Fire: the lava key, until the crate drops in beside him ----------
const fire = function* (c) {
  yield* go(c, 2.5);                                   // into his lava, on the west key
  yield* until(c, () => crateHome(c), 0, 6000, 'the crate in the lava');
  yield* wait(c, 20);
  yield* leap(c, 5.4);                                 // over the crate, still in the lava
  // wade it west onto the key: in lava only Fire can push it
  yield* until(c, () => c.ent('crate').s.x < 3.1 * TILE, IN_LEFT, 600, 'the crate onto the lava key');
  yield* go(c, 4.2);
  yield* jump(c, 0);                                   // his gem hangs in the chute, over his own lava
  yield* leap(c, 6.6);
  yield* until(c, () => open(c, 'gateW'), 0, 600, 'the west gate');
  yield* go(c, 8.2);
  yield* leap(c, 10.6);                                // over the sludge sill
  yield* go(c, 12.6);
  yield* bound(c, 16.5);                               // over Water in her pool
  yield* climbLedge(c);
  yield* go(c, 22.2);
  c.flag('fireWaiting');
  yield* until(c, () => c.has('airPast'), 0, 6000, 'Air to come through');
  yield* eastThroughTheGate(c, 38);
};

// ---------- Water: the pool key, to the very end ----------
const water = function* (c) {
  yield* go(c, 13);
  yield* jump(c, 0);                                   // her gem
  yield* go(c, 14);                                    // into her pool, on the west key
  yield* until(c, () => P(c, 'air').tx < 8.4 && c.has('airPast'), 0, 9000, 'Air home past the west gate');
  yield* go(c, 19);
  yield* climbLedge(c);
  yield* eastThroughTheGate(c, 36);
};

// ---------- Earth: rolls the stone onto his own plate ----------
const earth = function* (c) {
  yield* climbLedge(c);
  yield* go(c, 23.3);
  yield* until(c, () => c.ent('stone').s.x > 25 * TILE, IN_RIGHT, 600, 'the stone onto the slope');
  yield* until(c, () => c.ent('keyHeavy').s.on === 1, 0, 300, 'the stone on the plate');
  yield* go(c, 23);
  yield* jump(c, 0);                                   // his gem, over the ledge
  yield* go(c, 23.6);
  c.flag('earthWaiting');
  yield* until(c, () => c.has('airPast'), 0, 9000, 'Air to come through');
  yield* wait(c, 30);
  yield* eastThroughTheGate(c, 37);
};

/** Air from the east room, through the east gate and down to the middle hall's floor. */
function* airWestToMiddle(c) {
  yield* go(c, 35);                                    // spin the turbine
  yield* until(c, () => open(c, 'gateE'), 0, 300, 'the east gate');
  yield* go(c, 33.4);
  yield* leap(c, 30.6);
  yield* bound(c, 20.3);                               // down the step, over the bed, past whoever waits on the ledge
}

// ---------- Air: the turbine twice, and the crate down the chute between ----------
const air = function* (c) {
  yield* until(c, () => c.ent('keyHeavy').s.on === 1 && c.has('earthWaiting'), 0, 9000, 'the stone on the heavy plate');
  yield* airWestToMiddle(c);
  // up the breeze and into the alcove
  yield* go(c, 19);
  for (let t = 0; t < 30; t++) yield IN_JUMP;
  yield* until(c, () => c.me.y < 3.2 * TILE, 0, 300, 'the top of the shaft');
  yield* until(c, () => c.tx < 17.6 && c.me.grounded === 1, IN_LEFT, 300, 'the alcove');
  // push the crate west to the chute
  yield* until(c, () => crateHome(c) || c.ent('crate').s.y > 5 * TILE || c.tx < 4.9, IN_LEFT, 900, 'the crate down the chute');
  yield* until(c, () => crateHome(c), 0, 300, 'the crate to land');
  // back east along the loft and down the hole into the east room
  yield* go(c, 14);
  yield* jump(c, 0);                                   // her gem, in the alcove
  yield* go(c, 17.6);
  yield* until(c, () => c.tx > 20.5 && c.me.grounded === 1, IN_RIGHT | IN_JUMP, 300, 'the loft');
  yield* go(c, 37);
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 12 * TILE, 0, 300, 'the east room');
  yield* until(c, () => c.has('fireWaiting'), 0, 3000, 'Fire waiting on the ledge');
  yield* airWestToMiddle(c);
  c.flag('airPast');
  yield* go(c, 17.5);
  yield* bound(c, 12.5);                               // over Water in her pool
  yield* go(c, 10.4);
  yield* leap(c, 7.6);
  yield* go(c, 7);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    { elements: ['fire', 'water', 'earth', 'air'], scripts: { fire, water, earth, air }, shortcuts: [] },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Holds the west gate from his lava until the crate drops in to take over.',
      water: 'Holds the west gate from her pool until Air is home, then runs east on the last spin.',
      earth: 'Rolls the stone onto his own heavy plate, so the east gate needs nobody standing there.',
      air: 'Spins the turbine twice, sends the crate down the chute into the lava, and goes home west through both gates on the last spin.',
    },
  },
};
