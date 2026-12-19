// Wading Home: all four. Every home stands on a shelf over its owner's own liquid: Fire's over the
// lava, Water's over the pool, Earth's over the mud. Whoever stands in their own liquid can lift a
// partner up through the shelf above it, and nobody else can stand there, so nobody is ever lifted
// into their own home: everyone gets home through somebody else's.
//
// Fire lifts Air into his home, where only Air works the turbine that opens the way from Water's
// home to Earth's. Water lifts Earth into her home, Earth walks through to his own and stands on
// the heavy plate that opens the way from Water's home to Fire's. Water lifts Fire, who walks home.
// Then Water is the last one down, with nobody in a liquid to lift her: she freezes her pool, and
// Air comes back down out of her own home onto the ice to be the ladder, because Air is the only
// one who can jump three tiles back up out of the ice afterwards.
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, leap, until } from '../../kit.mjs';

const HALF = { fire: 11, water: 11, earth: 13, air: 10 };
const pcx = (p) => p.x + HALF[p.element];
const toward = (from, to, dead = 2) => (to > from + dead ? IN_RIGHT : to < from - dead ? IN_LEFT : 0);
const SHELF = 17; // the row of the three shelves (the floor of the dips in the homes)
const UP = 15; // the raised floor of the homes

/** True when I stand on that partner's head. */
const onHead = (c, el) => {
  const p = c.player(el);
  return c.me.grounded === 1 && Math.abs(c.bottom - p.y) < 3 && Math.abs(c.cx - pcx(p)) < 20;
};

/** Climb onto a partner who is standing still: jump and steer onto their head. */
function* mount(c, el, max = 400) {
  let held = 0;
  let released = true;
  for (let t = 0; t < max; t++) {
    if (onHead(c, el)) {
      for (let k = 0; k < 20; k++) yield toward(c.cx, pcx(c.player(el)));
      return;
    }
    const p = c.player(el);
    let bits = toward(c.cx, pcx(p), 3);
    if (c.me.grounded === 1 && released && held === 0) { held = 30; released = false; }
    if (held > 0) { bits |= IN_JUMP; held--; } else released = true;
    yield bits;
  }
  throw new Error(`${c.me.element} could not climb onto ${el} (at ${c.tx.toFixed(2)})`);
}

/** Ride: stay centred on the carrier until pred(). */
function* ride(c, el, pred, max = 4000, what = 'the ride') {
  for (let t = 0; t < max; t++) {
    if (pred()) return;
    yield toward(c.cx, pcx(c.player(el)), 4);
  }
  throw new Error(`${c.me.element} waited too long for ${what}`);
}

/** Jump straight up through the shelf overhead and land on it. */
function* shelfJump(c) {
  for (let t = 0; t < 200; t++) {
    yield t < 30 ? IN_JUMP : 0;
    if (t > 5 && c.me.grounded === 1) break;
  }
  if (Math.abs(c.bottom - SHELF * TILE) > 2) throw new Error(`${c.me.element} missed the shelf (bottom ${c.bottom}, tx ${c.tx.toFixed(2)})`);
}

/** Walk to tile x, hopping whenever grounded (gets out of a dip, over a partner). */
function* bound(c, x, hold = 30, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0;
  let released = true;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 6 && c.me.grounded === 1) return;
    if (c.me.grounded === 1 && released && h <= 0) { h = hold; released = false; }
    let bits = d > 3 ? IN_RIGHT : d < -3 ? IN_LEFT : 0;
    if (h > 0) { bits |= IN_JUMP; h--; } else released = true;
    yield bits;
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
}

/** A full jump towards tile x, steering until over it, then down. */
function* hopTo(c, x) {
  const goal = x * TILE + TILE / 2;
  for (let t = 0; t < 30; t++) yield 0; // release whatever was held
  for (let t = 0; t < 200; t++) {
    const d = goal - c.cx;
    let bits = d > 4 ? IN_RIGHT : d < -4 ? IN_LEFT : 0;
    if (t < 30) bits |= IN_JUMP;
    yield bits;
    if (t > 5 && c.me.grounded === 1) return;
  }
  throw new Error(`${c.me.element} did not land after hopping to ${x}`);
}

/** Drop down through the one-way tile I stand on. */
function* dropThrough(c) {
  const y0 = c.bottom;
  for (let t = 0; t < 120; t++) {
    yield t < 6 ? IN_DOWN : 0;
    if (t > 6 && c.me.grounded === 1 && c.bottom > y0 + 8) return;
  }
  throw new Error(`${c.me.element} did not drop through (bottom ${c.bottom})`);
}

const frozen = (c) => c.ent('pool').s.on === 1;
const abOpen = (c) => c.ent('gate_ab').s.open >= 90;
const bcOpen = (c) => c.ent('gate_bc').s.open >= 90;
const LAVA = 2, POOL = 15, MUD = 26, AB = 10, BC = 24, KEY = 5, PAD = 29, KITE = 31;
const X = { fire: 7, water: 18, air: 33, earth: 34 };
const MID = 20; // the middle hall, where the stacks are built for the mud and the ice
const onHeadOf = (c, el) => {
  const p = c.player(el);
  return p.grounded === 1 && Math.abs(p.y + (p.element === 'air' ? 28 : 30) - c.me.y) < 3 && Math.abs(pcx(p) - c.cx) < 20;
};

/** From Water's home (B) across Earth's dip to tile x in Earth's home (C). */
function* bToC(c, x) {
  yield* go(c, BC - 1);
  yield* go(c, MUD);
  yield* bound(c, x);
}
/** From Earth's home (C) back over his dip into Water's home. */
function* cToB(c, x) {
  yield* go(c, MUD);
  yield* bound(c, BC - 1);
  yield* go(c, x);
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // 1. Fire lifts Earth into Fire's home: the heavy key there latches the way from Water's home to Earth's
  yield* mount(c, 'fire');
  c.flag('e-on-f');
  yield* ride(c, 'fire', () => c.has('f-at-lava'), 4000, 'Fire to wade into the lava');
  yield* shelfJump(c);
  c.flag('e-in-a');
  yield* bound(c, KEY);
  yield* until(c, () => bcOpen(c), 0, 300, 'the door B-C to latch');
  // 2. through Water's home to his own (Air holds the door A-B), and straight back down into his mud
  yield* until(c, () => abOpen(c), 0, 3000, 'the door A-B');
  yield* go(c, AB - 1);
  yield* hopTo(c, AB + 1); // over the sludge
  yield* go(c, POOL - 2);
  yield* go(c, POOL);
  yield* bound(c, POOL + 3);
  yield* go(c, BC - 3); // gem high in Water's home
  yield* hopTo(c, BC - 3);
  yield* bToC(c, MUD);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === SHELF * TILE, 0, 120, 'the mud shelf');
  yield* dropThrough(c);
  c.flag('e-in-mud');
  // 3. Earth lifts Water into his home, where her freeze pad is
  yield* go(c, MID + 1, { noHop: true });
  yield* until(c, () => c.has('w-mid'), 0, 4000, 'Water to come over');
  c.flag('e-ready-w');
  yield* until(c, () => onHeadOf(c, 'water'), 0, 600, 'Water to climb on');
  yield* go(c, MUD, { noHop: true });
  c.flag('e-at-mud');
  yield* until(c, () => c.has('w-in-c'), 0, 900, 'Water to go up');
  // 4. the last one down: onto Air, who stands on the ice
  yield* until(c, () => c.has('a-ready'), 0, 4000, 'Air to come down onto the ice');
  yield* go(c, MID + 2, { noHop: true });
  yield* mount(c, 'air');
  c.flag('e-on-a');
  yield* ride(c, 'air', () => c.has('a-at-ice'), 2000, 'Air to stand under the pool shelf');
  yield* shelfJump(c);
  c.flag('e-in-b');
  yield* bound(c, POOL + 3);
  yield* bToC(c, X.earth);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // 1. Water lifts Air into her home; once Earth has latched the door B-C, on to the turbine
  yield* mount(c, 'water');
  c.flag('a-on-w');
  yield* ride(c, 'water', () => c.has('w-at-pool'), 4000, 'Water to wade in');
  yield* shelfJump(c);
  c.flag('a-in-b');
  yield* bound(c, POOL + 3);
  yield* until(c, () => bcOpen(c), 0, 3000, 'the door B-C');
  yield* bToC(c, KITE);
  // 2. keep the turbine turning (it holds the door A-B) until Fire is home and the pool is ice
  yield* until(c, () => c.has('f-home') && frozen(c), 0, 8000, 'Fire home and the pool frozen');
  // 3. out of her own home, down through the pool shelf onto the ice, out to the middle hall
  yield* cToB(c, POOL);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === SHELF * TILE, 0, 120, 'the pool shelf');
  yield* dropThrough(c);
  yield* go(c, MUD - 2); // gem on the near bank of the mud
  yield* go(c, MID);
  c.flag('a-ready');
  yield* until(c, () => onHeadOf(c, 'earth'), 0, 900, 'Earth to climb on');
  yield* go(c, POOL, { noHop: true });
  c.flag('a-at-ice');
  yield* until(c, () => c.has('e-in-b'), 0, 900, 'Earth to go up');
  // 4. and up out of the ice alone: nobody else jumps that high
  yield* shelfJump(c);
  yield* bound(c, POOL + 3);
  yield* until(c, () => c.player('earth').x > (BC + 2) * TILE, 0, 900, 'Earth ahead');
  yield* bToC(c, X.air);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* until(c, () => c.has('e-on-f'), 0, 600, 'Earth to climb on');
  yield* go(c, LAVA, { noHop: true });
  c.flag('f-at-lava');
  yield* until(c, () => c.has('e-in-a'), 0, 600, 'Earth to go up');
  yield* go(c, 1); // gem on the far bank of the lava
  yield* hopTo(c, 1);
  yield* go(c, 6, { noHop: true });
  yield* until(c, () => c.has('w-ready-f'), 0, 3000, 'Water to come back');
  yield* mount(c, 'water');
  c.flag('f-on-w');
  yield* ride(c, 'water', () => c.has('w-at-pool2'), 4000, 'Water to wade in');
  yield* shelfJump(c);
  c.flag('f-in-b');
  // through the door Air holds, over the sludge, into his own home
  yield* until(c, () => abOpen(c) && c.player('earth').x > (BC + 1) * TILE, 0, 3000, 'the door A-B, and Earth through');
  yield* bound(c, POOL - 2);
  yield* go(c, AB + 1);
  yield* hopTo(c, AB - 1); // over the sludge
  yield* go(c, X.fire);
  c.flag('f-home');
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* until(c, () => c.has('a-on-w'), 0, 600, 'Air to climb on');
  yield* go(c, POOL, { noHop: true });
  c.flag('w-at-pool');
  yield* until(c, () => c.has('a-in-b'), 0, 600, 'Air to go up');
  yield* go(c, 8, { noHop: true });
  c.flag('w-ready-f');
  yield* until(c, () => c.has('f-on-w'), 0, 3000, 'Fire to climb on');
  yield* go(c, POOL, { noHop: true });
  c.flag('w-at-pool2');
  yield* until(c, () => c.has('f-in-b'), 0, 600, 'Fire to go up');
  // over to the mud, onto Earth, up into his home and onto the freeze pad
  yield* go(c, MID - 1);
  c.flag('w-mid');
  yield* until(c, () => c.has('e-ready-w'), 0, 4000, 'Earth to come out of the mud');
  yield* mount(c, 'earth');
  c.flag('w-on-e');
  yield* ride(c, 'earth', () => c.has('e-at-mud'), 2000, 'Earth to wade into the mud');
  yield* shelfJump(c);
  yield* bound(c, PAD);
  yield* until(c, () => frozen(c), 0, 60, 'the pool to freeze');
  c.flag('w-in-c');
  yield* cToB(c, POOL + 2);
  yield* hopTo(c, POOL - 1); // gem over her own shelf, then out of the dip
  yield* bound(c, X.water);
};

// ---------------------------------------------------------------------------------------------
// Shortcuts that must fail
// ---------------------------------------------------------------------------------------------

// 1. Fire goes up last, on Air on the ice, so that Earth never has to come back down. Water rides
//    Fire into his home instead, walks round to the freeze pad and home. It fails because Air
//    cannot be in two places: the door A-B is open only while she turns the turbine, and she is
//    the ladder on the ice.
function* earthStaysHome(c) {
  yield* mount(c, 'fire');
  c.flag('e-on-f');
  yield* ride(c, 'fire', () => c.has('f-at-lava'), 4000, 'Fire to wade into the lava');
  yield* shelfJump(c);
  c.flag('e-in-a');
  yield* bound(c, KEY);
  yield* until(c, () => abOpen(c), 0, 3000, 'the door A-B');
  yield* go(c, AB - 1);
  yield* hopTo(c, AB + 1);
  yield* go(c, POOL - 2);
  yield* go(c, POOL);
  yield* bound(c, POOL + 3);
  yield* bToC(c, X.earth);
  c.flag('e-home');
}
function* airTurnsThenLadders(c) {
  yield* mount(c, 'water');
  c.flag('a-on-w');
  yield* ride(c, 'water', () => c.has('w-at-pool'), 4000, 'Water to wade in');
  yield* shelfJump(c);
  c.flag('a-in-b');
  yield* bound(c, POOL + 3);
  yield* until(c, () => bcOpen(c), 0, 3000, 'the door B-C');
  yield* bToC(c, KITE);
  yield* until(c, () => c.has('w-home') && frozen(c), 0, 8000, 'Water home and the pool frozen');
  yield* cToB(c, POOL);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === SHELF * TILE, 0, 120, 'the pool shelf');
  yield* dropThrough(c);
  yield* go(c, MID);
  c.flag('a-ready');
  yield* until(c, () => onHeadOf(c, 'fire'), 0, 900, 'Fire to climb on');
  yield* go(c, POOL, { noHop: true });
  c.flag('a-at-ice');
  yield* until(c, () => c.has('f-in-b'), 0, 900, 'Fire to go up');
  yield* shelfJump(c);
  yield* bound(c, POOL + 3);
  yield* bToC(c, X.air);
}
function* waterRidesFire(c) {
  yield* until(c, () => c.has('a-on-w'), 0, 600, 'Air to climb on');
  yield* go(c, POOL, { noHop: true });
  c.flag('w-at-pool');
  yield* until(c, () => c.has('a-in-b'), 0, 600, 'Air to go up');
  yield* until(c, () => c.has('f-back'), 0, 3000, 'Fire to come back from the lava');
  yield* go(c, 8, { noHop: true });
  yield* mount(c, 'fire');
  c.flag('w-on-f');
  yield* ride(c, 'fire', () => c.has('f-at-lava2'), 4000, 'Fire to wade in again');
  yield* shelfJump(c);
  c.flag('w-in-a');
  yield* until(c, () => abOpen(c) && c.has('e-home'), 0, 4000, 'the door A-B');
  yield* bound(c, AB - 1);
  yield* hopTo(c, AB + 1);
  yield* go(c, POOL - 2);
  yield* go(c, POOL);
  yield* bound(c, POOL + 3);
  yield* bToC(c, PAD);
  yield* until(c, () => frozen(c), 0, 60, 'the pool to freeze');
  yield* cToB(c, X.water);
  c.flag('w-home');
}
function* fireGoesLast(c) {
  yield* until(c, () => c.has('e-on-f'), 0, 600, 'Earth to climb on');
  yield* go(c, LAVA, { noHop: true });
  c.flag('f-at-lava');
  yield* until(c, () => c.has('e-in-a'), 0, 600, 'Earth to go up');
  yield* go(c, 6, { noHop: true });
  c.flag('f-back');
  yield* until(c, () => c.has('w-on-f'), 0, 3000, 'Water to climb on');
  yield* go(c, LAVA, { noHop: true });
  c.flag('f-at-lava2');
  yield* until(c, () => c.has('w-in-a'), 0, 600, 'Water to go up');
  yield* until(c, () => frozen(c), 0, 6000, 'the pool to freeze');
  yield* go(c, MID - 2);
  yield* until(c, () => c.has('a-ready'), 0, 3000, 'Air on the ice');
  yield* mount(c, 'air');
  yield* ride(c, 'air', () => c.has('a-at-ice'), 2000, 'Air under the shelf');
  yield* shelfJump(c);
  c.flag('f-in-b');
  yield* bound(c, POOL - 2);
  yield* go(c, AB + 1);
  yield* until(c, () => abOpen(c), 0, 1200, 'the door A-B (Air has left the turbine to be the ladder)');
  yield* hopTo(c, AB - 1);
  yield* go(c, X.fire);
}

// 2. Fire is lifted into his own home by Water standing on the bank beside the lava instead of in it.
function* waterOnTheBank(c) {
  yield* go(c, 8, { noHop: true });
  c.flag('w-still');
  yield* until(c, () => onHeadOf(c, 'fire'), 0, 600, 'Fire to climb on');
  yield* go(c, LAVA + 1, { noHop: true });
  c.flag('w-on-bank');
}
function* fireJumpsFromTheBank(c) {
  yield* until(c, () => c.has('w-still'), 0, 600, 'Water to stand still');
  yield* mount(c, 'water');
  yield* until(c, () => c.has('w-on-bank'), 0, 900, 'Water on the bank');
  for (let i = 0; i < 10 && c.bottom > SHELF * TILE; i++) {
    for (let t = 0; t < 20; t++) yield 0;
    for (let t = 0; t < 60; t++) yield (t < 30 ? IN_JUMP : 0) | (t < 40 ? IN_LEFT : 0);
    if (c.me.dead) break;
  }
  if (c.bottom > SHELF * TILE) throw new Error('fire could not get up onto the lava shelf from Water on the bank');
  yield* bound(c, 4);
  yield* go(c, X.fire);
}

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        {
          name: 'Fire goes up last, on Air on the ice, and Earth never comes back down',
          scripts: { fire: fireGoesLast, water: waterRidesFire, earth: earthStaysHome, air: airTurnsThenLadders },
        },
        {
          name: 'Water lifts Fire into his own home from the bank beside the lava',
          scripts: { fire: fireJumpsFromTheBank, water: waterOnTheBank, air: function* (c) { yield* go(c, POOL - 2); } },
          maxTicks: 1500,
        },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'The only one who can stand in the lava: lifts Air into his own home, where the turbine is.',
      water: 'Lifts Earth and Fire into her home; the last one down, she freezes her pool.',
      earth: 'Walks from Water\'s home to his own and holds the heavy plate that lets Fire home.',
      air: 'Turns the turbine in Fire\'s home, then comes back down onto the ice to lift Water, and jumps out alone.',
    },
  },
};
