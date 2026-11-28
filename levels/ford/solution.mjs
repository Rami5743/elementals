// Ford: Water + Earth. Over mud Earth carries Water, over water Water carries Earth, and under the
// low roof nobody can climb onto anybody, so the order the stack enters it in is the order it
// leaves in. The way home is mud on the far side of the low roof, so Earth has to be underneath
// all the way from the start bank, and only ice on the pool lets Earth stay underneath over it.
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, until, wait, waitFlag } from '../../kit.mjs';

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
      // settle centred
      for (let k = 0; k < 20; k++) yield toward(c.cx, pcx(c.player(el)));
      return;
    }
    const p = c.player(el);
    let bits = toward(c.cx, pcx(p), 3);
    if (c.me.grounded === 1 && released && held === 0) { held = 16; released = false; }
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

/** Step off the carrier's head to tile x (a little to one side) and land. */
function* dismount(c, x) {
  yield* go(c, x, { noHop: true });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
}

/** From the carrier's head, jump up and across onto a shelf, steering to tile x. */
function* shelfJump(c, x, shelfRow) {
  const goal = x * TILE + TILE / 2;
  let t = 0;
  for (; t < 200; t++) {
    const up = t < 18;
    const rising = c.me.vy < 0 || up;
    // go straight up first, then steer across once above the shelf
    const above = c.bottom < shelfRow * TILE - 2;
    const bits = (up ? IN_JUMP : 0) | (above || !rising ? toward(c.cx, goal, 4) : 0);
    yield bits;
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
  // 1. onto Earth at the start bank
  yield* mount(c, 'earth');
  c.flag('w-up');
  // 2. Earth wades into the mud under the left lip of the mud shelf; jump up onto it
  yield* ride(c, 'earth', () => c.has('e-at-lm'), 3000, 'Earth to wade under the shelf');
  yield* shelfJump(c, 14, 14);
  yield* go(c, 15); // gem
  yield* go(c, 13);
  // 3. walk off the lip back onto Earth's head
  yield* dropOnto(c, 'earth', IN_LEFT);
  c.flag('w-back');
  // 4. Earth carries Water over the mud to the island; step off, and let Earth climb on
  yield* ride(c, 'earth', () => c.has('e-at-b'), 3000, 'Earth to reach the island');
  yield* dismount(c, 17);
  c.flag('w-down-b');
  yield* until(c, () => c.has('e-up'), 0, 600, 'Earth to climb on');
  // 5. wade into the pool under the water shelf's lip
  yield* go(c, 23);
  c.flag('w-at-lw');
  // 6. wait for Earth to come back down onto my head
  yield* until(c, () => c.has('e-back'), 0, 3000, 'Earth to come down');
  yield* go(c, 18);
  c.flag('w-at-b');
  yield* until(c, () => c.has('e-down-b'), 0, 600, 'Earth to step off');
  yield* mount(c, 'earth');
  c.flag('w-up2');
  // 7. Earth carries Water back over the mud to the start bank
  yield* ride(c, 'earth', () => c.has('e-at-a'), 3000, 'Earth to reach the start bank');
  yield* dismount(c, 6);
  // 8. through both open gates to the freeze pad
  yield* go(c, 2); // gem
  yield* go(c, 1);
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 120, 'the pool to freeze');
  yield* go(c, 6);
  yield* mount(c, 'earth');
  c.flag('w-up3');
  // 9. Earth carries Water all the way home, over the ice and under the low roof
  yield* ride(c, 'earth', () => c.has('e-home'), 3000, 'Earth to reach the far bank');
  yield* dismount(c, 35);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* until(c, () => c.has('w-up'), 0, 600, 'Water to climb on');
  yield* go(c, 12, { noHop: true });
  c.flag('e-at-lm');
  yield* until(c, () => c.has('w-back'), 0, 3000, 'Water to come back down');
  yield* go(c, 18, { noHop: true });
  c.flag('e-at-b');
  yield* until(c, () => c.has('w-down-b'), 0, 600, 'Water to step off');
  yield* mount(c, 'water');
  c.flag('e-up');
  yield* ride(c, 'water', () => c.has('w-at-lw'), 3000, 'Water to wade under the shelf');
  yield* shelfJump(c, 26, 14);
  yield* go(c, 27); // gem
  yield* go(c, 24);
  yield* dropOnto(c, 'water', IN_LEFT);
  c.flag('e-back');
  yield* ride(c, 'water', () => c.has('w-at-b'), 3000, 'Water to reach the island');
  yield* dismount(c, 17);
  c.flag('e-down-b');
  yield* until(c, () => c.has('w-up2'), 0, 600, 'Water to climb on');
  yield* go(c, 7, { noHop: true });
  c.flag('e-at-a');
  yield* until(c, () => c.has('w-up3'), 0, 3000, 'Water to freeze the pool and climb on');
  yield* go(c, 36, { noHop: true });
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
      water: 'Carries Earth over the pool up to the water shelf, rides Earth over the mud up to the mud shelf, and freezes the pool.',
      earth: 'Carries Water over the mud, holds the heavy plate on the water shelf, and carries Water home over the ice and under the low roof.',
    },
  },
};
