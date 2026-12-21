// Lamplighters: the intended solution and the shortcuts that must fail.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const stone = (c) => c.ent('stone').s;
const open = (c, id) => c.ent(id).s.open >= 3 * TILE;
const lit = (c, id) => c.ent(id).s.on === 1;
const TOP = 6 * TILE, MID = 11 * TILE, BOT = 20 * TILE;
/** The stone has come to rest on the floor whose surface is `floor` (px). */
const stoneOn = (c, floor) => stone(c).y + 30 >= floor - 1 && stone(c).vy === 0;

/** A hopping walk: over the one-tile bumps, and down any open hatch on the way. */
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

/** Jump from beside a partner onto their head (they stand at tile x). */
function* hopOnto(c, x, from) {
  yield* go(c, from, { noHop: true });
  const goal = x * TILE + TILE / 2;
  let t = 0;
  for (; t < 90; t++) {
    if (t > 6 && c.me.grounded === 1) break;
    const d = goal - c.cx;
    yield (t < 16 ? IN_JUMP : 0) | (Math.abs(d) > 3 ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0);
  }
  yield* go(c, Math.floor(x), { noHop: true, tol: 2 }); // centre on the column below
}

/** Walk off a head or the stone to the floor at tile x. */
function* down(c, x) {
  yield* until(c, () => c.me.grounded === 1 && c.bottom === BOT, x > c.tx ? IN_RIGHT : IN_LEFT, 120, 'the floor');
  yield* go(c, x, { noHop: true });
}

/** After a drop: wait to land, then walk `dir` until standing on the bottom floor itself. */
function* clearToFloor(c, dir) {
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === BOT, dir > 0 ? IN_RIGHT : IN_LEFT, 200, 'the bottom floor');
}

// --- Water: holds the top hatch from her seat in the water, comes down when its torch is lit.
const water = function* (c) {
  yield* bound(c, 1);
  c.flag('seated');
  yield* until(c, () => lit(c, 'torch_top'), 0, 6000, 'the top torch');
  yield* bound(c, 19); // down the top hatch (lit open) and the middle one (lit open)
  yield* clearToFloor(c, 1);
  yield* go(c, 23);
};

// --- Air: drops to the middle storey and holds its hatch with the turbine there.
const air = function* (c) {
  yield* until(c, () => open(c, 'hatch_top') && stoneOn(c, MID), 0, 600, 'the stone on the middle hatch');
  yield* bound(c, 20);
  c.flag('a_mid');
  yield* bound(c, 30);
  c.flag('a_vane');
  yield* until(c, () => lit(c, 'torch_mid'), 0, 6000, 'the middle torch');
  yield* bound(c, 19);
  yield* clearToFloor(c, -1);
  yield* go(c, 12);
  yield* waitFlag(c, 'e_at_8');
  yield* hopOnto(c, 8, 9.6);
  c.flag('a_on_e');
  yield* until(c, () => lit(c, 'torch_top'), 0, 1200, 'the top torch');
  yield* wait(c, 20);
  yield* down(c, 10);
  yield* go(c, 25);
};

// --- Fire: drops all the way and lights both torches.
const fire = function* (c) {
  yield* waitFlag(c, 'a_mid');
  yield* wait(c, 30);
  yield* bound(c, 20);
  yield* bound(c, 24);
  c.flag('f_mid');
  yield* until(c, () => stoneOn(c, BOT), 0, 1200, 'the stone on the bottom floor');
  yield* bound(c, 18);
  yield* clearToFloor(c, -1);
  yield* go(c, 13);
  c.flag('f_down');
  yield* waitFlag(c, 'pedestal_mid');
  yield* go(c, 27);
  yield* hopOnto(c, 30, 28.7);
  for (let i = 0; i < 6 && !lit(c, 'torch_mid'); i++) { yield* jump(c, 0); yield* wait(c, 4); }
  if (!lit(c, 'torch_mid')) throw new Error('fire did not light the middle torch');
  yield* down(c, 33);
  yield* waitFlag(c, 'a_on_e');
  yield* go(c, 11);
  yield* hopOnto(c, 8, 9.7);
  for (let i = 0; i < 6 && !lit(c, 'torch_top'); i++) { yield* jump(c, 0); yield* wait(c, 4); }
  if (!lit(c, 'torch_top')) throw new Error('fire did not light the top torch');
  yield* down(c, 11);
  yield* go(c, 22);
};

// --- Earth: the stone falls ahead of him; he sets it as the second rung under the middle torch.
const earth = function* (c) {
  yield* waitFlag(c, 'f_mid');
  yield* bound(c, 19);
  yield* bound(c, 15);
  yield* waitFlag(c, 'f_down');
  yield* bound(c, 18);
  yield* clearToFloor(c, -1);
  // the stone lies to his right: push it under the middle torch
  yield* until(c, () => c.me.x + 26 >= 30 * TILE + 1, IN_RIGHT, 900, 'the stone under the middle torch');
  yield* go(c, 28.6, { noHop: true });
  yield* hopOnto(c, 30, 28.6);
  c.flag('pedestal_mid');
  yield* until(c, () => lit(c, 'torch_mid'), 0, 900, 'the middle torch');
  yield* wait(c, 30);
  yield* down(c, 27);
  yield* go(c, 8);
  c.flag('e_at_8');
  yield* until(c, () => lit(c, 'torch_top'), 0, 1500, 'the top torch');
  yield* wait(c, 60);
  yield* go(c, 24);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      water: 'Holds the top hatch from her seat in the water until the top torch is lit.',
      air: 'Drops to the middle storey and holds its hatch with the turbine there.',
      earth: 'Goes to the bottom and sets the stone as the second rung under each torch.',
      fire: 'Goes to the bottom and lights both torches from two pairs of shoulders.',
    },
  },
};
