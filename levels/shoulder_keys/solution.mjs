// Shoulder Keys: each switch hangs a body high over the other player's liquid, under a two-tile
// roof, so it is worked only from the shoulders of that liquid's owner as they wade in.
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, leap, until, wait, waitFlag } from '../../kit.mjs';

const onHeadOf = (c, who) => {
  const o = c.player(who);
  return c.me.grounded === 1 && Math.abs(c.bottom - o.y) < 4 && Math.abs(c.me.x - o.x) < 24;
};
const carrying = (c, who) => {
  const o = c.player(who);
  return o.grounded === 1 && Math.abs(o.y + 30 - c.me.y) < 3 && Math.abs(c.me.x - o.x) < 20;
};

// Jump up onto a partner's head, steering for their centre the whole way.
function* mount(c, who) {
  const o = () => c.player(who);
  for (let t = 0; t < 120; t++) {
    const d = (o().x + 11) - c.cx;
    const high = c.bottom <= o().y + 4 || c.bottom >= o().y + 28; // clear of their head, or level with them
    const steer = Math.abs(d) < 2 || !high ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
    if (t > 4 && c.me.grounded === 1) break;
    yield steer | (t < 16 ? IN_JUMP : 0);
  }
  yield* until(c, () => onHeadOf(c, who), 0, 60, c.me.element + ' on ' + who);
}

// A straight hop up off a partner's head, landing back on it.
function* hopOnHead(c, who) {
  const mid = () => c.player(who).x + 11 - c.cx;
  for (let t = 0; t < 40 && (Math.abs(mid()) > 2 || Math.abs(c.me.vx) > 0.1); t++) {
    yield Math.abs(mid()) > 2 ? (mid() > 0 ? IN_RIGHT : IN_LEFT) : 0;
    for (let k = 0; k < 4; k++) yield 0;
  }
  for (let t = 0; t < 14; t++) yield IN_JUMP;
  yield* until(c, () => onHeadOf(c, who) && c.me.vy === 0, 0, 120, c.me.element + ' back on ' + who);
}

// Up through a one-way ledge: a full jump steered to tile x, then wait to land on it.
function* climb(c, x, rowTop) {
  yield* leap(c, x);
  yield* until(c, () => c.me.grounded === 1 && Math.abs(c.bottom - rowTop * TILE) < 2, 0, 60, c.me.element + ' up to row ' + rowTop);
}

// Down through a one-way ledge.
function* dropDown(c) {
  yield 0; yield 0;
  const y0 = c.bottom;
  yield* until(c, () => c.bottom > y0 + 8, IN_DOWN, 30, c.me.element + ' dropping');
  yield* until(c, () => c.me.grounded === 1, 0, 120, c.me.element + ' landing');
}

/** @type {import('../../kit.mjs').Script} */
function* fireToLanding(c) {
  // 1. Up to the gallery: the freeze pad hangs over its lava bay. Fire carries Water in.
  yield* go(c, 16.5);
  yield* climb(c, 16.5, 15);
  yield* climb(c, 16.5, 13);
  yield* go(c, 30);
  c.flag('fire-at-bay');
  yield* waitFlag(c, 'water-aboard');
  yield* go(c, 34);
  yield* go(c, 30);
  c.flag('fire-back-from-bay');
  yield* until(c, () => c.player('water').x < 27 * TILE && c.player('water').grounded === 1, 0, 300, 'water off');
  yield* go(c, 16.5);
  yield* dropDown(c);
  // 2. The ferry: Water over the lower lava on Fire's shoulders, to the ford.
  yield* go(c, 14.6, { tol: 3 });
  c.flag('fire-at-ferry');
  yield* waitFlag(c, 'water-on-ferry');
  yield* go(c, 12);
  c.flag('fire-under-shaft');
  yield* waitFlag(c, 'water-gem');
  yield* go(c, 8);
  c.flag('fire-landed');
  yield* until(c, () => c.player('water').x < 5 * TILE, 0, 300, 'water into the tunnel');
  // 3. Over the ice before it thaws, up the well, and onto Water's shoulders in her pond.
  yield* go(c, 1.5);
  yield* waitFlag(c, 'water-up');
  yield* climb(c, 1.5, 15);
  yield* climb(c, 1.5, 13);
  yield* climb(c, 1.5, 11);
  yield* go(c, 2.2, { tol: 3 });
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* fireToLanding(c);
  yield* mount(c, 'water');
  c.flag('fire-aboard');
  yield* waitFlag(c, 'water-under-chimney');
  yield* wait(c, 8);
  yield* hopOnHead(c, 'water');
  c.flag('fire-gem');
  yield* waitFlag(c, 'water-across-pond');
  yield* leap(c, 11);
  c.flag('fire-off');
  // 4. The ford has thawed behind him: the way back is the trapdoor, down into the lava.
  yield* go(c, 12);
  yield* dropDown(c);
  yield* go(c, 8.4, { tol: 3 });
  c.flag('fire-at-left-bank');
  yield* waitFlag(c, 'water-on-ferry-back');
  // 5. The ferry again, the other way, and home.
  yield* go(c, 14.6, { tol: 3 });
  c.flag('fire-ferried-back');
  yield* until(c, () => c.player('water').x > 17.5 * TILE, 0, 300, 'water off the ferry');
  // 6. Up to the gallery once more: the way home is through the lava bay, Water on his shoulders.
  yield* go(c, 16.5);
  yield* climb(c, 16.5, 15);
  yield* climb(c, 16.5, 13);
  yield* go(c, 30);
  c.flag('fire-at-bay-again');
  yield* waitFlag(c, 'water-aboard-again');
  yield* go(c, 37);
  c.flag('fire-home');
};

/** @type {import('../../kit.mjs').Script} */
function* waterToLanding(c) {
  yield* go(c, 19);
  yield* until(c, () => c.player('fire').grounded === 1 && c.player('fire').y + 30 <= 13 * TILE + 2 && c.player('fire').x > 21 * TILE, 0, 400, 'fire in the gallery');
  yield* go(c, 17);
  yield* climb(c, 17, 15);
  yield* climb(c, 17, 13);
  yield* go(c, 28.5);
  yield* waitFlag(c, 'fire-at-bay');
  yield* mount(c, 'fire');
  c.flag('water-aboard');
  yield* waitFlag(c, 'fire-back-from-bay');
  yield* leap(c, 26);
  yield* go(c, 19);
  yield* waitFlag(c, 'fire-at-ferry');
  yield* go(c, 17);
  yield* dropDown(c);
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 120, 'water stepping off the ledge');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'water landing');
  yield* go(c, 15.6, { tol: 3 });
  yield* mount(c, 'fire');
  c.flag('water-on-ferry');
  yield* waitFlag(c, 'fire-under-shaft');
  yield* wait(c, 8);
  yield* hopOnHead(c, 'fire');
  c.flag('water-gem');
  yield* waitFlag(c, 'fire-landed');
  yield* leap(c, 7);
  yield* go(c, 1.5);
  yield* climb(c, 1.5, 15);
  yield* climb(c, 1.5, 13);
  yield* climb(c, 1.5, 11);
  yield* go(c, 3.5);
  c.flag('water-up');
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waterToLanding(c);
  yield* waitFlag(c, 'fire-aboard');
  yield* go(c, 5);
  c.flag('water-under-chimney');
  yield* waitFlag(c, 'fire-gem');
  yield* go(c, 10);
  c.flag('water-across-pond');
  yield* waitFlag(c, 'fire-off');
  // back the way she came: through her pond, down the well, through the tunnel
  yield* go(c, 1.5);
  yield* dropDown(c);
  yield* dropDown(c);
  yield* dropDown(c);
  yield* waitFlag(c, 'fire-at-left-bank');
  yield* go(c, 7);
  yield* mount(c, 'fire');
  c.flag('water-on-ferry-back');
  yield* waitFlag(c, 'fire-ferried-back');
  yield* leap(c, 18.5);
  yield* go(c, 21);
  yield* until(c, () => c.player('fire').grounded === 1 && c.player('fire').y + 30 <= 13 * TILE + 2 && c.player('fire').x > 21 * TILE, 0, 400, 'fire in the gallery again');
  yield* go(c, 17);
  yield* climb(c, 17, 15);
  yield* climb(c, 17, 13);
  yield* go(c, 28.5);
  yield* waitFlag(c, 'fire-at-bay-again');
  yield* mount(c, 'fire');
  c.flag('water-aboard-again');
  yield* waitFlag(c, 'fire-home');
  yield* leap(c, 38);
};

// ---- Shortcuts that must fail ----

/** @type {import('../../kit.mjs').Script} */
const idle = function* (c) { yield* wait(c, 30); };

// Water tries to reach the freeze pad without Fire: a running jump from the gallery bank. The
// pad hangs two tiles into the bay under a two-tile roof, so the jump ends in the lava.
/** @type {import('../../kit.mjs').Script} */
const waterJumpsForThePad = function* (c) {
  yield* go(c, 17);
  yield* climb(c, 17, 15);
  yield* climb(c, 17, 13);
  yield* go(c, 27);
  yield* until(c, () => c.tx >= 30.6, IN_RIGHT, 200, 'water to the brink');
  for (let t = 0; t < 30; t++) yield IN_RIGHT | IN_JUMP;
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 200, 'water landing');
  yield* go(c, 33);
};

// Fire walks to the ford without the ice: the tunnel is one tile high, so there is no jumping it.
/** @type {import('../../kit.mjs').Script} */
const fireWadesTheFord = function* (c) {
  yield* go(c, 8);
  for (let t = 0; t < 30; t++) yield IN_LEFT | IN_JUMP;
  yield* go(c, 1.5);
};

// Fire, upstairs at last, tries the torch without Water's shoulders: a running jump from the
// landing into the pond's mouth. The roof is two tiles up, so the jump carries him one tile, short
// of the torch, and into the water.
/** @type {import('../../kit.mjs').Script} */
const fireJumpsForTheTorch = function* (c) {
  yield* fireToLanding(c);
  yield* waitFlag(c, 'water-aside');
  yield* go(c, 3);
  yield* until(c, () => c.tx >= 3.6, IN_RIGHT, 100, 'fire to the brink');
  for (let t = 0; t < 30; t++) yield IN_RIGHT | IN_JUMP;
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 200, 'fire landing');
  yield* go(c, 7);
};
/** @type {import('../../kit.mjs').Script} */
const waterStandsAside = function* (c) {
  yield* waterToLanding(c);
  yield* go(c, 10);
  c.flag('water-aside');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [
        { name: 'Water jumps for the freeze pad from the gallery bank', scripts: { fire: idle, water: waterJumpsForThePad } },
        { name: 'Fire walks into the ford without the ice', scripts: { fire: fireWadesTheFord, water: idle } },
        { name: 'Fire jumps for the torch from the landing', scripts: { fire: fireJumpsForTheTorch, water: waterStandsAside } },
      ],
    },
  ],
  roles: {
    'fire,water': {
      fire: "Lights the torch from Water's shoulders in her pond, then carries her into the lava to the freeze pad and over the lava to the ford.",
      water: 'Carries Fire into her pond to the torch, and freezes his ford from his shoulders in the lava bay.',
    },
  },
};
