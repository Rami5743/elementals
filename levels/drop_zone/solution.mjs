// Drop Zone: Air is the only flier, and everybody else can only land in their own liquid.
// Plain scripts, one per player, sequenced with flags.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const HT = { fire: 30, water: 30, earth: 30, air: 28 };
const WD = { fire: 22, water: 22, earth: 26, air: 20 };
const cxOf = (p) => p.x + WD[p.element] / 2;
/** Is `rider` standing on Air's head? */
const aboard = (c, rider) => {
  const r = c.player(rider), a = c.player('air');
  return Math.abs(r.y + HT[rider] - a.y) <= 2 && Math.abs(cxOf(r) - cxOf(a)) < 18;
};
const airTx = (c) => cxOf(c.player('air')) / TILE;

/** Climb onto Air, who stands one tile to the right. */
function* mount(c) {
  for (let t = 0; t < 240; t++) {
    if (aboard(c, c.me.element) && c.me.grounded) return;
    const d = cxOf(c.player('air')) - c.cx;
    let bits = t < 16 ? IN_JUMP : 0;
    if (t > 10) bits |= d > 3 ? IN_RIGHT : d < -3 ? IN_LEFT : 0;
    yield bits;
  }
  throw new Error(`${c.me.element} could not climb onto Air`);
}

/** Hop straight off Air's head, then steer the fall onto tile x. */
function* alight(c, x) {
  for (let t = 0; t < 4; t++) yield IN_JUMP;
  for (let t = 0; t < 400; t++) {
    if (c.me.grounded && t > 6) return;
    const d = x * TILE + TILE / 2 - c.cx;
    yield d > 2 ? IN_RIGHT : d < -2 ? IN_LEFT : 0;
  }
  throw new Error(`${c.me.element} never landed`);
}

/** Ride the gale at the end of the tunnels up to the far bank, and step off onto it. */
function* galeUp(c) {
  yield* until(c, () => c.ent('gale').s.on === 1, 0, 3000, 'the gale');
  yield* until(c, () => c.bottom < 13 * TILE - 20, IN_RIGHT, 600, 'rise in the gale');
  yield* until(c, () => c.me.grounded && c.tx < 37.8, IN_LEFT, 300, 'step onto the bank');
}

/** Air: the flight. Launch from the edge with `rider` aboard; back to the start bank if `back`. */
function* flight(c, rider, back) {
  yield* go(c, 4);
  c.flag(`ready-${rider}`);
  yield* until(c, () => aboard(c, rider), 0, 4000, `${rider} aboard`);
  yield* wait(c, 8);
  // run, jump at once, glide (Jump held) to the right until the rider has gone
  yield* until(c, () => !aboard(c, rider), IN_RIGHT | IN_JUMP, 400, `${rider} to get off`);
  if (!back) {
    yield* until(c, () => c.me.grounded, IN_RIGHT | IN_JUMP, 400, 'the landing');
    yield* go(c, 22, { noHop: true });
    yield* jump(c, 0, { hold: 30 }); // its gem over the mist
    return;
  }
  // turn back and glide over the pit, then drop into it
  yield* until(c, () => c.tx < 9, IN_LEFT | IN_JUMP, 300, 'back over the pit');
  yield* until(c, () => c.me.grounded, IN_LEFT, 300, 'down into the pit');
  // walk to the well under the start bank and climb the ledges
  yield* go(c, 3.5, { noHop: true });
  for (let t = 0; t < 120 && c.tx > 2.6; t++) yield IN_LEFT | (t < 10 ? IN_JUMP : 0);
  for (let k = 0; k < 8 && c.bottom > 7 * TILE; k++) {
    yield 0; yield 0;
    for (let t = 0; t < 14; t++) yield IN_JUMP | (c.tx > 2.6 ? IN_LEFT : c.tx < 2.3 ? IN_RIGHT : 0);
    yield* until(c, () => c.me.grounded, c.tx > 2.6 ? IN_LEFT : c.tx < 2.3 ? IN_RIGHT : 0, 120, 'a ledge');
  }
  if (c.bottom > 7 * TILE) throw new Error('air could not climb the well');
}

const air = function* (c) {
  yield* flight(c, 'fire', true);
  yield* flight(c, 'water', true);
  yield* waitFlag(c, 'frozen');
  yield* flight(c, 'earth', false);
  yield* go(c, 32);
};

const fire = function* (c) {
  yield* waitFlag(c, 'ready-fire');
  yield* mount(c);
  yield* until(c, () => airTx(c) >= 11.6, 0, 600, 'Air over the lava');
  yield* alight(c, 11); // onto the lava itself, under his gem
  yield* jump(c, 0, { hold: 12 });
  yield* until(c, () => c.bottom > 12 * TILE, IN_RIGHT, 120, 'into the shaft');
  yield* go(c, 37, { noHop: true }); // the tunnel; the torch at 26 lights the gale
  yield* galeUp(c);
  yield* go(c, 30.6);
  yield* until(c, () => c.ent('ice').s.gone === 1, IN_LEFT, 300, 'the ice in the slot to melt');
  c.flag('melted');
  yield* go(c, 35);
};

const water = function* (c) {
  yield* waitFlag(c, 'ready-fire');
  yield* wait(c, 30);
  yield* go(c, 3);
  yield* waitFlag(c, 'ready-water');
  yield* mount(c);
  yield* until(c, () => airTx(c) >= 14.6, 0, 600, 'Air over the water');
  yield* alight(c, 14); // onto the water itself, under her gem
  yield* jump(c, 0, { hold: 12 });
  yield* until(c, () => c.bottom > 12 * TILE, IN_RIGHT, 120, 'into the shaft');
  yield* go(c, 29, { noHop: true }); // her freeze pad, right under Earth's slot
  c.flag('frozen');
  yield* until(c, () => c.player('earth').x > 30 * TILE, 0, 3000, 'Earth across');
  yield* go(c, 34.5, { noHop: true }); // on along her tunnel, down the hole into Fire's
  yield* until(c, () => c.bottom >= 20 * TILE - 1 && c.me.grounded, IN_RIGHT, 200, 'drop into the lower tunnel');
  yield* go(c, 37, { noHop: true });
  yield* galeUp(c);
  yield* go(c, 36);
};

const earth = function* (c) {
  yield* go(c, 1.3, { tol: 4 });
  yield* waitFlag(c, 'ready-water');
  yield* wait(c, 60);
  yield* go(c, 3);
  yield* waitFlag(c, 'ready-earth');
  yield* mount(c);
  yield* until(c, () => airTx(c) >= 17.7, 0, 600, 'Air over the mud');
  yield* alight(c, 18); // into the mud pocket
  yield* go(c, 17.4, { noHop: true });
  yield* jump(c, 0, { hold: 12 }); // his gem over the mud
  yield* until(c, () => c.ent('landing').s.on === 1 && c.has('melted'), 0, 600, 'the ice');
  yield* go(c, 31, { noHop: true }); // along the slot over the frozen pool
};

// --- shortcuts that must fail ---------------------------------------------------------------
/** Earth never gets off: he rides Air all the way to the mist strip and on into its tunnel. */
const earthStaysAboard = function* (c) {
  yield* go(c, 1.3, { tol: 4 });
  yield* waitFlag(c, 'ready-water');
  yield* wait(c, 60);
  yield* go(c, 3);
  yield* waitFlag(c, 'ready-earth');
  yield* mount(c);
  yield* wait(c, 900);
  yield* go(c, 31);
};
/** Fire does without Air: a running jump off the start bank at his pocket, then jumps at the pillar. */
const fireJumpsAlone = function* (c) {
  yield* go(c, 1.5);
  for (let t = 0; t < 400; t++) {
    if (c.bottom <= 11 * TILE && c.tx > 10.5 && c.me.grounded) break;
    yield IN_RIGHT | (c.me.grounded && t % 30 < 15 ? IN_JUMP : 0);
  }
  if (!(c.bottom <= 11 * TILE && c.tx > 10.5)) throw new Error('fire could not get onto his pocket from the bank or the pit');
  yield* until(c, () => c.bottom > 12 * TILE, IN_RIGHT, 120, 'into the shaft');
  yield* go(c, 37, { noHop: true });
  yield* galeUp(c);
  yield* go(c, 35);
};
const idle = function* (c) { yield* wait(c, 10); };

export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Earth stays on Air to the mist and walks on from there', scripts: { fire, water, earth: earthStaysAboard, air } },
        { name: 'Fire jumps for his pocket from the bank, without Air', scripts: { fire: fireJumpsAlone, water: idle, earth: idle, air: idle } },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Steps off over the lava, goes down his shaft, and lights the gale in his tunnel.',
      water: 'Steps off over the water, rides the gale to the far bank and freezes the landing from her doorway.',
      earth: 'Rides last; the low roof wipes him off into the mud, and he walks out over the ice.',
      air: 'The only flier: carries each of them, comes back by the pit twice, and lands on the ice last.',
    },
  },
};
