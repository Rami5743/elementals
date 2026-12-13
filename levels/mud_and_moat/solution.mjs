// Mud and Moat: the solution, as plain scripts (one per player), sequenced with flags.
// Phases are exported so recovery.mjs can replay them around a mistake.
import { IN_DOWN, IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, wait, waitFlag, climbOnto } from '../../kit.mjs';

const LOFT = 7 * TILE;            // the loft floor's top
const BANK = 19 * TILE;           // the start bank's top
export const lit = (c) => c.ent('torch').s.on === 1;
export const stoneOn = (c, plate) => c.ent(plate).s.on === 1;
export const onLoft = (c, el) => { const p = el ? c.player(el) : c.me; return p.y + (el === 'air' || (!el && c.me.element === 'air') ? 28 : 30) <= LOFT && p.grounded === 1; };
const inLoft = (c) => c.bottom === LOFT && c.me.grounded === 1;

/** Ride a partner's head until the wind takes you off it, then into the shaft at `shaftX`, up, and off onto the loft towards `dir`. */
export function* rideUp(c, carrier, shaftX, dir) {
  yield* until(c, () => c.bottom < c.player(carrier).y - 3, 0, 3000, `the wind to lift ${c.me.element} off ${carrier}`);
  const into = shaftX > c.tx ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => Math.abs(c.tx - shaftX) < 0.35 || c.bottom < 15 * TILE, into, 200, 'into the shaft');
  yield* until(c, () => c.bottom < 6 * TILE, 0, 600, 'the top of the shaft');
  yield* until(c, () => inLoft(c), dir > 0 ? IN_RIGHT : IN_LEFT, 300, 'onto the loft');
}

/** Wait to be standing in the exit pocket, then step to the middle of the door at x. */
export function* settle(c, x) {
  yield* until(c, () => c.bottom === 10 * TILE && c.me.grounded === 1, 0, 3000, 'the trapdoor to open');
  yield* go(c, x);
}

/** Walk to the middle of tile x, hopping whenever a step (the trench's side, the stone) stops the walk. */
export function* travel(c, x, max = 900) {
  const goal = x * TILE + TILE / 2;
  let last = c.cx, still = 0, hold = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 5 && c.me.grounded === 1) return;
    still = Math.abs(c.cx - last) < 0.3 && c.me.grounded === 1 ? still + 1 : 0;
    last = c.cx;
    if (still > 3) { hold = 14; still = 0; }
    yield (d > 0 ? IN_RIGHT : IN_LEFT) | (hold-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not travel to ${x} (at ${c.tx.toFixed(2)})`);
}

/** Earth: down into the stone's trench at x = 27, on the stone's left (the hole there is one tile wide). */
export function* intoTrench(c) {
  yield* travel(c, 27);
  for (let t = 0; !(c.bottom === 8 * TILE && c.me.grounded === 1); t++) {
    if (t > 240) throw new Error('earth could not get down into the trench');
    const d = 27.5 * TILE - c.cx;
    yield Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
}

/** Hop over the stone (or anything a tile high) towards x. */
export function* hopTo(c, x) {
  yield* jump(c, x > c.tx ? 1 : -1, { steerUntil: x });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  yield* go(c, x);
}

// ---- Air: keeps the mud wind blowing, then rides the moat wind last, on Water's head ----
export function* airTurbine(c) {
  yield* go(c, 14.4);                                          // on the turbine: the mud wind blows
  yield* until(c, () => onLoft(c, 'fire') && onLoft(c, 'water'), 0, 3000, 'Water and Fire on the loft');
  yield* go(c, 16.5);                                          // off it, out of the way
}
export function* airRide(c) {
  yield* waitFlag(c, 'waterBack');                             // Water is back on the bank, by the moat
  yield* climbOnto(c, 'water', 1);
  c.flag('airOn');
  yield* rideUp(c, 'water', 1.5, 1);
  c.flag('airUp');
}
export function* airHome(c) {
  yield* go(c, 10);
  yield* jump(c, 0);                                           // the gem under the roof
  yield* go(c, 17); yield* settle(c, 17);
}
const air = function* (c) { yield* airTurbine(c); yield* airRide(c); yield* airHome(c); };

// ---- Fire: thrown second, lights the torch from Water's head; the stone drops onto the wind plate ----
export function* fireThrown(c) {
  yield* go(c, 20);                                            // past Air on the turbine
  yield* waitFlag(c, 'earthBack');
  yield* climbOnto(c, 'earth', -1);
  c.flag('fireOn');
  yield* rideUp(c, 'earth', 38.5, -1);
}
export function* fireTorch(c) {
  yield* waitFlag(c, 'ladder');
  yield* climbOnto(c, 'water', c.cx > c.player('water').x + 11 ? 1 : -1);
  yield* jump(c, 0);                                           // from Water's head, up into the notch: the torch
  yield* until(c, () => lit(c), 0, 60, 'the torch');
  yield* until(c, () => stoneOn(c, 'wind_plate'), 0, 300, 'the stone in its trench, on the wind plate');
  yield* travel(c, 23);                                        // off Water, through the trench, over the stone
  yield* jump(c, 0);                                           // the gem under the roof
}
export function* fireHome(c) { yield* go(c, 19); c.flag('fireWaits'); yield* settle(c, 19); }
const fire = function* (c) { yield* fireThrown(c); yield* fireTorch(c); yield* fireHome(c); };

// ---- Earth: throws Water, then Fire, up the mud wind; rides the moat wind on Water; moves the stone last ----
export function* earthThrow(c, riderFlag, rider) {
  yield* waitFlag(c, riderFlag);
  yield* until(c, () => c.tx >= 38.2, IN_RIGHT, 900, 'the foot of the mud wind');
  yield* until(c, () => onLoft(c, rider), 0, 900, `${rider} up the shaft`);   // stays under them until they are up
}
export function* earthThrows(c) {
  yield* earthThrow(c, 'waterOn', 'water');
  yield* go(c, 25);
  c.flag('earthBack');
  yield* earthThrow(c, 'fireOn', 'fire');
}
export function* earthBoards(c) {
  yield* go(c, 22);
  yield* jump(c, 0);                                           // the gem over the bank
  yield* go(c, 14.2);
  yield* waitFlag(c, 'waterReady');
  yield* climbOnto(c, 'water', 1);
  c.flag('earthOn');
  yield* until(c, () => c.player('water').grounded === 1 && c.player('water').y + 30 === LOFT, 0, 3000, 'the moat wind');
  yield* until(c, () => c.tx >= 6, IN_RIGHT, 200, 'off Water');
  c.flag('earthUp');
}
export function* earthStone(c) {
  yield* intoTrench(c);                                        // down into the trench, left of the stone
  yield* waitFlag(c, 'airUp');                                 // the moat wind is nobody's way up any more
  yield* until(c, () => c.ent('stone').s.x >= 31 * TILE, IN_RIGHT, 600, 'the stone onto the gate plate');
  yield* until(c, () => c.ent('trapdoor').s.open >= 8 * TILE - 4, 0, 300, 'the trapdoor');
}
export function* earthHome(c) {
  yield* travel(c, 23);                                        // out of the trench
  yield* until(c, () => c.bottom > LOFT + 8, IN_LEFT, 600, 'into the pocket');
  yield* settle(c, 21);
}
const earth = function* (c) { yield* earthThrows(c); yield* earthBoards(c); yield* earthStone(c); yield* earthHome(c); };

// ---- Water: thrown up as Fire's ladder, down the drop, up with Earth, down again, up with Air ----
export function* waterThrown(c) {
  yield* climbOnto(c, 'earth', -1);
  c.flag('waterOn');
  yield* rideUp(c, 'earth', 38.5, -1);
  yield* go(c, 34);                                            // under the torch's notch
  c.flag('ladder');
  yield* until(c, () => lit(c), 0, 3000, 'Fire to light the torch from her head');
}
/** Back down the drop to the bank by the moat. */
export function* waterDown(c, flag, gem = false, afterEarth = !gem) {
  if (gem) {
    yield* until(c, () => c.player('fire').x < 25 * TILE, 0, 600, 'Fire off her head');
    yield* travel(c, 26);                                      // across the trench
    yield* waitFlag(c, 'fireWaits');
    yield* go(c, 12);
    yield* jump(c, 0);                                         // the gem over the drop
  } else if (afterEarth) {
    yield* until(c, () => c.player('earth').x > 14.5 * TILE, 0, 600, 'Earth past the drop');
  }
  yield* go(c, 12.5);                                          // the drop, left of the exit pocket
  yield* until(c, () => c.bottom > LOFT + 8, IN_DOWN, 60, 'through the drop');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === BANK, 0, 300, 'the bank');
  yield* go(c, 12.5);
  c.flag(flag);
}
/** Into the moat with a rider aboard, up its wind, and off onto the loft. */
export function* waterRide(c, riderFlag, upFlag) {
  yield* waitFlag(c, riderFlag);
  yield* until(c, () => c.tx <= 2, IN_LEFT, 900, 'the foot of the moat wind');
  yield* until(c, () => c.bottom < 6 * TILE, 0, 3000, 'the moat wind');
  yield* until(c, () => c.bottom === LOFT && c.me.grounded === 1 && c.tx >= 4, IN_RIGHT, 300, 'onto the loft');
  yield* waitFlag(c, upFlag);
}
export function* waterHome(c) { yield* go(c, 15); yield* settle(c, 15); }
const water = function* (c) {
  yield* waterThrown(c);
  yield* waterDown(c, 'waterReady', true);
  yield* waterRide(c, 'earthOn', 'earthUp');
  yield* waterDown(c, 'waterBack');
  yield* waterRide(c, 'airOn', 'airUp');
  yield* waterHome(c);
};

// ---- Shortcuts that must fail ----

const idle = function* (c) { yield* wait(c, 6000); };

/** Air starts the mud wind's run-down and races onto Earth, who waits at the edge of the mud. */
const cheatAirRun = {
  air: function* (c) {
    yield* go(c, 14.4);                                        // the turbine: the wind blows
    yield* waitFlag(c, 'earthWaits');
    yield* go(c, 25.6);                                        // off it: 180 ticks of wind left
    yield* climbOnto(c, 'earth', -1);
    c.flag('airOn');
    yield* rideUp(c, 'earth', 38.5, -1);
  },
  earth: function* (c) {
    yield* go(c, 26.7);
    c.flag('earthWaits');
    yield* waitFlag(c, 'airOn');
    yield* until(c, () => c.tx >= 38.2, IN_RIGHT, 900, 'the foot of the mud wind');
    yield* wait(c, 3000);
  },
  fire: idle, water: idle,
};

/** Earth hops in the mud wind, with Air keeping it blowing, to climb it on his own. */
const cheatEarthHops = {
  air: function* (c) { yield* go(c, 14.4); yield* wait(c, 6000); },
  earth: function* (c) {
    yield* until(c, () => c.tx >= 38.2, IN_RIGHT, 900, 'the foot of the mud wind');
    let n = 0;
    yield* until(c, () => c.bottom <= LOFT, (n++ % 24) < 14 ? IN_JUMP : 0, 2400, 'the loft, hopping in the mud wind');
  },
  fire: idle, water: idle,
};

/** Earth stands on the gate plate himself instead of moving the stone, and runs for the trapdoor. */
const cheatEarthHoldsTheGate = {
  fire, water, air,
  earth: function* (c) {
    yield* earthThrows(c);
    yield* earthBoards(c);
    yield* go(c, 26);
    yield* jump(c, 1, { steerUntil: 28 });                     // onto the stone, which lies flush with the floor
    yield* travel(c, 33);                                      // across the trench, out of everyone's way
    yield* waitFlag(c, 'airUp');
    yield* until(c, () => c.me.grounded === 1 && c.bottom === 8 * TILE, IN_LEFT, 300, 'the trench');
    yield* go(c, 31);                                          // on the gate plate himself
    yield* until(c, () => ['fire', 'water', 'air'].every((e) => c.player(e).inDoor === 1), 0, 1500, 'the others home');
    yield* earthHome(c);
  },
};

/** Water, Earth and Air stack up on the bank so that one ride of the moat wind takes all three. */
const cheatTowerOfThree = {
  fire,
  air: function* (c) {
    yield* airTurbine(c);
    yield* waitFlag(c, 'earthOn');
    yield* climbOnto(c, 'earth', 1);
    c.flag('airOn');
    yield* wait(c, 6000);
  },
  earth: function* (c) {
    yield* earthThrows(c);
    yield* go(c, 14.2);
    yield* waitFlag(c, 'waterReady');
    yield* climbOnto(c, 'water', 1);
    c.flag('earthOn');
    yield* wait(c, 6000);
  },
  water: function* (c) {
    yield* waterThrown(c);
    yield* waterDown(c, 'waterReady', true);
    yield* waitFlag(c, 'airOn');
    yield* until(c, () => c.tx <= 2, IN_LEFT, 900, 'the foot of the moat wind with both aboard');
    if (c.player('air').y > c.player('earth').y) throw new Error('the low roof scraped Air off the tower');
    yield* wait(c, 6000);
  },
};

/** Fire, thrown up alone, jumps for the torch from the loft floor (and from the stone's hatch), with no ladder. */
const cheatFireAlone = {
  air: function* (c) { yield* go(c, 14.4); yield* wait(c, 6000); },
  water: function* (c) { yield* go(c, 18); yield* wait(c, 6000); },
  earth: function* (c) { yield* earthThrow(c, 'fireOn', 'fire'); yield* wait(c, 6000); },
  fire: function* (c) {
    yield* wait(c, 60);
    yield* go(c, 21);
    yield* climbOnto(c, 'earth', -1);
    c.flag('fireOn');
    yield* rideUp(c, 'earth', 38.5, -1);
    for (const x of [34, 33.7, 34.3]) { yield* go(c, x); yield* jump(c, 0); }
    if (!lit(c)) throw new Error('Fire alone cannot reach the torch');
    yield* wait(c, 6000);
  },
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [
      { name: 'Air starts the mud wind and races to be thrown by it', scripts: cheatAirRun },
      { name: 'Earth hops up the mud wind by himself', scripts: cheatEarthHops },
      { name: 'Earth holds the gate plate himself and runs for the trapdoor', scripts: cheatEarthHoldsTheGate },
      { name: 'A tower of three rides the moat wind at once', scripts: cheatTowerOfThree },
      { name: 'Fire lights the torch without a ladder', scripts: cheatFireAlone },
    ],
  }],
  roles: {
    'fire,water,earth,air': {
      earth: 'Wades the mud and throws Fire up its wind; rides the moat wind on Water; moves the stone last.',
      water: 'Wades the moat: the only carrier up its wind. Takes Earth up, comes back down, takes Air up.',
      fire: 'Thrown first; lights the torch that drops the stone onto the moat wind\'s plate.',
      air: 'Keeps the mud wind blowing on the turbine, so she can never ride it; goes up last on Water.',
    },
  },
};
