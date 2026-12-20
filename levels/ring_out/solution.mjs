import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, climbOnto, drop, go, wait, until, waitFlag } from '../../kit.mjs';

// Tile helpers. The near bank's floor is row 12, the landing (a row of hatches) row 15, the far
// plateau row 12, the pit floor row 20. The launch gate is column 14.
const GATE_X = 14;
const clockLeft = (c) => c.ent('clock').s.t;
const airP = (c) => c.player('air');
const airTx = (c) => (airP(c).x + 10) / TILE;

/** Run right from where you stand and jump at `at`, holding Jump all the way (Air glides). */
function* launch(c, at) {
  yield* until(c, () => c.tx >= at, IN_RIGHT, 300, `reach x=${at} to launch`);
  let t = 0;
  // hold right and jump until landed
  for (;;) {
    yield IN_RIGHT | IN_JUMP;
    t++;
    if (t > 12 && c.me.grounded === 1) return;
    if (t > 600) throw new Error(`${c.me.element} never landed`);
  }
}

/** Drop down the ladder shaft (x 11-12) to the pit floor. */
function* dropToPit(c) {
  for (let i = 0; i < 6 && c.bottom < 20 * TILE - 1; i++) {
    yield* drop(c);
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'land on the next ledge');
  }
}

/** Climb the one-way ladder in the shaft at x 11-12 from the pit to the near bank. */
function* climbLadder(c) {
  yield* go(c, 11.5, { noHop: true });
  for (let i = 0; i < 6 && c.bottom > 12 * TILE + 1; i++) {
    for (let t = 0; t < 14; t++) yield IN_JUMP;
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'land on a ledge');
    yield* wait(c, 2);
  }
  if (c.bottom > 12 * TILE + 1) throw new Error(`${c.me.element} could not climb the ladder`);
}

// ---------------------------------------------------------------- the intended solution

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // 1. Hold the key (the plate over the lava pocket) while Air launches.
  yield* go(c, 5);
  yield* until(c, () => airTx(c) > Number(process.env.REL || (GATE_X + 2.2)), 0, 2000, 'Air to clear the gate');
  // 2. Let go while she is in the air: the gate shuts, the landing closes under her.
  yield* go(c, 3);
  // (While Air is away: down the ladder into the pit for the gem, and back up.)
  yield* go(c, 11.5);
  yield* dropToPit(c);
  yield* go(c, 16);
  yield* go(c, 12, { noHop: true });
  yield* climbLadder(c);
  yield* go(c, 6);
  c.flag('fireBack');
  // 3. Wait for Air to come home through the pit, and climb onto her head.
  yield* waitFlag(c, 'airHome');
  yield* climbOnto(c, 'air');
  c.flag('fireAboard');
  // 4. Ride: stand still on her head through the flight.
  yield* waitFlag(c, 'atWall');
  // 5. Off her head onto the plateau.
  for (let t = 0; t < 20; t++) yield IN_JUMP | (t > 4 ? IN_RIGHT : 0);
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 200, 'land on the plateau');
  c.flag('fireUp');
  yield* go(c, 38);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // 1. Fly over alone while Fire holds the key; he lets go behind her.
  yield* until(c, () => c.ent('gate').s.open >= 4 * TILE, 0, 600, 'the gate to open');
  yield* go(c, 10);
  yield* launch(c, 12.6);
  // 2. Up onto the plateau and wind the clock.
  yield* go(c, 30);
  for (let t = 0; t < 30; t++) yield IN_JUMP | (t > 6 ? IN_RIGHT : 0);
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 200, 'land on the plateau');
  yield* go(c, 34);
  // 3. Home through the open hatches and the pit, up the ladder.
  yield* go(c, 33);
  yield* drop(c); // through the ledge, down the shaft past the gem
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE - 1, 0, 300, 'fall into the pit');
  yield* go(c, 15);
  yield* waitFlag(c, 'fireBack');
  yield* climbLadder(c);
  yield* go(c, 8);
  c.flag('airHome');
  yield* waitFlag(c, 'fireAboard');
  // 4. Launch so the clock runs out under the pair in mid-glide.
  yield* until(c, () => clockLeft(c) <= Number(process.env.LAUNCH_AT || 150), 0, 2000, 'the clock to run down');
  yield* launch(c, 12.6);
  // 5. Carry Fire to the wall under the plateau; he steps up, then Air jumps up after him.
  yield* go(c, 29.6);
  c.flag('atWall');
  yield* waitFlag(c, 'fireUp');
  yield* go(c, 29);
  for (let t = 0; t < 30; t++) yield IN_JUMP | (t > 6 ? IN_RIGHT : 0);
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 200, 'land on the plateau');
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'air'],
      scripts: { fire, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,air': {
      fire: 'Holds the key over his lava pocket and lets go while Air is in the air; later rides her over.',
      air: 'Flies over, winds the far clock, comes home through the pit and flies Fire over as it runs out.',
    },
  },
};
