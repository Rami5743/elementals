// First Frost: Water + Air.
//
// Water can only reach the frost shelf as Air's rider up the breeze. Up there she stands on the
// frost pad (the sump in the crawl freezes, so Air can cross) or on the key (the turbine room
// opens), never both. Air crosses, drops into the east hall (the crawl is one-way), spins the
// turbine (Water's gate and Air's hatch open for good), and comes back by the draught and the roof
// road. She ferries Water over the mist to her door, which is a frost pad too, and crosses last.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait } from '../../kit.mjs';

export const onHead = (c, who) => {
  const p = c.player(who);
  return p.grounded === 1 && Math.abs(p.y + 30 - c.me.y) < 4 && Math.abs(p.x - c.me.x) < 20;
};
export const gems = (c) => Object.values(c.state.gems).reduce((a, b) => a + b, 0);
export const sumpFrozen = (c) => c.ent('sump').s.on === 1;
export const nookOpen = (c) => c.ent('nook').s.open >= 150;
export const gateOpen = (c) => c.ent('gate').s.open >= 60;
/** Is `who` standing on the floor whose top is row `floor`, with its centre between x0 and x1? */
export const at = (c, who, x0, x1, floor) => {
  const p = c.player(who);
  const cx = (p.x + 10) / TILE;
  return cx > x0 && cx < x1 && Math.abs(p.y + (who === 'air' ? 28 : 30) - floor * TILE) < 2 && p.grounded === 1;
};

/** Onto a partner's head: stand beside them (to the right), jump straight up, steer over once clear. */
export function* hopOnto(c, who) {
  const p = () => c.player(who);
  yield* go(c, (p().x + 10) / TILE + 1.1);
  for (let i = 0; i < 60; i++) {
    const above = c.bottom < p().y - 2;
    const d = (p().x + 10) - c.cx;
    yield (i < 14 ? IN_JUMP : 0) | (above && Math.abs(d) > 3 ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0);
    if (i > 4 && c.me.grounded === 1) break;
  }
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on ' + who);
  if (Math.abs(c.bottom - p().y) > 4) throw new Error(c.me.element + ' missed ' + who + "'s head");
}
/** Stand on a partner's head, keeping centred on it, until pred(). */
export function* ride(c, who, pred, max, what) {
  for (let t = 0; t < max; t++) {
    if (pred() && c.me.grounded === 1) return;
    const d = (c.player(who).x + 10) - c.cx;
    yield Math.abs(d) > 1.5 ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0;
  }
  throw new Error(c.me.element + ' timed out riding to ' + what);
}

// ---------------------------------------------------------------- Water's phases
/** On Air's head in the start hall, up the breeze, and off at the top onto the frost shelf. */
export function* waterUp(c, flag = 'aboard') {
  yield* hopOnto(c, 'air');
  c.flag(flag);
  yield* ride(c, 'air', () => c.bottom < 5.2 * TILE, 600, 'the top of the breeze');
  yield* wait(c, 20);
  for (let i = 0; i < 40; i++) {
    if (i > 6 && c.me.grounded === 1 && c.bottom <= 4 * TILE + 1) break;
    yield IN_RIGHT | (i < 12 ? IN_JUMP : 0);
  }
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 120, 'landing on the shelf');
  if (Math.abs(c.bottom - 4 * TILE) > 1) throw new Error('water is not on the frost shelf');
}
/** Her gem, in the notch over the shelf: one jump straight up. */
export function* waterGem(c) {
  yield* go(c, 12, { noHop: true });
  for (let i = 0; i < 40; i++) yield i < 20 ? IN_JUMP : 0;
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing after the gem');
}
export function* toPad(c) { yield* go(c, 14); }
export function* toKey(c) { yield* go(c, 11); }
/** Back into the column and down: the breeze cannot hold Water. */
export function* waterDown(c) {
  yield* until(c, () => c.cx < 10.6 * TILE, IN_LEFT, 200, 'the top of the breeze');
  yield* until(c, () => c.bottom > 14.5 * TILE && c.me.grounded === 1, 0, 400, 'the fall down the breeze');
}
/** On Air's head when she is back in the start hall; over the mist, through the gate, home. */
export function* waterFerried(c, flag = 'aboard2') {
  yield* until(c, () => at(c, 'air', 7.5, 9.6, 15), 0, 3000, 'Air back in the start hall');
  yield* hopOnto(c, 'air');
  c.flag(flag);
  yield* until(c, () => c.player('air').x < 3.6 * TILE, 0, 600, 'the far side of the mist');
  yield* go(c, 1);
}

// ---------------------------------------------------------------- Air's phases
/** The lift: wait for Water on her head, walk into the breeze. */
export function* airLift(c, flag = 'aboard') {
  yield* until(c, () => c.has(flag) && onHead(c, 'water'), 0, 3000, 'Water aboard');
  yield* go(c, 10, { noHop: true });
}
/** Step out of the breeze to the west, down the shaft to the start hall. */
export function* airStepOff(c) {
  yield* until(c, () => c.tx < 8.6, IN_LEFT, 600, 'the step-off');
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 14.5 * TILE, 0, 300, 'the hall floor');
}
/** Through the crawl, over the sump, and down the drop into the east hall. */
export function* airCrawlEast(c) {
  yield* go(c, 21.5, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * TILE, IN_RIGHT, 200, 'the drop');
}
/** Into the turbine room while it is open, spin the turbine, out over the inside plate. */
export function* airTurbine(c) {
  yield* go(c, 28);
  yield* until(c, () => nookOpen(c), 0, 3000, 'the turbine room to open');
  yield* go(c, 36);
  yield* until(c, () => gateOpen(c), 0, 200, 'the gates to open');
  yield* go(c, 32);
  yield* until(c, () => nookOpen(c), 0, 200, 'the turbine room door');
}
/** Up the draught; west along the roof road and down the shaft (dir -1), or east into her door (1). */
export function* roofRoad(c, dir) {
  yield* go(c, 24);
  for (let i = 0; i < 30; i++) yield IN_JUMP;
  yield* until(c, () => c.bottom < 7.2 * TILE, 0, 300, 'the top of the draught');
  if (dir < 0) {
    yield* until(c, () => c.me.grounded === 1 && c.bottom === 8 * TILE && c.tx < 23.5, IN_LEFT, 300, 'the roof road');
    if (gems(c) < 2 && c.state.gems && Object.keys(c.state.gems).length) {
      yield* go(c, 18, { noHop: true }); // her gem, in the notch over the roof road
      for (let i = 0; i < 50; i++) yield i < 20 ? IN_JUMP : 0;
      yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing after the gem');
    }
    yield* until(c, () => c.tx < 12.6, IN_LEFT, 600, 'the shaft down');
    yield* until(c, () => c.me.grounded === 1 && c.bottom > 14.5 * TILE, 0, 300, 'the drop to the start hall');
    yield* go(c, 9);
  } else {
    yield* until(c, () => c.tx > 26.45, IN_RIGHT, 300, 'the hatch');
    yield* until(c, () => c.me.inDoor === 1, 0, 300, 'her door');
  }
}
/** The ferry: Water on her head, over the mist to the landing, until Water is home. */
export function* airFerry(c, flag = 'aboard2') {
  yield* until(c, () => c.has(flag) && onHead(c, 'water'), 0, 3000, 'Water aboard again');
  yield* go(c, 3);
  yield* until(c, () => c.player('water').inDoor === 1, 0, 300, 'Water home');
}

// ---------------------------------------------------------------- the solution
/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waterUp(c);
  yield* waterGem(c);
  yield* toPad(c);                                   // the sump freezes
  yield* until(c, () => at(c, 'air', 21, 39, 20), 0, 1500, 'Air in the east hall');
  yield* toKey(c);                                   // the turbine room opens; the sump thaws
  yield* until(c, () => gateOpen(c) && c.player('air').x + 10 < 29 * TILE, 0, 1500, 'Air out of the turbine room');
  yield* waterDown(c);
  yield* waterFerried(c);                            // home: her door is a frost pad too
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* airLift(c);
  yield* until(c, () => sumpFrozen(c), 0, 900, 'the sump to freeze');
  yield* airStepOff(c);
  yield* airCrawlEast(c);
  yield* airTurbine(c);
  yield* roofRoad(c, -1);                            // the crawl is one-way: the long way back
  yield* airFerry(c);
  yield* airCrawlEast(c);                            // over the sump Water's door keeps frozen
  yield* roofRoad(c, 1);
};

// ---------------------------------------------------------------- shortcuts that must fail
/** Air goes straight for the turbine room over the sump, with nobody on the pad. */
const airStraightOver = function* (c) {
  yield* until(c, () => c.player('water').x < 8.7 * TILE, 0, 300, 'Water out of the way');
  yield* airCrawlEast(c); yield* airTurbine(c); yield* roofRoad(c, 1); };
const waterWaits = function* (c) { yield* go(c, 8.4); yield* wait(c, 3000); };
const airAside = function* (c) { yield* go(c, 11.5); yield* wait(c, 3000); };
/** Air rides the breeze alone and tries to get onto the frost shelf herself. */
const airClimbsTheShelf = function* (c) {
  yield* go(c, 10, { noHop: true });
  for (let t = 0; t < 900; t++) {
    if (c.me.grounded === 1 && c.bottom <= 4 * TILE + 1) break;
    yield IN_RIGHT | (t % 20 < 10 ? IN_JUMP : 0);
  }
  if (c.bottom > 4 * TILE + 1) throw new Error('air could not get onto the frost shelf');
};
/** Water tries to jump the mist home (the gate is open, as if the turbine were spun). */
const waterJumpsTheMist = function* (c) {
  yield* until(c, () => c.player('air').x > 11 * TILE, 0, 300, 'Air out of the way');
  yield* go(c, 8.5);
  for (let i = 0; i < 60; i++) yield IN_LEFT | (i < 20 ? IN_JUMP : 0);
  yield* go(c, 1);
};
/** After the turbine, Air tries the short way back: up the five-tile drop into the crawl. */
const airJumpsBackUp = function* (c) {
  yield* airLift(c);
  yield* until(c, () => sumpFrozen(c), 0, 900, 'the sump to freeze');
  yield* airStepOff(c);
  yield* airCrawlEast(c);
  yield* airTurbine(c);
  yield* go(c, 22.5);
  for (let t = 0; t < 600; t++) {
    if (c.me.grounded === 1 && c.bottom <= 15 * TILE + 1) break;
    yield IN_LEFT | (t % 30 < 20 ? IN_JUMP : 0);
  }
  if (c.bottom > 15 * TILE + 1) throw new Error('air could not climb back up into the crawl');
};
const waterHoldsPadThenKey = function* (c) {
  yield* waterUp(c);
  yield* toPad(c);
  yield* until(c, () => at(c, 'air', 21, 39, 20), 0, 1500, 'Air in the east hall');
  yield* toKey(c);
  yield* wait(c, 3000);
};
/** Water never takes the key: Air waits under the turbine room door for it to rest on her head. */
const waterOnlyFreezes = function* (c) { yield* waterUp(c); yield* toPad(c); yield* wait(c, 3000); };
const airHoldsTheDoor = function* (c) {
  yield* airLift(c);
  yield* until(c, () => sumpFrozen(c), 0, 900, 'the sump to freeze');
  yield* airStepOff(c);
  yield* airCrawlEast(c);
  yield* go(c, 30);
  yield* until(c, () => c.tx > 33, IN_RIGHT, 1500, 'into the turbine room past its door');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['water', 'air'],
    scripts: { water, air },
    shortcuts: [
      { name: 'Air crosses the sump with nobody on the pad', scripts: { water: waterWaits, air: airStraightOver }, maxTicks: 2000 },
      { name: 'Air gets onto the frost shelf by herself', scripts: { water: waterWaits, air: airClimbsTheShelf }, maxTicks: 1500 },
      { name: 'Water jumps the mist home', scripts: { water: waterJumpsTheMist, air: airAside }, maxTicks: 1200 },
      { name: 'Air climbs back up into the crawl instead of the long way', scripts: { water: waterHoldsPadThenKey, air: airJumpsBackUp }, maxTicks: 3000 },
      { name: 'Air holds the turbine room door with her head, no key', scripts: { water: waterOnlyFreezes, air: airHoldsTheDoor }, maxTicks: 3000 },
    ],
  }],
  roles: {
    'water,air': {
      water: 'Rides Air up the breeze to the frost shelf, the only one who can step off there; freezes the sump for her, then opens the turbine room; her own door freezes it again.',
      air: 'The lift up the breeze and the ferry over the mist, the only one who can spin the turbine that opens both doors, and the long way back by the draught.',
    },
  },
};
