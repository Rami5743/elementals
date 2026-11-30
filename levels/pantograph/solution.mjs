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

const GALLERY_FLOOR = 14 * TILE; // feet of anyone standing in the gallery
const wearing = (c, who) => {
  const p = c.player(who);
  const h = c.ent('hat').s;
  return Math.abs(h.x + 14 - (p.x + 11)) < 12 && h.y < p.y && p.y - h.y < 34;
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // 1. Up the steps onto the plinth under the grating, and jump: the crate lands on Water's head.
  yield* bound(c, 9);
  yield* jump(c, 0);
  yield* until(c, () => c.bottom === GALLERY_FLOOR && c.me.grounded === 1, 0, 120, 'Water to land in the gallery');
  // 2. Hold the west contact: the hall door opens for Fire.
  yield* go(c, 3);
  yield* until(c, () => c.has('fire-through'), 0, 1500, 'Fire to get through the hall door');
  // 3. Fire stands on the tunnel plate: the gallery door opens; carry the crate across.
  yield* until(c, () => c.ent('g1').s.open >= 64, 0, 1500, 'the gallery door');
  yield* go(c, 23);
  c.flag('water-at-grating');
  // 4. Drop through the grating: the crate stays lying on it. Step off the plinth for Fire.
  yield* until(c, () => c.has('fire-waiting'), 0, 1500, 'Fire to wait by the plinth');
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Water to land on the plinth');
  yield* go(c, 26);
  c.flag('water-off-plinth');
  // 5. Fire holds the east contact: through the hall door to the exits.
  yield* until(c, () => c.ent('d2').s.open >= 96, 0, 2000, 'the east hall door');
  yield* go(c, 31);
  c.flag('water-home');
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // 1. Through the west hall door while Water holds it, and down into the lava tunnel.
  yield* until(c, () => c.ent('d1').s.open >= 96, 0, 1500, 'the west hall door');
  yield* bound(c, 11);
  yield* go(c, 15);
  c.flag('fire-through');
  yield* go(c, 16);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * TILE, IN_RIGHT, 120, 'Fire to land in the tunnel');
  // 2. Stand on the tunnel plate until the crate is through the gallery door.
  yield* go(c, 21);
  yield* until(c, () => c.has('water-at-grating'), 0, 1500, 'Water to carry the crate across');
  // 3. Out of the tunnel, and wait beside the plinth.
  yield* go(c, 16);
  yield* jump(c, 1, { steerUntil: 17.4 });
  yield* go(c, 20);
  c.flag('fire-waiting');
  yield* until(c, () => c.has('water-off-plinth'), 0, 1500, 'Water to step off the plinth');
  // 4. Onto the plinth and up under the crate: now Fire wears it.
  yield* bound(c, 23);
  yield* jump(c, 0);
  yield* until(c, () => c.bottom === GALLERY_FLOOR && c.me.grounded === 1, 0, 120, 'Fire to land in the gallery');
  // 5. Hold the east contact while Water walks through.
  yield* go(c, 16);
  yield* until(c, () => c.player('water').x > 29.6 * TILE, 0, 2000, 'Water to get through');
  // 6. Drop through the grating (the crate stays there), and home through the lava tunnel.
  yield* go(c, 23);
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Fire to land on the plinth');
  yield* go(c, 16);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * TILE, IN_LEFT, 120, 'Fire to land in the tunnel');
  yield* go(c, 36);
  yield* jump(c, 1, { steerUntil: 37.4 });
  yield* go(c, 38);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water': {
      water: 'Wears the crate first: holds the west door for Fire, carries the crate through the gallery door, and leaves it on the grating for Fire.',
      fire: 'Holds the gallery door from the lava tunnel, puts the crate on from underneath, holds the east door for Water, and comes home through the lava.',
    },
  },
};
