// Turnover: Earth + Air. Air reaches the clock only from Earth's head; Earth crosses the pit only on
// Air's head. The stone goes over first (only Earth can load it), Air flies home on the wind, and
// Earth crosses last, inside one run-down of the clock.
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, interact, until, wait, waitFlag } from '../../kit.mjs';

const on = (c, id) => c.ent(id).s.on === 1;
const stoneX = (c) => c.ent('stone').s.x / TILE;

/** Jump, steering until the centre passes x, and return on landing. */
function* hopTo(c, dir, x, hold = 20) {
  for (let t = 0; t < 150; t++) {
    const done = dir > 0 ? c.tx >= x : c.tx <= x;
    yield (done ? 0 : dir > 0 ? IN_RIGHT : IN_LEFT) | (t < hold ? IN_JUMP : 0);
    if (t > 4 && c.me.grounded === 1 && done) return;
  }
  throw new Error(`${c.me.element} could not hop to ${x} (at ${c.tx.toFixed(2)}, ${(c.bottom / TILE).toFixed(2)})`);
}

/** Earth: walk back out of the gallery to the ladder spot under the niche. */
function* earthToLadder(c, flag) {
  yield* until(c, () => c.tx < 1.45, IN_LEFT, 600, 'earth against the west wall');
  c.flag(flag);
}

/** Air: get onto Earth's head under the niche and touch the clock, then step off to the east. */
function* airSpinsClock(c, flag) {
  const earth = c.player('earth');
  if (c.bottom !== earth.y) yield* hopTo(c, -1, 1.45, 30);
  yield* until(c, () => c.bottom === earth.y && c.me.grounded === 1, IN_LEFT, 120, 'air on earth');
  yield* until(c, () => on(c, 'clock'), IN_LEFT | IN_JUMP, 60, 'the clock');
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 120, 'air back on earth');
  c.flag(flag);
}

/** Air: from the ladder room over the gallery (through the mist) and down onto the bank. */
function* airToBank(c) {
  yield* go(c, 4);
  yield* hopTo(c, 1, 5.5, 30);
  yield* until(c, () => c.tx >= 12.1, IN_RIGHT, 300, 'the end of the passage');
  // drop beside the bank's updraft (x=13), not into it
  for (let t = 0; t < 120 && c.me.grounded !== 1; t++) yield c.tx > 12.4 ? IN_LEFT : c.tx < 12.2 ? IN_RIGHT : 0;
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 15 * TILE, 0, 60, 'down onto the bank');
}

/** Air: press the button in the slot under the hatch; whatever is on the hatch lands on Air's head. */
function* airLoads(c, loaded) {
  yield* go(c, 10);
  yield* interact(c); // the button under the hatch
  yield* until(c, loaded, 0, 120, 'the load on my head');
}

/** Air: glide from the bank edge through the gate. */
function* airCrossing(c) {
  yield* until(c, () => c.tx >= 13.3, IN_RIGHT, 120, 'the bank edge');
  yield* until(c, () => c.tx > 21.8, IN_RIGHT | IN_JUMP, 200, 'through the gate');
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 120, 'the landing bay');
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // 1. load the stone: push it along the gallery onto the hatch (and pick up the gem on the way)
  yield* until(c, () => stoneX(c) >= 10, IN_RIGHT, 600, 'the stone onto the hatch');
  c.flag('pushed');
  // 2. be the ladder for the first crossing
  yield* earthToLadder(c, 'ladder');
  // while Air carries the stone over and flies home, fetch the gem down Earth's ladder of rungs
  yield* waitFlag(c, 'spun');
  yield* until(c, () => c.player('air').x / TILE > 4, 0, 200, 'air gone east');
  yield* go(c, 2.5);
  for (const rung of [14, 16]) {
    yield* wait(c, 3);
    yield* until(c, () => c.me.grounded === 0, IN_DOWN, 10, 'dropping through');
    yield* until(c, () => c.me.grounded === 1 && c.bottom === rung * TILE, 0, 60, `down to the rung at ${rung}`);
  }
  for (const rung of [14, 12]) {
    yield* until(c, () => c.me.grounded === 0, IN_JUMP, 20, 'takeoff');
    yield* until(c, () => c.me.grounded === 1 && c.bottom === rung * TILE, IN_JUMP, 90, `up to ${rung}`);
    yield* wait(c, 2);
  }
  yield* earthToLadder(c, 'ladder2');
  // 3. ladder again once Air is home, then run onto the hatch before the clock runs out
  yield* waitFlag(c, 'spun2');
  yield* go(c, 10);
  c.flag('onhatch');
  // ride Air over the pit; Air drops through the open exit hatch, and Earth steps in after it
  yield* until(c, () => c.me.grounded === 1 && c.tx > 22 && c.bottom >= 15 * TILE, 0, 900, 'the far bank');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * TILE, c.tx < 25.5 ? IN_RIGHT : IN_LEFT, 200, 'the exit room');
  yield* go(c, 24);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // Air starts on the passage mouth over the gallery, out of Earth's way.
  yield* waitFlag(c, 'ladder');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 12 * TILE, IN_LEFT, 120, 'down into the ladder room');
  yield* go(c, 2.6);
  yield* airSpinsClock(c, 'spun');
  // crossing 1: the stone
  yield* airToBank(c);
  const stone = c.ent('stone');
  yield* airLoads(c, () => stone.s.y + 30 === c.me.y);
  yield* airCrossing(c);
  // leave the stone on the scale: the lintel over the slot scrapes it off
  yield* until(c, () => c.tx >= 34.3, IN_RIGHT, 300, 'the slot and the fan');
  yield* until(c, () => c.bottom <= 4 * TILE && c.tx < 33.4, IN_LEFT, 400, 'up the wind');
  yield* until(c, () => c.tx < 4.6, IN_LEFT, 600, 'the corridor');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 11 * TILE, 0, 200, 'down the shaft');
  // crossing 2: Earth
  yield* airSpinsClock(c, 'spun2');
  yield* airToBank(c);
  yield* go(c, 11.4);
  yield* waitFlag(c, 'onhatch');
  const earth = c.player('earth');
  yield* airLoads(c, () => earth.y + 30 === c.me.y && earth.grounded === 1);
  yield* airCrossing(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * TILE, IN_RIGHT, 200, 'the exit room');
  yield* go(c, 28);
};

// ---- shortcuts that must fail ------------------------------------------------------------

/** Earth loads the stone and then just waits at the ladder spot, never lending its head. */
const earthLoadsAndIdles = function* (c) {
  yield* until(c, () => stoneX(c) >= 10, IN_RIGHT, 600, 'the stone onto the hatch');
  yield* until(c, () => c.tx < 2.5, IN_LEFT, 600, 'back in the ladder room');
  yield* until(c, () => c.tx > 3.4, IN_RIGHT, 120, 'out of the way, east of the niche');
};
/** Air tries every way at the clock without Earth: straight up from under the niche, and leaping in
 * from the shelf and from the passage mouth. */
const airAloneAtTheClock = function* (c) {
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 12 * TILE && c.tx < 4.5, IN_LEFT, 200, 'down into the ladder room');
  // a full jump, steering left the whole way: true while the clock has come on
  function* leapLeft() {
    for (let t = 0; t < 200; t++) {
      yield IN_LEFT | (t < 30 ? IN_JUMP : 0);
      if (on(c, 'clock')) return;
      if (t > 5 && c.me.grounded === 1) return;
    }
  }
  for (let i = 0; i < 3 && !on(c, 'clock'); i++) {
    yield* until(c, () => c.tx < 1.36, IN_LEFT, 120, 'under the niche');
    yield* leapLeft();                       // straight up from under the niche
    if (on(c, 'clock')) break;
    yield* go(c, 3.5);
    yield* leapLeft();                       // a running leap in from the shelf
    if (on(c, 'clock')) break;
  }
  if (!on(c, 'clock')) throw new Error('the clock is out of reach without Earth to stand on');
};

/** Earth sets off for the bank on foot, through the passage over the gallery. */
const earthWalksToTheBank = function* (c) {
  yield* until(c, () => stoneX(c) >= 10, IN_RIGHT, 600, 'the stone onto the hatch');
  yield* until(c, () => c.tx < 4.2, IN_LEFT, 600, 'back in the ladder room');
  yield* hopTo(c, 1, 5.5, 30);
  yield* until(c, () => c.tx > 12.5, IN_RIGHT, 600, 'the bank, on foot');
};
const airWaitsOnTheBank = function* (c) {
  yield* airToBank(c);
};

/** Earth climbs onto Air's head and Air carries it along the passage to the bank. */
const earthRides = function* (c) {
  yield* until(c, () => stoneX(c) >= 10, IN_RIGHT, 600, 'the stone onto the hatch');
  yield* until(c, () => c.tx < 1.5, IN_LEFT, 600, 'back in the ladder room');
  c.flag('ready');
  yield* until(c, () => c.has('under'), 0, 600, 'air underneath');
  const air = c.player('air');
  for (let t = 0; t < 120 && !(c.me.grounded === 1 && c.bottom === air.y); t++) {
    const ax = (air.x + 10) / TILE;
    yield (c.tx < ax - 0.1 ? IN_RIGHT : c.tx > ax + 0.1 ? IN_LEFT : 0) | (t < 20 ? IN_JUMP : 0);
  }
  yield* until(c, () => c.me.grounded === 1 && c.bottom === air.y, 0, 60, 'standing on air');
  c.flag('aboard');
  yield* until(c, () => c.has('arrived'), 0, 900, 'the ride');
};
const airCarriesEarthOverTheGallery = function* (c) {
  yield* waitFlag(c, 'ready');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 12 * TILE, IN_LEFT, 200, 'down into the ladder room');
  yield* go(c, 3.2);
  c.flag('under');
  yield* waitFlag(c, 'aboard');
  yield* until(c, () => c.tx >= 4.3, IN_RIGHT, 120, 'the foot of the passage, with Earth aboard');
  const rider = c.player('earth');
  if (rider.y + 30 !== c.me.y) throw new Error(`earth fell off before the leap (earth ${((rider.x + 13) / TILE).toFixed(2)},${((rider.y + 30) / TILE).toFixed(2)})`);
  for (let t = 0; t < 40; t++) yield IN_RIGHT | (t < 30 ? IN_JUMP : 0); // the stack leaps into the passage
  for (let t = 0; t < 600 && !(c.tx > 12.5 || c.state.deaths > 0); t++) yield IN_RIGHT;
  const e = c.player('earth');
  if (!(c.tx > 12.5 || c.state.deaths > 0)) throw new Error(`stuck: air ${c.tx.toFixed(2)},${(c.bottom / TILE).toFixed(2)} earth ${((e.x + 13) / TILE).toFixed(2)},${((e.y + 30) / TILE).toFixed(2)}`);
  if (c.state.deaths > 0) throw new Error('the 1-tall passage scraped Earth off onto the mist, and Earth died');
  c.flag('arrived');
};

/** Air goes for the stone before anyone has started the clock. */
const earthLoadsOnly = function* (c) {
  yield* until(c, () => stoneX(c) >= 10, IN_RIGHT, 600, 'the stone onto the hatch');
  c.flag('pushed');
  yield* until(c, () => c.tx < 2.5, IN_LEFT, 600, 'back in the ladder room');
};
const airTakesTheStoneEarly = function* (c) {
  yield* waitFlag(c, 'pushed');
  yield* until(c, () => c.tx >= 12.1, IN_RIGHT, 300, 'the end of the passage');
  for (let t = 0; t < 120 && c.me.grounded !== 1; t++) yield c.tx > 12.4 ? IN_LEFT : c.tx < 12.2 ? IN_RIGHT : 0;
  const stone = c.ent('stone');
  for (let i = 0; i < 5; i++) {
    yield* go(c, 10);
    yield* interact(c);
    yield* wait(c, 70);
  }
  yield* until(c, () => stone.s.y + 30 === c.me.y, 0, 1, 'the stone on my head with the clock stopped');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['earth', 'air'],
      scripts: { earth, air },
      shortcuts: [
        { name: 'Air reaches the clock without Earth', scripts: { earth: earthLoadsAndIdles, air: airAloneAtTheClock }, maxTicks: 2000 },
        { name: 'Earth walks to the bank through the passage', scripts: { earth: earthWalksToTheBank, air: airWaitsOnTheBank }, maxTicks: 2000 },
        { name: 'Air carries Earth through the passage', scripts: { earth: earthRides, air: airCarriesEarthOverTheGallery }, maxTicks: 2000 },
        { name: 'Air takes the stone before the clock is running', scripts: { earth: earthLoadsOnly, air: airTakesTheStoneEarly }, maxTicks: 2000 },
      ],
    },
  ],
  roles: {
    'earth,air': {
      earth: "Loads the stone onto the hatch, is the ladder under the clock twice, and crosses last on Air's head.",
      air: 'Spins the clock from Earth\'s head, carries the stone and then Earth over the pit, and flies home on the wind in between.',
    },
  },
};
