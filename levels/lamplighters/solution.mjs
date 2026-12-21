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
  yield* bound(c, 2);
  yield* jump(c, 0); // gem over the way to the seat
  yield* go(c, 1);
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
  yield* bound(c, 26);
  yield* jump(c, 0); // gem under the middle storey's roof: only Air's jump reaches it
  yield* bound(c, 30);
  c.flag('a_vane');
  yield* until(c, () => lit(c, 'torch_mid'), 0, 6000, 'the middle torch');
  yield* bound(c, 19);
  yield* clearToFloor(c, -1);
  yield* go(c, 12);
  yield* waitFlag(c, 'e_at_8');
  yield* hopOnto(c, 7, 8.6);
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
  yield* jump(c, 0); // gem
  c.flag('f_down');
  yield* waitFlag(c, 'pedestal_mid');
  yield* go(c, 27);
  yield* hopOnto(c, 30, 28.7);
  for (let i = 0; i < 6 && !lit(c, 'torch_mid'); i++) { yield* jump(c, 0); yield* wait(c, 4); }
  if (!lit(c, 'torch_mid')) throw new Error('fire did not light the middle torch');
  // step down to the right, onto the raised end of the floor, out of everyone's way
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * TILE && c.tx >= 31.6, IN_RIGHT, 120, 'the raised east end');
  yield* waitFlag(c, 'a_on_e');
  yield* go(c, 11);
  yield* hopOnto(c, 7, 8.7);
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
  yield* go(c, 7);
  c.flag('e_at_8');
  yield* until(c, () => lit(c, 'torch_top'), 0, 1500, 'the top torch');
  yield* wait(c, 60);
  yield* jump(c, -1, { steerUntil: 5 }); // up onto the raised west end...
  yield* go(c, 5, { noHop: true });
  yield* jump(c, 0); // ...and the gem above it
  yield* go(c, 24);
};

// ---------------------------------------------------------------- shortcuts that must fail
/** Stand under a torch on whatever is there and jump, over and over. */
function* jumpAtTorch(c, x, times = 25) {
  for (let i = 0; i < times; i++) { yield* jump(c, 0); yield* wait(c, 6); }
}
/** Drop from the top storey to the bottom, stepping out of the stone's way in between. */
function* dropAll(c, aside) {
  yield* until(c, () => open(c, 'hatch_top') && stoneOn(c, MID), 0, 6000, 'the top hatch');
  yield* bound(c, 20);
  yield* bound(c, aside);
  yield* until(c, () => open(c, 'hatch_mid') && stoneOn(c, BOT), 0, 6000, 'the middle hatch');
  yield* bound(c, aside < 19 ? 18 : 20);
  yield* clearToFloor(c, aside < 19 ? -1 : 1);
}

// 1. The roster the plates suggest: Earth holds the top hatch from the heavy plate up there, Air the
//    middle one. Fire and Water reach the bottom, and nobody there can move the stone.
const natural = {
  earth: function* (c) { yield* go(c, 31); c.flag('n_e'); yield* wait(c, 6000); },
  air: function* (c) {
    yield* waitFlag(c, 'n_e');
    yield* until(c, () => open(c, 'hatch_top') && stoneOn(c, MID), 0, 6000, 'the top hatch');
    yield* bound(c, 19.6);
    yield* bound(c, 30);
    yield* wait(c, 6000);
  },
  water: function* (c) {
    yield* waitFlag(c, 'n_e');
    yield* dropAll(c, 24);
    yield* go(c, 28);
    c.flag('n_w30');
    yield* wait(c, 6000);
  },
  fire: function* (c) {
    yield* wait(c, 90);
    yield* dropAll(c, 23);
    yield* waitFlag(c, 'n_w30');
    yield* hopOnto(c, 28, c.tx > 28 ? 29.6 : 26.6);
    yield* jumpAtTorch(c, 30);
    yield* down(c, 25);
    yield* go(c, 19);
    yield* until(c, () => c.bottom < BOT, IN_JUMP, 60, 'onto the stone'); // try the stone too
    yield* jumpAtTorch(c, 19, 10);
  },
};

// 2. The right roster, but Earth leaves the stone where it fell: Fire tries the torch from his head.
const oneHead = {
  water: water,
  air: air,
  fire: function* (c) {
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
    yield* waitFlag(c, 'oh_e');
    yield* hopOnto(c, 7, 8.7);
    yield* jumpAtTorch(c, 8, 40);
  },
  earth: function* (c) {
    yield* waitFlag(c, 'f_mid');
    yield* bound(c, 19);
    yield* bound(c, 15);
    yield* waitFlag(c, 'f_down');
    yield* bound(c, 18);
    yield* clearToFloor(c, -1);
    yield* go(c, 7);
    c.flag('oh_e');
    yield* wait(c, 6000);
  },
};

// 3. Earth pushes the stone off the top hatch into Water's seat, so it holds the hatch for her
//    and everybody can come down. The bump beside the hatch stops it.
const stoneSeat = {
  earth: function* (c) {
    yield* waitFlag(c, 'ss_clear');
    yield* bound(c, 21); // up onto the bump beside the hatch
    // walk off its left edge into the gap between the bump and the stone
    yield* until(c, () => c.me.grounded === 1 && c.bottom === TOP && c.me.x < 21 * TILE, IN_LEFT, 120, 'the gap right of the stone');
    yield* until(c, () => c.tx <= 2.6 || c.state.tick > 700, IN_LEFT, 800, 'the seat');
    if (stone(c).x > 2 * TILE) throw new Error(`the stone is boxed in between the bumps at x=${(stone(c).x / TILE).toFixed(1)}, far from the seat`);
    c.flag('ss');
    yield* dropAll(c, 15);
  },
  water: function* (c) { yield* go(c, 33); c.flag('ss_clear'); yield* waitFlag(c, 'ss'); yield* dropAll(c, 24); },
  air: function* (c) { yield* go(c, 29.4); yield* waitFlag(c, 'ss'); yield* dropAll(c, 25); },
  fire: function* (c) { yield* go(c, 32); yield* waitFlag(c, 'ss'); yield* dropAll(c, 23); },
};

// 4. Water holds the top hatch, but Earth takes the middle scale: Fire and Air reach the bottom,
//    and again nobody there can move the stone. Fire tries from Air's head and from the stone.
const earthScale = {
  water: function* (c) { yield* bound(c, 2); yield* go(c, 1); yield* wait(c, 6000); },
  earth: function* (c) {
    yield* until(c, () => open(c, 'hatch_top') && stoneOn(c, MID), 0, 6000, 'the top hatch');
    yield* bound(c, 20);
    yield* bound(c, 13);
    yield* go(c, 12);
    yield* jump(c, -1, { steerUntil: 10 });
    yield* go(c, 10, { noHop: true });
    yield* wait(c, 6000);
  },
  air: function* (c) {
    yield* wait(c, 120);
    yield* dropAll(c, 24);
    yield* go(c, 28);
    c.flag('es_a');
    yield* wait(c, 6000);
  },
  fire: function* (c) {
    yield* wait(c, 200);
    yield* dropAll(c, 23);
    yield* waitFlag(c, 'es_a');
    yield* hopOnto(c, 28, c.tx > 28 ? 29.6 : 26.6);
    yield* jumpAtTorch(c, 28, 30);
    yield* down(c, 25);
    yield* go(c, 19);
    yield* until(c, () => c.bottom < BOT, IN_JUMP, 60, 'onto the stone');
    yield* jumpAtTorch(c, 19, 10);
  },
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'The roster the plates suggest: Earth holds the top hatch, Air the middle one', scripts: natural },
        { name: 'Earth holds the middle scale while Water holds the top', scripts: earthScale },
        { name: 'Fire tries a torch from Earth\'s head without the stone', scripts: oneHead },
        { name: 'Earth pushes the stone into Water\'s seat to hold the top hatch', scripts: stoneSeat },
      ],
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

/** Pieces shared with recovery.mjs. */
export const parts = { bound, hopOnto, down, clearToFloor, stone, open, lit, stoneOn, TOP, MID, BOT };
