// Pantograph: the crate is a hat. Worn, it presses the plates hung a head too high in the gallery;
// it comes off only by dropping through a grating, and goes on only from underneath one.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, drop, wait } from '../../kit.mjs';

// A hopping walk, for the steps up to a plinth.
function* bound(c, x, hold = 14, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 6 && c.me.grounded === 1) return;
    if (c.me.grounded === 1) h = hold;
    yield (d > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
}


const landedIn = (c, row) => c.me.grounded === 1 && c.bottom === row * TILE;

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // 1. Stand on the hall plate: the gallery door ga opens for Fire and the crate.
  yield* go(c, 10);
  yield* until(c, () => c.has('fire-dropped'), 0, 2000, 'Fire to leave the crate on the middle grating');
  // 2. Up the steps onto the plinth under the middle grating, and jump: now Water wears the crate.
  yield* bound(c, 14);
  yield* jump(c, 0);
  yield* until(c, () => landedIn(c, 14), 0, 120, 'Water to land in the gallery');
  // 3. Fire is back on the hall plate: fetch the gem from the far end of the gallery.
  yield* until(c, () => c.ent('ga').s.open >= 64, 0, 1500, 'Fire to hold ga again');
  yield* go(c, 1);
  // 4. Hold the west contact: the west hall door opens for Fire.
  yield* go(c, 10);
  yield* until(c, () => c.has('fire-through'), 0, 1500, 'Fire to get through the hall door');
  // 4. Fire stands on the tunnel plate: the gallery door opens; carry the crate across.
  yield* until(c, () => c.ent('g1').s.open >= 64, 0, 1500, 'the gallery door');
  yield* go(c, 27);
  c.flag('water-at-grating');
  // 5. Drop through the grating: the crate stays lying on it. Step off the plinth for Fire.
  yield* until(c, () => c.has('fire-waiting'), 0, 1500, 'Fire to wait by the plinth');
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Water to land on the plinth');
  yield* go(c, 29);
  c.flag('water-off-plinth');
  // 6. Fire holds the east contact: through the east hall door to the exits.
  yield* until(c, () => c.ent('d2').s.open >= 96, 0, 2000, 'the east hall door');
  yield* go(c, 32);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // 1. Into the lava on the west plinth and up under the crate: Fire wears it first.
  yield* bound(c, 3);
  yield* jump(c, 0);
  yield* until(c, () => landedIn(c, 14), 0, 120, 'Fire to land in the gallery');
  // 2. Through ga (Water holds it from the hall) to the middle grating, and drop through it.
  yield* until(c, () => c.ent('ga').s.open >= 64, 0, 1500, 'the gallery door ga');
  yield* go(c, 14);
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Fire to land on the plinth');
  yield* go(c, 16);
  c.flag('fire-dropped');
  // Back onto the hall plate while Water, wearing the crate, fetches the gem behind ga.
  yield* until(c, () => c.player('water').y < 14 * TILE, 0, 600, 'Water to put the crate on');
  yield* bound(c, 10);
  yield* until(c, () => c.player('water').x < 2 * TILE, 0, 1500, 'Water to reach the gem');
  yield* until(c, () => c.player('water').x > 7.2 * TILE, 0, 1500, 'Water to come back through ga');
  yield* bound(c, 16);
  // 3. Through the west hall door while Water holds it, and down into the lava tunnel.
  yield* until(c, () => c.ent('d1').s.open >= 96, 0, 2000, 'the west hall door');
  yield* go(c, 19);
  c.flag('fire-through');
  yield* go(c, 20);
  yield* until(c, () => landedIn(c, 20), IN_RIGHT, 120, 'Fire to land in the tunnel');
  // 4. Stand on the tunnel plate until the crate is through the gallery door.
  yield* go(c, 31);
  yield* until(c, () => c.has('water-at-grating'), 0, 1500, 'Water to carry the crate across');
  // 5. Out of the tunnel, and wait beside the plinth.
  yield* go(c, 20);
  yield* jump(c, 1, { steerUntil: 21.4 });
  yield* go(c, 24);
  c.flag('fire-waiting');
  yield* until(c, () => c.has('water-off-plinth'), 0, 1500, 'Water to step off the plinth');
  // 6. Onto the plinth and up under the crate: Fire wears it again.
  yield* bound(c, 27);
  yield* jump(c, 0);
  yield* until(c, () => landedIn(c, 14), 0, 120, 'Fire to land in the gallery');
  // 7. Hold the east contact while Water walks through.
  yield* go(c, 19);
  yield* until(c, () => c.player('water').x > 31 * TILE, 0, 2000, 'Water to get through');
  // 8. Drop through the grating (the crate stays there), and home through the lava tunnel.
  yield* go(c, 27);
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Fire to land on the plinth');
  yield* go(c, 20);
  yield* until(c, () => landedIn(c, 20), IN_LEFT, 120, 'Fire to land in the tunnel');
  yield* go(c, 36);
  yield* jump(c, 1, { steerUntil: 37.4 });
  yield* go(c, 38);
};

// ---- Shortcuts that must fail -------------------------------------------------------------------

// 1. Water never hands the crate back: she holds the east door herself and Fire goes home first.
//    Then nobody is left outside to hold it for Water (the only switch is the contact, and the
//    only one who can wear the crate on that side is Water).
/** @type {import('../../kit.mjs').Script} */
const waterKeepsTheCrate = function* (c) {
  const it = water(c);
  // replay the intended script up to the drop at the east grating
  for (;;) {
    if (c.has('water-at-grating')) break;
    const r = it.next();
    if (r.done) return;
    yield r.value;
  }
  yield* go(c, 19); // hold the east contact
  yield* until(c, () => c.player('fire').x > 31 * TILE, 0, 2000, 'Fire to go through');
  yield* go(c, 27);
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Water to land on the plinth');
  yield* until(c, () => c.ent('d2').s.open >= 96, IN_RIGHT, 1500, 'the east hall door (nobody holds it)');
  yield* go(c, 32);
};
/** @type {import('../../kit.mjs').Script} */
const fireWalksInFirst = function* (c) {
  const it = fire(c);
  for (;;) {
    if (c.has('fire-waiting')) break;
    const r = it.next();
    if (r.done) return;
    yield r.value;
  }
  yield* until(c, () => c.ent('d2').s.open >= 96, 0, 2000, 'the east hall door');
  yield* bound(c, 29);
  yield* go(c, 34); // in, out of Water's way
};

// 2. Fire keeps the crate from the start and holds the west door for Water: Water gets into the
//    east hall, but the gallery door's plate is in the lava tunnel.
/** @type {import('../../kit.mjs').Script} */
const fireHoldsTheWestDoor = function* (c) {
  yield* bound(c, 3);
  yield* jump(c, 0);
  yield* until(c, () => landedIn(c, 14), 0, 120, 'Fire to land in the gallery');
  yield* until(c, () => c.ent('ga').s.open >= 64, 0, 1500, 'the gallery door ga');
  yield* go(c, 10);
  yield* until(c, () => false, 0, 3000, 'Water to finish');
};
/** @type {import('../../kit.mjs').Script} */
const waterTakesTheTunnel = function* (c) {
  yield* go(c, 10);
  yield* until(c, () => c.player('fire').x > 9.5 * TILE && c.player('fire').y < 14 * TILE, 0, 1500, 'Fire to reach the contact');
  yield* until(c, () => c.ent('d1').s.open >= 96, 0, 600, 'the west hall door');
  yield* bound(c, 16);
  yield* go(c, 20);
  yield* go(c, 31); // onto the tunnel plate, through the lava
};

// 3. Fire hands the crate over where Fire put it on: the first grating stands over lava.
/** @type {import('../../kit.mjs').Script} */
const fireDropsAtTheLavaGrating = function* (c) {
  yield* bound(c, 3);
  yield* jump(c, 0);
  yield* until(c, () => landedIn(c, 14), 0, 120, 'Fire to land in the gallery');
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Fire to land back in the lava');
  yield* go(c, 7);
  c.flag('crate-left');
};
/** @type {import('../../kit.mjs').Script} */
const waterReachesUnderTheLavaGrating = function* (c) {
  yield* until(c, () => c.has('crate-left'), 0, 1500, 'Fire to leave the crate');
  yield* bound(c, 4);
  yield* bound(c, 3); // onto the lava plinth
  yield* jump(c, 0);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [
        { name: 'Water keeps the crate and holds the east door; Fire goes in first', scripts: { water: waterKeepsTheCrate, fire: fireWalksInFirst }, maxTicks: 4000 },
        { name: 'Fire keeps the crate and holds the west door for Water', scripts: { fire: fireHoldsTheWestDoor, water: waterTakesTheTunnel }, maxTicks: 3000 },
        { name: 'Fire leaves the crate on the lava grating for Water', scripts: { fire: fireDropsAtTheLavaGrating, water: waterReachesUnderTheLavaGrating }, maxTicks: 2000 },
      ],
    },
  ],
  roles: {
    'fire,water': {
      water: 'Wears the crate first: holds the west door for Fire, carries the crate through the gallery door, and leaves it on the grating for Fire.',
      fire: 'Holds the gallery door from the lava tunnel, puts the crate on from underneath, holds the east door for Water, and comes home through the lava.',
    },
  },
};
