// Push Rod: a ram drives the one stone east until it meets somebody. Only Earth can push it back.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const F = 6000;
const at = (c, id) => c.ent(id).s;
const stoneX = (c) => at(c, 'stone').x / TILE;
const ramX = (c) => at(c, 'ram').x / TILE;
const signalOpen = (c) => at(c, 'signal').open >= 90;
const stoneAtEnd = (c) => Math.abs(stoneX(c) - 26) < 0.1;
const stoneOnB = (c) => Math.abs(stoneX(c) - 19) < 0.45 && at(c, 'markB').on === 1;
/** True once the stone has sat still on the middle mark for 20 ticks (it also crosses the mark on its runs). */
const still = new WeakMap();
function parkedOnB(c) {
  const x = at(c, 'stone').x, p = still.get(c) || { x: -1, n: 0 };
  const n = Math.abs(p.x - x) < 0.01 && stoneOnB(c) ? p.n + 1 : 0;
  still.set(c, { x, n });
  return n >= 20;
}
const frozen = (c) => at(c, 'pool').on === 1;
const home = (c, el) => c.player(el).inDoor === 1;

/** Climb one of the ladders of wooden ledges: four jumps straight up at x, then step onto the floor at `off`. */
function* climb(c, x, off) {
  yield* go(c, x);
  for (const row of [16, 14, 12, 10]) {
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'standing before a jump');
    yield* jump(c, 0, { hold: 16 });
    let n = 0;
    yield* until(c, () => (n = c.me.grounded === 1 && c.me.vy === 0 ? n + 1 : 0) >= 4, 0, 120, 'landing on a ledge');
    if (Math.abs(c.bottom - row * TILE) > 2) throw new Error(`${c.me.element} missed the ledge at row ${row} (feet ${c.bottom / TILE})`);
  }
  yield* jump(c, off > x ? 1 : -1, { hold: 10, steerUntil: off });
  yield* go(c, off);
}

/** Hop the tile of sludge under a gate, from `from` to `to`, once the gate is open. */
function* overSill(c, from, to, gate) {
  yield* go(c, from);
  yield* until(c, () => at(c, gate).open >= 120, 0, F, `${gate} to open`);
  yield* jump(c, to > from ? 1 : -1, { hold: 12, steerUntil: to });
  yield* go(c, to);
}

/** Cross the east end of the line while the ram is parked there: onto the ram, over the stone, down to `to`. */
function* overTheParkedRam(c, to) {
  yield* go(c, 23.5);
  yield* until(c, () => stoneAtEnd(c) && ramX(c) > 24.9, 0, F, 'the ram parked at the end');
  yield* jump(c, 1, { hold: 8, steerUntil: 25 });
  yield* go(c, to, { noHop: true });
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 3); // the torch
  yield* until(c, () => at(c, 'torch').on === 1, 0, 60, 'the torch');
  c.flag('lit');
  yield* go(c, 5);
  yield* waitFlag(c, 'parked');
  yield* waitFlag(c, 'waterUp');
  yield* climb(c, 2, 3.5);
  c.flag('fireUp');
  yield* overSill(c, 5, 7, 'gateB');
  yield* go(c, 12);
  yield* until(c, () => frozen(c), 0, F, 'the pool to freeze');
  yield* go(c, 20);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 6);
  yield* waitFlag(c, 'parked');
  yield* climb(c, 2, 3.5);
  c.flag('waterUp');
  yield* overSill(c, 5, 7, 'gateB');
  yield* go(c, 17); // over her own water to the pad
  yield* until(c, () => home(c, 'fire') && home(c, 'earth'), 0, F, 'fire and earth home');
  yield* go(c, 19);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* until(c, () => signalOpen(c), 0, F, 'the signal');
  yield* overTheParkedRam(c, 27);
  c.flag('earthEast');
  // wait for the ram to go away west, then push the stone back, one tile past the middle mark
  yield* until(c, () => ramX(c) < 23, 0, F, 'the ram to leave');
  yield* until(c, () => stoneX(c) <= 18.02, IN_LEFT, 600, 'the stone pushed back past the mark');
  c.flag('pushed');
  yield* waitFlag(c, 'relief');
  // onto the stone: the ram will carry stone and rider forward until the stone meets Air
  yield* jump(c, -1, { hold: 10, steerUntil: 18 });
  yield* until(c, () => parkedOnB(c), 0, F, 'the stone parked on the mark');
  c.flag('parked');
  yield* jump(c, -1, { hold: 14, steerUntil: 15 });
  yield* go(c, 4);
  yield* waitFlag(c, 'fireUp');
  yield* climb(c, 2, 3.5);
  yield* overSill(c, 5, 7, 'gateB');
  yield* go(c, 12);
  yield* until(c, () => frozen(c), 0, F, 'the pool to freeze');
  yield* go(c, 21);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'lit');
  yield* go(c, 7);
  yield* jump(c, 0, { hold: 12 }); // the turbine
  yield* until(c, () => signalOpen(c), 0, 200, 'the signal');
  yield* go(c, 21.5);
  yield* waitFlag(c, 'earthEast');
  yield* overTheParkedRam(c, 28);
  yield* waitFlag(c, 'pushed');
  yield* go(c, 20);
  c.flag('relief');
  yield* until(c, () => home(c, 'fire') && home(c, 'water') && home(c, 'earth'), 0, F, 'the others home');
  yield* go(c, 28);
  yield* until(c, () => stoneAtEnd(c), 0, F, 'the stone back at the end');
  yield* climb(c, 29, 31);
  yield* overSill(c, 33, 35, 'gateE');
  yield* go(c, 37);
};

export const solutions = {
  sets: [{ elements: ['fire', 'water', 'earth', 'air'], scripts: { fire, water, earth, air } }],
};
