// Ford: Water + Earth. Whoever stands in their own liquid is always the one underneath: over the
// pool Water carries Earth, over the mud Earth carries Water. So the pool lifts only Earth onto
// its shelf. The door home wants a light plate on that shelf held together with a heavy plate on
// the bank, and only Earth is heavy: Water has to be the one on the shelf, and the only way to be
// lifted out of your own pool is to freeze it, so that Earth can stand in it.
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, until, wait } from '../../kit.mjs';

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

/** From the carrier's head, jump straight up through the one-way shelf overhead and land on it. */
function* shelfJump(c, shelfRow) {
  for (let t = 0; t < 200; t++) {
    yield t < 30 ? IN_JUMP : 0;
    if (t > 5 && c.me.grounded === 1) break;
  }
  if (Math.abs(c.bottom - shelfRow * TILE) > 2) throw new Error(`${c.me.element} missed the shelf (bottom ${c.bottom}, tx ${c.tx.toFixed(2)})`);
}

/** Drop down through the one-way shelf onto the partner waiting directly below. */
function* dropOnto(c, el) {
  for (let t = 0; t < 200; t++) {
    if (t > 4 && onHead(c, el)) return;
    yield (t < 6 ? IN_DOWN : 0) | toward(c.cx, pcx(c.player(el)), 2);
  }
  throw new Error(`${c.me.element} did not land on ${el}`);
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // 1. Earth climbs on; Water wades in under the pool shelf; Earth goes up to the heavy plate
  yield* until(c, () => c.has('e-up'), 0, 600, 'Earth to climb on');
  yield* go(c, 24);
  c.flag('w-at-shelf');
  yield* until(c, () => c.has('e-back'), 0, 3000, 'Earth to come down');
  // 2. under the shelf to the island; swap so that Earth is underneath for the mud
  yield* go(c, 16);
  c.flag('w-at-b');
  yield* until(c, () => c.has('e-off-b'), 0, 600, 'Earth to step off');
  yield* mount(c, 'earth');
  c.flag('w-up');
  // 3. Earth wades in under the mud shelf; Water goes up to the plate for the other gate
  yield* ride(c, 'earth', () => c.has('e-at-lm'), 3000, 'Earth to wade under the mud shelf');
  yield* shelfJump(c, 14);
  yield* go(c, 13); // gem
  yield* go(c, 12);
  yield* dropOnto(c, 'earth');
  c.flag('w-back');
  // 4. back to the island; Water swims east alone, through both gates, onto the freeze pad
  yield* ride(c, 'earth', () => c.has('e-at-b2'), 3000, 'Earth to wade back to the island');
  yield* dismount(c, 17);
  yield* go(c, 38); // past the gem, onto the pad
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 120, 'the pool to freeze');
  // 5. back over the ice to the island and onto Earth, who walks out onto the ice
  yield* go(c, 17);
  yield* mount(c, 'earth');
  c.flag('w-up2');
  yield* ride(c, 'earth', () => c.has('e-at-ice'), 3000, 'Earth to stand on the ice under the shelf');
  yield* shelfJump(c, 14); // the light plate
  c.flag('w-on-shelf');
  // 6. once the door home has latched, down through the shelf and back to the island
  yield* until(c, () => c.ent('gate_home').s.open >= 60, 0, 1800, 'the door home');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 17 * TILE - 1, IN_DOWN, 120, 'dropping through the shelf');
  yield* go(c, 17);
  c.flag('w-at-b2');
  // 7. over the mud on Earth's head, and home
  yield* until(c, () => c.has('e-at-b3'), 0, 1800, 'Earth to come back over the mud');
  yield* mount(c, 'earth');
  c.flag('w-up3');
  yield* ride(c, 'earth', () => c.has('e-at-a'), 3000, 'Earth to reach the west bank');
  yield* dismount(c, 5);
  yield* go(c, 1);
  c.flag('w-in');
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* mount(c, 'water');
  c.flag('e-up');
  yield* ride(c, 'water', () => c.has('w-at-shelf'), 3000, 'Water to wade under the shelf');
  yield* shelfJump(c, 14);
  yield* go(c, 22); // over the heavy plate to the gem
  yield* go(c, 24);
  yield* dropOnto(c, 'water');
  c.flag('e-back');
  yield* ride(c, 'water', () => c.has('w-at-b'), 3000, 'Water to reach the island');
  yield* dismount(c, 15);
  c.flag('e-off-b');
  yield* until(c, () => c.has('w-up'), 0, 600, 'Water to climb on');
  yield* go(c, 12, { noHop: true });
  c.flag('e-at-lm');
  yield* until(c, () => c.has('w-back'), 0, 3000, 'Water to come back down');
  yield* go(c, 16, { noHop: true });
  c.flag('e-at-b2');
  yield* until(c, () => c.has('w-up2'), 0, 3000, 'Water to freeze the pool and climb on');
  yield* go(c, 25, { noHop: true });
  c.flag('e-at-ice');
  yield* until(c, () => c.has('w-on-shelf'), 0, 600, 'Water to get onto the shelf');
  // off the ice, over the mud, to the heavy plate on the west bank
  yield* go(c, 8, { noHop: true });
  yield* until(c, () => c.ent('gate_home').s.open >= 60, 0, 600, 'the door home');
  // and back over the mud for Water, who cannot cross it alone
  yield* until(c, () => c.has('w-at-b2'), 0, 1800, 'Water to come back to the island');
  yield* go(c, 16, { noHop: true });
  c.flag('e-at-b3');
  yield* until(c, () => c.has('w-up3'), 0, 600, 'Water to climb on');
  yield* go(c, 6, { noHop: true });
  c.flag('e-at-a');
  yield* until(c, () => c.has('w-in'), 0, 600, 'Water to go in');
  yield* go(c, 2, { noHop: true });
};

// ---------------------------------------------------------------------------------------------
// Shortcuts that must fail
// ---------------------------------------------------------------------------------------------

/** Earth: carried over the pool to the island, then straight to the bank plate; later fetches Water home. */
function* earthWaitsOnBankPlate(c) {
  yield* mount(c, 'water');
  c.flag('e-up');
  yield* ride(c, 'water', () => c.has('w-at-b'), 3000, 'Water to reach the island');
  yield* dismount(c, 15);
  c.flag('e-off-b');
  yield* go(c, 8, { noHop: true });
  yield* until(c, () => c.ent('gate_home').s.open >= 60, 0, 3000, 'the door home');
  yield* until(c, () => c.has('w-at-b2'), 0, 1800, 'Water to come back to the island');
  yield* go(c, 16, { noHop: true });
  c.flag('e-at-b3');
  yield* until(c, () => c.has('w-up3'), 0, 600, 'Water to climb on');
  yield* go(c, 6, { noHop: true });
  c.flag('e-at-a');
  yield* until(c, () => c.has('w-in'), 0, 600, 'Water to go in');
  yield* go(c, 2, { noHop: true });
}
/** Water, the shelf plate held, comes back to the island, rides Earth over the mud and goes home. */
function* waterGoesHome(c) {
  yield* until(c, () => c.ent('gate_home').s.open >= 60, 0, 1800, 'the door home');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 17 * TILE - 1, IN_DOWN, 120, 'dropping off the shelf');
  yield* go(c, 17);
  c.flag('w-at-b2');
  yield* until(c, () => c.has('e-at-b3'), 0, 1800, 'Earth to come back over the mud');
  yield* mount(c, 'earth');
  c.flag('w-up3');
  yield* ride(c, 'earth', () => c.has('e-at-a'), 3000, 'Earth to reach the west bank');
  yield* dismount(c, 5);
  yield* go(c, 1);
  c.flag('w-in');
}
/** Water jumps for the pool shelf from the water itself, as high as it can, again and again. */
function* waterJumpsFromThePool(c) {
  yield* until(c, () => c.has('e-up'), 0, 600, 'Earth to climb on');
  yield* go(c, 16);
  c.flag('w-at-b');
  yield* until(c, () => c.has('e-off-b'), 0, 600, 'Earth to step off');
  yield* go(c, 25);
  for (let i = 0; i < 8 && c.ent('plate_shelf').s.on !== 1; i++) {
    for (let t = 0; t < 70; t++) yield t < 30 ? IN_JUMP : 0;
  }
  if (c.ent('plate_shelf').s.on !== 1) throw new Error('water could not jump onto the pool shelf from the water');
  yield* waterGoesHome(c);
}

/** On Earth's head at the very edge of the island, Water leaps for the pool shelf. */
function* waterLeapsFromIsland(c) {
  yield* until(c, () => c.has('e-up'), 0, 600, 'Earth to climb on');
  yield* go(c, 16);
  c.flag('w-at-b');
  yield* until(c, () => c.has('e-off-b'), 0, 600, 'Earth to step off');
  yield* go(c, 14);
  c.flag('w-ready');
  yield* until(c, () => c.has('e-at-edge'), 0, 600, 'Earth to stand at the edge');
  yield* mount(c, 'earth');
  for (let t = 0; t < 120; t++) yield IN_RIGHT | (t < 30 ? IN_JUMP : 0);
  if (c.ent('plate_shelf').s.on !== 1) throw new Error('water could not leap onto the pool shelf from the island');
  yield* waterGoesHome(c);
}
function* earthStandsAtIslandEdge(c) {
  yield* mount(c, 'water');
  c.flag('e-up');
  yield* ride(c, 'water', () => c.has('w-at-b'), 3000, 'Water to reach the island');
  yield* dismount(c, 15);
  c.flag('e-off-b');
  yield* until(c, () => c.has('w-ready'), 0, 600, 'Water to stand aside');
  yield* go(c, 17, { noHop: true });
  yield* until(c, () => c.cx >= 17.55 * TILE, IN_RIGHT, 120, 'the edge');
  c.flag('e-at-edge');
  yield* until(c, () => c.ent('plate_shelf').s.on === 1, 0, 400, 'Water on the shelf');
  yield* go(c, 8, { noHop: true });
  yield* until(c, () => c.ent('gate_home').s.open >= 60, 0, 3000, 'the door home');
  yield* until(c, () => c.has('w-at-b2'), 0, 1800, 'Water to come back to the island');
  yield* go(c, 16, { noHop: true });
  c.flag('e-at-b3');
  yield* until(c, () => c.has('w-up3'), 0, 600, 'Water to climb on');
  yield* go(c, 6, { noHop: true });
  c.flag('e-at-a');
  yield* until(c, () => c.has('w-in'), 0, 600, 'Water to go in');
  yield* go(c, 2, { noHop: true });
}

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['water', 'earth'],
      scripts: { water, earth },
      shortcuts: [
        {
          name: 'Water jumps from the pool onto the shelf (no ice)',
          scripts: { water: waterJumpsFromThePool, earth: earthWaitsOnBankPlate },
          maxTicks: 6000,
        },
        {
          name: 'Water leaps for the pool shelf from Earth\'s head at the island edge (no ice)',
          scripts: { water: waterLeapsFromIsland, earth: earthStandsAtIslandEdge },
          maxTicks: 6000,
        },
      ],
    },
  ],
  roles: {
    'water,earth': {
      water: 'Carries Earth up to the heavy plate over the pool, rides Earth up to the plate over the mud, freezes the pool and holds the light plate on the pool shelf.',
      earth: 'Holds the heavy plate on the pool shelf, carries Water over the mud and, on the ice, lifts Water to the pool shelf before holding the heavy plate on the bank.',
    },
  },
};
