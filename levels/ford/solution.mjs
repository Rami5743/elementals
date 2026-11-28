// Ford: Water + Earth. Whoever stands in their own liquid is always the one underneath: over the
// pool Water carries Earth, over the mud Earth carries Water. So the pool lifts only Earth onto
// its shelf. The door home wants a light plate on that shelf held together with a heavy plate on
// the bank, and only Earth is heavy: Water has to be the one on the shelf, and the only way to be
// lifted out of your own pool is to freeze it, so that Earth can stand in it.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait } from '../../kit.mjs';

const HALF = { fire: 11, water: 11, earth: 13, air: 10 };
const pcx = (p) => p.x + HALF[p.element];
const toward = (from, to, dead = 2) => (to > from + dead ? IN_RIGHT : to < from - dead ? IN_LEFT : 0);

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
function* ride(c, el, pred, max = 3000, what = 'the ride') {
  for (let t = 0; t < max; t++) {
    if (pred()) return;
    yield toward(c.cx, pcx(c.player(el)), 4);
  }
  throw new Error(`${c.me.element} waited too long for ${what}`);
}

/** Step off the carrier's head to tile x and land. */
function* dismount(c, x) {
  yield* go(c, x, { noHop: true });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
}

/** From the carrier's head, jump up and then across onto a shelf, steering to tile x. */
function* shelfJump(c, x, shelfRow) {
  const goal = x * TILE + TILE / 2;
  for (let t = 0; t < 200; t++) {
    const up = t < 18;
    const above = c.bottom < shelfRow * TILE - 2;
    yield (up ? IN_JUMP : 0) | (above || c.me.vy >= 0 ? toward(c.cx, goal, 4) : 0);
    if (t > 5 && c.me.grounded === 1) break;
  }
  if (Math.abs(c.bottom - shelfRow * TILE) > 2) throw new Error(`${c.me.element} missed the shelf (bottom ${c.bottom}, tx ${c.tx.toFixed(2)})`);
}

/** Walk off a shelf edge and steer onto the partner waiting below. */
function* dropOnto(c, el, dir) {
  for (let t = 0; t < 200; t++) {
    if (t > 4 && onHead(c, el)) return;
    if (c.me.grounded === 1 && !onHead(c, el)) { yield dir; continue; }
    yield toward(c.cx, pcx(c.player(el)), 2);
  }
  throw new Error(`${c.me.element} did not land on ${el}`);
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // 1. Earth climbs on; Water wades into the pool just right of the shelf
  yield* until(c, () => c.has('e-up'), 0, 600, 'Earth to climb on');
  yield* go(c, 26);
  c.flag('w-at-shelf');
  // 2. Earth goes up to the heavy plate (the pad's gate) and comes back down onto Water's head
  yield* until(c, () => c.has('e-back'), 0, 3000, 'Earth to come down');
  // 3. under the shelf to the island; swap so that Earth is underneath
  yield* go(c, 17);
  c.flag('w-at-b');
  yield* until(c, () => c.has('e-down-b'), 0, 600, 'Earth to step off');
  yield* mount(c, 'earth');
  c.flag('w-up');
  // 4. Earth wades under the mud shelf's lip; up to the plate that opens the second gate
  yield* ride(c, 'earth', () => c.has('e-at-lm'), 3000, 'Earth to wade under the mud shelf');
  yield* shelfJump(c, 12, 14);
  yield* go(c, 13); // gem
  yield* go(c, 12);
  yield* dropOnto(c, 'earth', IN_LEFT);
  c.flag('w-back');
  // 5. on to the west bank; through both gates to the freeze pad
  yield* ride(c, 'earth', () => c.has('e-at-a'), 3000, 'Earth to reach the west bank');
  yield* dismount(c, 6);
  yield* go(c, 2); // gem
  yield* go(c, 1);
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 120, 'the pool to freeze');
  yield* go(c, 6);
  yield* mount(c, 'earth');
  c.flag('w-up2');
  // 6. Earth carries Water over the mud and on over the ice, still underneath, to the shelf
  yield* ride(c, 'earth', () => c.has('e-at-ice'), 3000, 'Earth to stand on the ice by the shelf');
  yield* shelfJump(c, 22, 14);
  c.flag('w-on-plate');
  // 7. hold the light plate until the door home has latched, then down onto the ice and home
  yield* until(c, () => c.ent('gate_home').s.open >= 60, 0, 1200, 'the door home');
  yield* until(c, () => c.has('e-home'), 0, 1200, 'Earth to go in first');
  yield* go(c, 21);
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 120, 'landing on the ice');
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* mount(c, 'water');
  c.flag('e-up');
  yield* ride(c, 'water', () => c.has('w-at-shelf'), 3000, 'Water to wade under the shelf');
  yield* shelfJump(c, 25, 14);
  yield* go(c, 24); // gem
  yield* go(c, 25);
  yield* dropOnto(c, 'water', IN_RIGHT);
  c.flag('e-back');
  yield* ride(c, 'water', () => c.has('w-at-b'), 3000, 'Water to reach the island');
  yield* dismount(c, 16);
  c.flag('e-down-b');
  yield* until(c, () => c.has('w-up'), 0, 600, 'Water to climb on');
  yield* go(c, 11, { noHop: true });
  c.flag('e-at-lm');
  yield* until(c, () => c.has('w-back'), 0, 3000, 'Water to come back down');
  yield* go(c, 7, { noHop: true });
  c.flag('e-at-a');
  yield* until(c, () => c.has('w-up2'), 0, 3000, 'Water to freeze the pool and climb on');
  yield* go(c, 21, { noHop: true });
  c.flag('e-at-ice');
  yield* until(c, () => c.has('w-on-plate'), 0, 600, 'Water to get onto the shelf');
  // over the ice to the heavy plate on the bank
  yield* go(c, 30, { noHop: true });
  yield* until(c, () => c.ent('gate_home').s.open >= 60, 0, 600, 'the door home');
  yield* go(c, 38, { noHop: true });
  c.flag('e-home');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['water', 'earth'],
      scripts: { water, earth },
      shortcuts: [],
    },
  ],
  roles: {
    'water,earth': {
      water: 'Carries Earth up to the heavy plate over the pool, rides Earth up to the plate over the mud, freezes the pool and holds the light plate on the pool shelf.',
      earth: 'Holds the heavy plate on the pool shelf, carries Water over the mud and, on the ice, lifts Water to the pool shelf before holding the heavy plate on the bank.',
    },
  },
};
