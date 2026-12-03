// Changing of the Guard: every gate is held by a body until Fire, standing on a partner's head on
// the far side, lights the torch behind it. Holder, ladder and lighter are three different players.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, leap, until, wait, waitFlag } from '../../kit.mjs';

const lit = (c, id) => () => c.ent(id).s.on === 1;
const grounded = (c) => () => c.me.grounded === 1;

/** Air rides a draught at column x to the mist corridor (row 9), walks it and drops out at `hole`. */
function* flyOver(c, x, hole) {
  yield* go(c, x, { noHop: true });
  yield* until(c, () => c.me.y <= 9 * TILE + 3, 0, 600, 'air to reach the corridor');
  yield* go(c, hole, { noHop: true });
  yield* until(c, grounded(c), 0, 300, 'air to land');
  yield* wait(c, 2);
  yield* until(c, () => c.me.y > 13 * TILE && c.me.grounded === 1, 0, 300, 'air to land in the hall');
}

/** Fire hops onto the ladder's head (standing at column x) and jumps from it into the torch. */
function* lightFrom(c, x, id) {
  const goal = (x + 0.5) * TILE;
  yield* leap(c, x);
  yield* until(c, grounded(c), 0, 200, 'fire to land on the head');
  if (c.me.y > 17.5 * TILE) throw new Error(`fire missed the head at ${c.tx.toFixed(2)}`);
  for (let t = 0; t < 60 && Math.abs(c.cx - goal) > 2; t++) {
    yield (t % 3 === 0) ? (c.cx < goal ? IN_RIGHT : IN_LEFT) : 0;
  }
  yield* wait(c, 4);
  yield* jump(c, 0, { hold: 14 });
  yield* until(c, lit(c, id), 0, 120, `${id} to light`);
  yield* until(c, grounded(c), 0, 200, 'fire to land');
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // 1. ahead of gate A by the wind, to be Fire's ladder under torch A
  yield* flyOver(c, 1.5, 15);
  yield* go(c, 17);
  c.flag('ladder_a');
  yield* until(c, lit(c, 'torch_a'), 0, 3000, 'torch A');
  // 2. back to the first room: the turbine is gate B's post
  yield* go(c, 6);
  c.flag('post_b');
  yield* until(c, lit(c, 'torch_b'), 0, 3000, 'torch B');
  // 3. let Earth pass on its way back to its post, then fly over gate C to be the ladder again
  yield* until(c, () => c.player('earth').x < 9 * TILE && c.player('earth').grounded === 1, 0, 3000, 'earth back at post C');
  yield* go(c, 22.5);
  yield* flyOver(c, 22.5, 32);
  yield* go(c, 35);
  c.flag('ladder_c');
  yield* until(c, lit(c, 'torch_c'), 0, 3000, 'torch C');
  yield* waitFlag(c, 'fire_home');
  yield* go(c, 38);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // 1. hold gate A until torch A is lit
  yield* until(c, () => c.player('fire').x > 9 * TILE, 0, 600, 'fire to move off');
  yield* go(c, 4);
  yield* until(c, lit(c, 'torch_a'), 0, 3000, 'torch A');
  // 2. be the ladder under torch B (Air holds gate B from the first room)
  yield* waitFlag(c, 'post_b');
  yield* until(c, () => Math.abs(c.player('air').x / TILE - 6) < 0.6, 0, 600, 'air at the turbine');
  yield* go(c, 26);
  c.flag('ladder_b');
  yield* until(c, lit(c, 'torch_b'), 0, 3000, 'torch B');
  // 3. walk all the way back: post C is a heavy plate in the first room
  yield* until(c, grounded(c), 0, 200);
  yield* go(c, 8);
  yield* until(c, lit(c, 'torch_c'), 0, 4000, 'torch C');
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 10);
  yield* until(c, () => c.ent('gate_a').s.open >= 6 * TILE, 0, 900, 'gate A to open');
  yield* go(c, 16);
  yield* waitFlag(c, 'ladder_a');
  yield* until(c, () => Math.abs(c.player('air').x / TILE + 0.3 - 17) < 0.6 && c.player('air').grounded === 1, 0, 300, 'air under torch A');
  yield* lightFrom(c, 17, 'torch_a');
  yield* go(c, 19);
  yield* until(c, () => c.ent('gate_b').s.open >= 6 * TILE, 0, 3000, 'gate B to open');
  yield* go(c, 27.5);
  yield* waitFlag(c, 'ladder_b');
  yield* until(c, () => c.player('earth').grounded === 1 && Math.abs(c.player('earth').x / TILE + 0.4 - 26.5) < 0.6, 0, 600, 'earth under torch B');
  yield* lightFrom(c, 26, 'torch_b');
  yield* go(c, 29);
  yield* until(c, () => c.ent('gate_c').s.open >= 6 * TILE, 0, 4000, 'gate C to open');
  yield* go(c, 36.5);
  yield* waitFlag(c, 'ladder_c');
  yield* until(c, () => c.player('air').grounded === 1 && Math.abs(c.player('air').x / TILE + 0.3 - 35.5) < 0.6, 0, 600, 'air under torch C');
  yield* lightFrom(c, 35, 'torch_c');
  yield* go(c, 37);
  c.flag('fire_home');
};

// ---- Shortcuts that must fail ----
const idle = function* (c) { yield* wait(c, 6000); };

// Earth holds gate A and Fire tries torch A straight from the floor, with no ladder.
const earthHoldsA = function* (c) {
  yield* until(c, () => c.player('fire').x > 9 * TILE, 0, 600, 'fire to move off');
  yield* go(c, 4);
  yield* wait(c, 6000);
};
const fireJumpsAlone = function* (c) {
  yield* go(c, 10);
  yield* until(c, () => c.ent('gate_a').s.open >= 6 * TILE, 0, 900, 'gate A to open');
  yield* go(c, 17);
  for (let i = 0; i < 40; i++) {
    yield* jump(c, 0, { hold: 14 });
    yield* until(c, grounded(c), 0, 200);
    yield* wait(c, 3);
  }
};

// Air stands on Earth's heavy post instead, so Earth could be the ladder.
const airOnPostA = function* (c) {
  yield* go(c, 4);
  yield* wait(c, 6000);
};
const fireThroughA = function* (c) {
  yield* go(c, 13, { max: 3000 });
};

// Fire rides on Air's head up the draught, to cross the corridor over gate A.
const airLiftsFire = function* (c) {
  yield* go(c, 1.5, { noHop: true });
  yield* wait(c, 120);
  yield* until(c, () => c.me.y <= 9 * TILE + 3, 0, 600, 'air to reach the corridor');
  yield* go(c, 15, { noHop: true });
  yield* wait(c, 3000);
};
const fireRidesAir = function* (c) {
  yield* wait(c, 20);
  yield* leap(c, 1.5);
  yield* wait(c, 200);
  yield* go(c, 15, { max: 2000 });
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'earth', 'air'],
      scripts: { fire, earth, air },
      shortcuts: [
        { name: 'Fire jumps for torch A from the floor while Earth holds the gate', scripts: { fire: fireJumpsAlone, earth: earthHoldsA, air: idle } },
        { name: 'Air stands on Earth\'s heavy post A instead', scripts: { fire: fireThroughA, earth: idle, air: airOnPostA }, maxTicks: 3000 },
        { name: 'Fire rides Air\'s head up the draught and along the corridor', scripts: { fire: fireRidesAir, earth: idle, air: airLiftsFire }, maxTicks: 3000 },
      ],
    },
  ],
  roles: {
    'fire,earth,air': {
      fire: 'Lights every torch, always from a partner\'s head on the far side of the gate.',
      earth: 'Holds gates A and C on the heavy plates in the first room, and is the ladder under torch B.',
      air: 'Flies over gates A and C to be the ladder under their torches, and holds gate B on the turbine in the first room.',
    },
  },
};
