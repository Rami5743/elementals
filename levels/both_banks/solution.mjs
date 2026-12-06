// Both Banks: every gate opens only while a key on each of its banks is held.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, leap, until, wait } from '../../kit.mjs';

const open = (c, id) => { const e = c.ent(id); return e.s.on === 1 && e.s.open >= e.def.h - 10; };
const BW = { fire: 22, water: 22, earth: 26, air: 20 };
const P = (c, el) => { const p = c.player(el); return { ...p, tx: (p.x + BW[el] / 2) / TILE }; };
const crateHome = (c) => c.ent('crate').s.y > 15 * TILE;

/** A jump steered to land on tile x, after letting go of Jump (jumps are edge-triggered). */
function* hop(c, x, hold = 30) { yield 0; yield 0; yield* leap(c, x, hold); }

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
  yield* hop(c, 22, 30);
}

/** From the ledge to the east room, over the east gate's sludge sill while the gate is up. */
function* eastThroughTheGate(c, home, hopping = false) {
  yield* bound(c, 28.8, 30);                           // over the bump at the top of the slope
  yield* until(c, () => open(c, 'gateE'), 0, 600, 'the east gate');
  yield* go(c, 31);
  yield* hop(c, 33.6);
  yield* go(c, home);
}

// ---------- Fire: the lava key, until the crate drops in beside him ----------
const fire = function* (c) {
  yield* go(c, 2.5);                                   // into his lava, on the west key
  yield* until(c, () => crateHome(c), 0, 6000, 'the crate in the lava');
  yield* wait(c, 20);
  yield* hop(c, 5.4);                                 // over the crate, still in the lava
  // wade it west onto the key: in lava only Fire can push it
  yield* until(c, () => c.ent('crate').s.x < 3.1 * TILE, IN_LEFT, 600, 'the crate onto the lava key');
  yield* go(c, 4.2);
  yield* jump(c, 0);                                   // his gem hangs in the chute, over his own lava
  yield* hop(c, 6.6);
  yield* until(c, () => open(c, 'gateW'), 0, 600, 'the west gate');
  yield* hop(c, 8.4, 12);                              // up the step
  yield* hop(c, 10.6, 12);                              // over the sludge sill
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
  yield* go(c, 22.9);                                  // onto the release plate: the chock door latches open
  yield* until(c, () => c.ent('chock').s.on === 1, 0, 300, 'the chock to open');
  yield* until(c, () => c.ent('keyHeavy').s.on === 1, 0, 300, 'the stone on the plate');
  // Proof that the stone can never be lost: try to shove it back west. It rests against the step, so
  // Earth can only come at it from above; from the step he walks over it and down the slope to the bump.
  const x0 = c.ent('stone').s.x;
  yield* bound(c, 28.6, 30);
  for (let t = 0; t < 120; t++) yield IN_LEFT;
  if (c.ent('stone').s.x < x0 - 2 || c.ent('keyHeavy').s.on !== 1) throw new Error('the stone moved off its plate');
  yield* bound(c, 22.6, 30);                           // back up over the bump onto the ledge
  yield* go(c, 23);
  yield* jump(c, 0);                                   // his gem, over the ledge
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
  yield* hop(c, 30.6);
  yield* bound(c, 20.3, 30);                           // down the step, up over the bump, past whoever waits on the ledge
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
  yield* hop(c, 8.4, 12);
  yield* go(c, 7);
  yield* go(c, 7);
};

// ---------- Shortcuts that must fail ----------
const idle = function* (c) { yield* wait(c, 10); };
const waterHoldsPool = function* (c) { yield* go(c, 14); yield* wait(c, 5000); };
const earthPropsWestGate = function* (c) {
  yield* until(c, () => open(c, 'gateW'), 0, 600, 'the west gate');
  yield* go(c, 15.4);
  yield* bound(c, 12.5);                               // over Water in her pool
  yield* go(c, 10.3);                                  // at the sill's east edge, under the door
  c.flag('propped');
  yield* wait(c, 5000);
};
const fireSlipsOut = function* (c) {
  yield* go(c, 2.5);
  yield* until(c, () => c.has('propped'), 0, 900, 'the prop');
  yield* hop(c, 6.6);
  yield* hop(c, 8.4, 12);                              // up the step
  yield* hop(c, 10.6, 12);
  yield* bound(c, 12.5);
};
const earthOnHisPlate = function* (c) {
  yield* go(c, 20);
  yield* hop(c, 22.9);                                 // up onto the ledge, clear of the release plate
  yield* bound(c, 27.3, 30);                           // over the bump and the held stone, onto the heavy plate (the chock stays shut)
  c.flag('earthWaiting');
  yield* until(c, () => c.has('airPast'), 0, 9000, 'Air to come through');
  yield* until(c, () => P(c, 'fire').tx > 33, 0, 900, 'Fire through, to prop the gate');
  yield* wait(c, 30);
  yield* eastThroughTheGate(c, 37, true);
};
const firePropsEastGate = function* (c) {
  yield* go(c, 2.5);
  yield* until(c, () => crateHome(c), 0, 6000, 'the crate in the lava');
  yield* wait(c, 20);
  yield* hop(c, 5.4);
  yield* until(c, () => c.ent('crate').s.x < 3.1 * TILE, IN_LEFT, 600, 'the crate onto the lava key');
  yield* hop(c, 6.6);
  yield* until(c, () => open(c, 'gateW'), 0, 600, 'the west gate');
  yield* hop(c, 8.4, 12);                              // up the step
  yield* hop(c, 10.6, 12);
  yield* go(c, 12.6);
  yield* bound(c, 16.5);
  yield* climbLedge(c);
  yield* go(c, 22.2);
  c.flag('fireWaiting');
  yield* until(c, () => c.has('airPast'), 0, 6000, 'Air to come through');
  yield* bound(c, 29.2, 30);                           // over the bump and over Earth on his plate
  yield* wait(c, 30);
  yield* until(c, () => open(c, 'gateE'), 0, 600, 'the east gate');
  yield* go(c, 31);
  yield* hop(c, 33.6);
  yield* go(c, 33.7);                                  // stop at the sill's east edge, under the door
  yield* wait(c, 3000);
};
const waterLeavesWithTheRest = function* (c) {
  yield* go(c, 13);
  yield* jump(c, 0);
  yield* go(c, 14);
  yield* until(c, () => c.has('airPast'), 0, 9000, 'the last spin');
  yield* wait(c, 60);
  yield* go(c, 19);
  yield* climbLedge(c);
  yield* eastThroughTheGate(c, 36);
};
/** Air up the breeze into the alcove. */
function* airUpToAlcove(c) {
  yield* go(c, 19);
  for (let t = 0; t < 30; t++) yield IN_JUMP;
  yield* until(c, () => c.me.y < 3.2 * TILE, 0, 300, 'the top of the shaft');
  yield* until(c, () => c.tx < 17.6 && c.me.grounded === 1, IN_LEFT, 300, 'the alcove');
}
const airHomeByTheChute = function* (c) {
  // the intended run up to the last spin...
  yield* until(c, () => c.ent('keyHeavy').s.on === 1 && c.has('earthWaiting'), 0, 9000, 'the stone on the heavy plate');
  yield* airWestToMiddle(c);
  yield* airUpToAlcove(c);
  yield* until(c, () => crateHome(c) || c.ent('crate').s.y > 5 * TILE || c.tx < 4.9, IN_LEFT, 900, 'the crate down the chute');
  yield* go(c, 14);
  yield* jump(c, 0);
  yield* go(c, 17.6);
  yield* until(c, () => c.tx > 20.5 && c.me.grounded === 1, IN_RIGHT | IN_JUMP, 300, 'the loft');
  yield* go(c, 37);
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 12 * TILE, 0, 300, 'the east room');
  yield* until(c, () => c.has('fireWaiting'), 0, 3000, 'Fire waiting on the ledge');
  yield* airWestToMiddle(c);
  c.flag('airPast');
  // ...then home the way the crate went, instead of through the west gate
  yield* airUpToAlcove(c);
  yield* go(c, 5.2);
  yield* until(c, () => c.me.y > 15 * TILE, IN_LEFT, 300, 'the bottom of the chute');
  yield* go(c, 7);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Earth props the west gate so Fire can leave his lava without the crate', scripts: { fire: fireSlipsOut, water: waterHoldsPool, earth: earthPropsWestGate, air: idle } },
        { name: 'Earth stands on his own plate without letting the stone go, and a partner props the east gate for him', scripts: { fire: firePropsEastGate, water, earth: earthOnHisPlate, air } },
        { name: 'Air goes home down the chute, so Water need not wait for him', scripts: { fire, water: waterLeavesWithTheRest, earth, air: airHomeByTheChute } },
      ],
    },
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
