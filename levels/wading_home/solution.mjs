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
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, until } from '../../kit.mjs';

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
function* bound(c, x, hold = 14, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 6 && c.me.grounded === 1) return;
    if (c.me.grounded === 1 && Math.abs(d) > 6) h = h > 0 ? h : hold;
    yield (d > 3 ? IN_RIGHT : d < -3 ? IN_LEFT : 0) | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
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

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // 1. onto Fire's head; Fire wades into the lava under his own home; up into it
  yield* mount(c, 'fire');
  c.flag('a-up');
  yield* ride(c, 'fire', () => c.has('f-at-lava'), 4000, 'Fire to wade into the lava');
  yield* shelfJump(c);
  c.flag('a-in-a');
  // 2. out of the dip to the turbine, and keep it spinning: it holds the way B -> C open
  yield* bound(c, 4);
  yield* until(c, () => c.has('f-home') && frozen(c), 0, 6000, 'Fire home and the pool frozen');
  // 3. out of Fire's home into Water's (Earth holds that door), down through the pool shelf onto the ice
  yield* until(c, () => abOpen(c), 0, 600, 'the door A-B');
  yield* go(c, 12, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom === SHELF * TILE, 0, 120, 'landing on the pool shelf');
  c.flag('a-past-ab');
  yield* dropThrough(c);
  // 4. out to the middle hall so Water can climb on; back onto the ice under the shelf
  yield* go(c, 16);
  c.flag('a-ready');
  yield* until(c, () => onHeadOf(c, 'water'), 0, 900, 'Water to climb on');
  yield* go(c, 12, { noHop: true });
  c.flag('a-at-ice');
  yield* until(c, () => c.has('w-in-b'), 0, 900, 'Water to go up');
  // 5. and up out of the ice alone: nobody else jumps that high
  yield* shelfJump(c);
  yield* bound(c, 18);
};
const onHeadOf = (c, el) => {
  const p = c.player(el);
  return p.grounded === 1 && Math.abs(p.y + 30 - c.me.y) < 3 && Math.abs(pcx(p) - c.cx) < 20;
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* until(c, () => c.has('a-up'), 0, 600, 'Air to climb on');
  yield* go(c, 2, { noHop: true });
  c.flag('f-at-lava');
  yield* until(c, () => c.has('a-in-a'), 0, 600, 'Air to go up');
  // back to the start; climb onto Water once she has lifted Earth
  yield* go(c, 6, { noHop: true });
  yield* until(c, () => c.has('w-ready-f'), 0, 3000, 'Water to come back');
  yield* mount(c, 'water');
  c.flag('f-up');
  yield* ride(c, 'water', () => c.has('w-at-pool2'), 4000, 'Water to wade in');
  yield* shelfJump(c);
  c.flag('f-in-b');
  // through the door Earth holds, into his own home
  yield* until(c, () => abOpen(c), 0, 3000, 'the door A-B');
  yield* bound(c, 10);
  yield* go(c, 6);
  c.flag('f-home');
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* until(c, () => c.has('e-up'), 0, 600, 'Earth to climb on');
  yield* go(c, 12, { noHop: true });
  c.flag('w-at-pool');
  yield* until(c, () => c.has('e-in-b'), 0, 600, 'Earth to go up');
  yield* go(c, 8, { noHop: true });
  c.flag('w-ready-f');
  yield* until(c, () => c.has('f-up'), 0, 3000, 'Fire to climb on');
  yield* go(c, 12, { noHop: true });
  c.flag('w-at-pool2');
  yield* until(c, () => c.has('f-in-b'), 0, 600, 'Fire to go up');
  // the last one down: freeze the pool and climb onto Air
  yield* go(c, 18);
  yield* until(c, () => frozen(c), 0, 60, 'the pool to freeze');
  yield* until(c, () => c.has('a-ready'), 0, 3000, 'Air to come down');
  yield* mount(c, 'air');
  yield* ride(c, 'air', () => c.has('a-at-ice'), 2000, 'Air to stand under the shelf');
  yield* shelfJump(c);
  c.flag('w-in-b');
  yield* bound(c, 15);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* mount(c, 'water');
  c.flag('e-up');
  yield* ride(c, 'water', () => c.has('w-at-pool'), 4000, 'Water to wade in');
  yield* shelfJump(c);
  c.flag('e-in-b');
  yield* until(c, () => bcOpen(c), 0, 3000, 'the door B-C');
  yield* bound(c, 15);
  yield* go(c, 20);
  yield* bound(c, 24);
  yield* go(c, 26);
  yield* until(c, () => c.has('a-past-ab') && c.has('f-home'), 0, 6000, 'Fire and Air through the door A-B');
  yield* go(c, 29);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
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
