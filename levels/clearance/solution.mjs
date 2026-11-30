// Clearance: the lift goes up until its load touches the roof of the shaft, so the height of the
// load decides where it parks and which of the plates hung in the shaft it holds. The two room
// levers lower that roof a notch each.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, leap, drop, until, interact, wait, waitFlag } from '../../kit.mjs';

const BOTTOM = 20 * TILE; // the lift's parking stop, under the grating

/** Hopping walk: bounces over kerbs, pits and a partner. */
function* bound(c, x, hold = 14, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 8 && c.me.grounded === 1) return;
    if (c.me.grounded === 1) h = hold;
    yield (d > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
}

function* centreOnCrate(c) {
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'landing on the crate');
  const mid = 20 * TILE + TILE / 2;
  for (let t = 0; t < 60 && Math.abs(c.cx - mid) >= 3; t++) yield c.cx > mid ? IN_LEFT : IN_RIGHT;
  yield* wait(c, 6);
}

const liftAtBottom = (c) => Math.abs(c.ent('lift').s.y - BOTTOM) < 1;
const crateGone = (c) => c.ent('crate').s.y < 14 * TILE; // the crate has gone up the shaft
const crateParked = (c) => c.ent('crate').s.y > 17.5 * TILE && liftAtBottom(c);

/** Up the three gratings of a climb. */
function* climb(c) {
  for (let i = 0; i < 3; i++) {
    const before = c.bottom;
    yield* jump(c, 0);
    yield* until(c, () => c.me.grounded === 1 && c.bottom < before - 20, 0, 120, 'the next grating');
  }
}
/** Down the three gratings of a climb. */
function* descend(c) {
  for (let i = 0; i < 3; i++) {
    yield* drop(c);
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'a landing');
  }
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // 1. Fire is the second storey of the first load: crate + Fire parks under the open roof.
  yield* go(c, 18);
  yield* leap(c, 20);
  yield* centreOnCrate(c);
  c.flag('fire-aboard');
  // ride up, wait at the roof while Water is in the water room, ride back down
  yield* until(c, () => c.ent('lift').s.y < 10 * TILE, 0, 600, 'the ride up');
  yield* until(c, () => c.has('water-lowered') && crateParked(c), 0, 4000, 'the ride down');
  // 2. Fire steps off and works the lever while Water rides.
  yield* bound(c, 22);
  yield* go(c, 24);
  c.flag('fire-at-lever');
  yield* waitFlag(c, 'water-aboard');
  yield* interact(c);
  yield* until(c, () => crateGone(c), 0, 400, 'the crate to rise');
  yield* go(c, 27.5);
  yield* climb(c);
  yield* until(c, () => c.ent('gate_f').s.open >= 30, 0, 600, 'the fire gate');
  yield* go(c, 37);
  yield* interact(c); // lower the roof again
  yield* go(c, 27.5);
  yield* descend(c);
  yield* go(c, 24);
  yield* interact(c); // bring Water down
  yield* until(c, () => crateParked(c), 0, 600, 'the crate to come down');
  // 3. Send the crate up alone.
  yield* waitFlag(c, 'water-off');
  yield* interact(c);
  yield* until(c, () => c.ent('exit_gate').s.open >= 96, 0, 600, 'the exit gate');
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // 1. Water works the lever while Fire rides.
  yield* go(c, 24);
  yield* waitFlag(c, 'fire-aboard');
  yield* interact(c);
  yield* until(c, () => crateGone(c), 0, 400, 'the crate to rise');
  yield* bound(c, 17);
  yield* go(c, 1.5);
  yield* climb(c);
  yield* until(c, () => c.ent('gate_w').s.open >= 30, 0, 600, 'the water gate');
  yield* go(c, 16);
  yield* interact(c); // lower the roof one notch
  yield* go(c, 1.5);
  yield* descend(c);
  yield* go(c, 17);
  yield* bound(c, 23);
  yield* go(c, 24);
  yield* interact(c); // bring Fire down
  yield* go(c, 26);
  c.flag('water-lowered');
  // 2. Water rides: crate + Water parks one notch lower.
  yield* waitFlag(c, 'fire-at-lever');
  yield* bound(c, 22);
  yield* leap(c, 20);
  yield* centreOnCrate(c);
  c.flag('water-aboard');
  yield* until(c, () => c.ent('lift').s.y < 10 * TILE, 0, 600, 'the ride up');
  yield* until(c, () => crateParked(c) && c.ent('hatch2').s.open < 4, 0, 4000, 'the ride down');
  // 3. Off the crate; Fire sends it up alone.
  yield* bound(c, 18);
  c.flag('water-off');
  yield* until(c, () => crateGone(c), 0, 600, 'the crate to rise');
  yield* bound(c, 23);
  yield* until(c, () => c.ent('exit_gate').s.open >= 96, 0, 600, 'the exit gate');
  yield* go(c, 34);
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
      fire: 'Rides the crate on the first trip, works the lift on the second, and lowers the roof again from the lava room.',
      water: 'Works the lift on the first trip, lowers the roof from the water room, and rides the crate on the second.',
    },
  },
};
