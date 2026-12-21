// Deadweight: Fire + Water + Earth.
// Water works the lever in her pit, Earth cocks the stone in the chute and rides up first,
// Fire launches the stone from his pit once Earth stands on his post upstairs.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, interact, jump, until, wait, waitFlag } from '../../kit.mjs';

export const sx = (c) => c.ent('stone').s.x / TILE; // stone's left edge, tiles
export const liftTop = (c) => c.ent('lift').s.y <= 8 * TILE + 1;
export const sealed = (c) => liftTop(c) && c.ent('stone').s.y < 8 * TILE;
export const xOpen = (c) => c.ent('x_gate').s.open >= 90;

// Ride the gale from the hall to the loft and step off on the loft floor at tile `x`.
export function* galeUp(c, x) {
  yield* go(c, 23, { noHop: true });
  yield* until(c, () => c.me.y < 5.2 * TILE, 0, 600, 'the gale to lift me');
  yield* until(c, () => c.me.grounded === 1 && c.me.y < 8 * TILE, IN_RIGHT, 300, 'the loft floor');
  yield* go(c, x);
}

// Drop through the grating at tile `x` into my own pit.
export function* intoPit(c, x) {
  yield* go(c, x, { noHop: true });
  yield* until(c, () => c.me.y > 8.5 * TILE && c.me.grounded === 1, IN_DOWN, 120, 'the pit');
}

export function* outOfPit(c, dir = IN_RIGHT) {
  // a full jump up through the grating, then a step to the side so as to land on the loft floor
  for (let t = 0; t < 90; t++) {
    const above = c.bottom < 8 * TILE - 2;
    if (t > 2 && c.me.grounded === 1 && c.bottom <= 8 * TILE) return;
    yield (t < 30 ? IN_JUMP : 0) | (above ? dir : 0);
  }
  throw new Error(`${c.me.element} could not climb out of the pit`);
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* galeUp(c, 24);
  yield* go(c, 22, { noHop: true });
  yield* jump(c, 0); // her gem, over the lift's mouth
  yield* intoPit(c, 26);
  yield* interact(c); // K off: gate S opens
  c.flag('kOff');
  yield* waitFlag(c, 'earthPast');
  yield* interact(c); // K on: gate S shuts, it will stop the stone on the lift
  c.flag('kOn');
  yield* waitFlag(c, 'sealed');
  yield* outOfPit(c);
  yield* until(c, () => xOpen(c), 0, 1200, 'the exit gate');
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* wait(c, 40); // let Water into the gale first
  yield* galeUp(c, 30);
  yield* go(c, 32, { noHop: true });
  yield* jump(c, 0); // his gem
  yield* intoPit(c, 28); // stand on the plate in the lava: the chute door opens once Earth and the lever join in
  yield* until(c, () => sealed(c), 0, 1200, 'the stone to ride up');
  c.flag('sealed');
  yield* outOfPit(c);
  yield* until(c, () => xOpen(c), 0, 1200, 'the exit gate');
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
// Earth's three phases, also used by recovery.mjs.
export function* earthCross(c) {
  yield* waitFlag(c, 'kOff');
  yield* until(c, () => c.ent('s_gate').s.open >= 90, 0, 400, 'gate S');
  yield* go(c, 18.6, { noHop: true }); // through the gate, across the lift, up slope B to door C
  yield* jump(c, -1, { steerUntil: 15.5 }); // over door C onto slope A
  c.flag('earthPast');
}
export function* earthCock(c, gem = true) {
  // up onto the shelf, right up to the stone, and over it
  yield* until(c, () => c.tx <= sx(c) + 1.7, IN_LEFT, 600, 'the stone on the shelf');
  yield* wait(c, 4);
  yield* jump(c, -1, { steerUntil: sx(c) - 1.2 });
  yield* go(c, gem ? 4.2 : sx(c) - 1.5, { noHop: true }); // the gem on the slope at the end of the shelf
  yield* earthPushAndBack(c);
}
export function* earthPushAndBack(c) {
  // push the stone off the shelf: it rolls down slope A and rests against door C
  yield* until(c, () => sx(c) > 14.4, IN_RIGHT, 900, 'the stone to the slope');
  yield* until(c, () => c.ent('stone').s.x >= 16 * TILE - 2 && Math.abs(c.ent('stone').s.vx || 0) < 0.05, 0, 300, 'the stone against door C');
  yield* go(c, 15.2, { noHop: true });
  yield* jump(c, 1, { steerUntil: 19.2 }); // over the stone and door C, down slope B
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing on slope B');
}
export function* earthUp(c) {
  yield* go(c, 20, { noHop: true }); // fully aboard, or the lift stalls under the shaft's lip
  yield* until(c, () => liftTop(c), 0, 600, 'the lift to the top');
  yield* go(c, 33, { noHop: true }); // the post that lets Fire launch the stone
  c.flag('earthOnPost');
  yield* until(c, () => xOpen(c), 0, 1500, 'the exit gate');
  yield* go(c, 38);
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* earthCross(c);
  yield* earthCock(c);
  yield* earthUp(c);
};

// ---- Shortcuts that must fail ----

// 1. Earth rides the gale on Fire's head. At strength 2.0 the gale carries Fire and Water but cannot
//    carry Earth on anybody's head (that takes 2.6), so Fire flies off and Earth stays in the hall.
/** @type {import('../../kit.mjs').Script} */
const fireCarriesEarth = function* (c) {
  yield* until(c, () => c.player('water').y < 9 * TILE, 0, 600, 'Water up the gale');
  yield* go(c, 25, { noHop: true });
  c.flag('fireReady');
  yield* until(c, () => Math.abs(c.player('earth').x - c.me.x) < 14 && c.player('earth').y < c.me.y - 20, 0, 600, 'Earth on my head');
  yield* wait(c, 20);
  yield* go(c, 23, { noHop: true });
  yield* wait(c, 300);
  yield* go(c, 30); // whatever happened, try for the exit
  yield* go(c, 36);
};
/** @type {import('../../kit.mjs').Script} */
const earthOnFire = function* (c) {
  yield* waitFlag(c, 'fireReady');
  yield* go(c, 26, { noHop: true });
  // jump from beside Fire and steer onto his head
  for (let t = 0; t < 60; t++) {
    const d = c.player('fire').x + 11 - c.cx;
    yield (t < 20 ? IN_JUMP : 0) | (c.me.y < c.player('fire').y - 20 ? (d > 3 ? IN_RIGHT : d < -3 ? IN_LEFT : 0) : 0);
  }
  for (let t = 0; t < 400; t++) yield (t % 20 < 12 ? IN_JUMP : 0); // hop up and down in the gale
  yield* go(c, 33);
  yield* go(c, 38);
};
/** @type {import('../../kit.mjs').Script} */
const waterWaits = function* (c) {
  yield* galeUp(c, 30); // out of the way, upstairs
};

// 2. Earth holds the top of the lift himself instead of sending the stone up: he stands at the top
//    of the shaft (where the stone would hold the plate) while the others wait at the exit gate.
//    The gate needs that plate AND Earth's post at once, and Earth cannot stand on both.
/** @type {import('../../kit.mjs').Script} */
const earthHoldsTheTop = function* (c) {
  yield* waitFlag(c, 'kOff');
  yield* until(c, () => c.ent('s_gate').s.open >= 90, 0, 200, 'gate S');
  yield* go(c, 20, { noHop: true });
  yield* until(c, () => liftTop(c), 0, 600, 'the lift to the top');
  yield* wait(c, 600); // standing on the top plate
  yield* go(c, 33, { noHop: true });
  yield* wait(c, 300);
  yield* go(c, 38);
};
/** @type {import('../../kit.mjs').Script} */
const waterOpensForEarth = function* (c) {
  yield* galeUp(c, 24);
  yield* intoPit(c, 26);
  yield* interact(c);
  c.flag('kOff');
  yield* wait(c, 400);
  yield* outOfPit(c);
  yield* go(c, 34);
  yield* wait(c, 900);
  yield* go(c, 37);
};
/** @type {import('../../kit.mjs').Script} */
const fireWaitsAtTheGate = function* (c) {
  yield* wait(c, 40);
  yield* galeUp(c, 32);
  yield* wait(c, 1200);
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [
        { name: 'Fire carries Earth up the gale on his head', scripts: { fire: fireCarriesEarth, water: waterWaits, earth: earthOnFire }, maxTicks: 2400 },
        { name: 'Earth holds the top of the lift himself instead of the stone', scripts: { fire: fireWaitsAtTheGate, water: waterOpensForEarth, earth: earthHoldsTheTop }, maxTicks: 3600 },
      ],
    },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Stands on the plate in his lava pit, which opens the chute door and launches the stone.',
      water: 'Works the lever in her pit: off to let Earth past the lift, on again so the gate stops the stone on the lift.',
      earth: 'Cocks the stone against the chute door, rides the lift up first and holds the post upstairs.',
    },
  },
};
