// Seat Warmer. Doors that count "seats": plates over one-tile basins of an element's own liquid.
// Only the owner can sit in their liquid, except over Water's pools: while her pad keeps them
// frozen, anybody can sit there. Scripts are plain per-player generators, sequenced with flags.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, until, wait, waitFlag } from '../../kit.mjs';

const FLOOR_ROW = 16;
const OWNER = { L: 'fire', W: 'water', M: 'earth', V: 'air' };

/** Is the tile column `x` (on the floor row) deadly for me right now? */
function deadly(c, x) {
  const row = c.world.level ? c.world.level.tiles[FLOOR_ROW] : null;
  const ch = row ? row[x] : '#';
  if (!OWNER[ch] || OWNER[ch] === c.me.element) return false;
  if (ch === 'W') {
    for (const e of c.world.level.entities) {
      if (e.type === 'pool' && x >= e.x && x < e.x + (e.w || 1) && c.ent(e.id).s.on) return false;
    }
  }
  return true;
}

const WIDTH = { fire: 22, water: 22, earth: 26, air: 20 };

/** The column of the first partner standing at my height whose body is in column `x`, if any. */
function partnerIn(c, x) {
  for (const p of c.state.players) {
    if (p === c.me) continue;
    const pc = p.x + WIDTH[p.element] / 2;
    if (Math.floor(pc / TILE) === x && Math.abs(p.y + 30 - c.bottom) < 40) return true;
  }
  return false;
}

/**
 * Walk to tile x. A basin that would kill me, and any partner in the way (standing on a bank or
 * sitting in a basin), is cleared with a jump steered to land on the first tile beyond it.
 */
function* walk(c, x, max = 2400) {
  const goal = x * TILE + TILE / 2;
  const w = WIDTH[c.me.element];
  let target = null, held = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (target === null && Math.abs(d) < 3 && c.me.grounded === 1) { yield 0; return; }
    const dir = d > 0 ? 1 : -1;
    if (c.me.grounded === 1 && target !== null && held > 4) { target = null; held = 0; }
    if (target !== null) {
      held++;
      const dt = target - c.cx;
      yield (held <= 14 ? IN_JUMP : 0) | (Math.abs(dt) < 3 ? 0 : dt > 0 ? IN_RIGHT : IN_LEFT);
      continue;
    }
    if (c.me.grounded === 1) {
      const lead = dir > 0 ? c.me.x + w : c.me.x;
      const next = Math.floor(lead / TILE) + (dir > 0 ? 1 : -1) * 0;
      const nx = dir > 0 ? Math.floor((lead + 6) / TILE) : Math.floor((lead - 6) / TILE);
      const here = Math.floor(c.cx / TILE);
      if (nx !== here && (dir > 0 ? nx * TILE - lead : lead - (nx + 1) * TILE) <= 6) {
        const blocked = deadly(c, nx) || partnerIn(c, nx);
        const isGoal = nx === x && !partnerIn(c, nx) && !deadly(c, nx);
        if (blocked && !isGoal) {
          target = (nx + dir) * TILE + TILE / 2;
          if (dir * (goal - target) < 0 && !deadly(c, x)) target = goal;
          held = 0;
          yield (dir > 0 ? IN_RIGHT : IN_LEFT) | IN_JUMP;
          held = 1;
          continue;
        }
      }
    }
    yield Math.abs(d) < 3 ? 0 : dir > 0 ? IN_RIGHT : IN_LEFT;
  }
  throw new Error(`${c.me.element} could not walk to ${x} (at ${c.tx.toFixed(2)})`);
}

const open = (c, id, px = 120) => c.ent(id).s.open >= px;
const frozen = (c, id) => c.ent(id).s.on === 1;
const past = (c, el, x) => c.player(el).x > x * TILE + 4;

// Map columns (must match level.json).
const X = {
  padA: 1, p1: 3, m1: 6, gate1: 11, // room A: pad, near pool, near mud, gate 1
  p2: 13, m2: 16, l3: 19, m3: 22, gate2: 27, // room B: far pool + far mud of gate 1, lava + mud of gate 2
  padC: 28, c1: 30, c2: 33, // room C: pad and the two far pools of gate 2
  exFire: 35, exAir: 36, exWater: 37, exEarth: 38, waterGem: 34,
};

/** A hop straight up and back down (for a gem overhead). */
function* hopUp(c, hold = 6) {
  for (let t = 0; t < 60 && !(t > 4 && c.me.grounded); t++) yield t < hold ? IN_JUMP : 0;
}

function* water(c) {
  // Gate 1: Water sits her own near pool so that she and Earth open the gate for Air.
  yield* walk(c, X.p1);
  c.flag('water_seated');
  yield* waitFlag(c, 'air_across');
  yield* walk(c, X.padA); // to pad A: the gate shuts behind Air, and both gate-1 pools freeze
  yield* until(c, () => frozen(c, 'pool_a') && frozen(c, 'pool_b'), 0, 300, 'pools to freeze');
  c.flag('frozen_a');
  yield* until(c, () => past(c, 'fire', X.gate1), 0, 3000, 'Fire through gate 1');
  // Off the pad: the ice holds for 15 s. She is the last through gate 1, on the thaw.
  yield* walk(c, X.gate1 + 1);
  c.flag('water_through1');
  // Gate 2: first through, to pad C, where her two far pools become seats for the others.
  yield* until(c, () => open(c, 'gate2'), 0, 1200, 'gate2 open');
  yield* walk(c, X.padC);
  yield* until(c, () => frozen(c, 'pool_c1') && frozen(c, 'pool_c2'), 0, 300, 'far pools to freeze');
  c.flag('frozen_c');
  yield* until(c, () => past(c, 'earth', X.gate2), 0, 3000, 'Earth through gate 2');
  yield* walk(c, X.waterGem);
  yield* hopUp(c, 10); // gem over the bank past the pools
  yield* walk(c, X.exWater);
}

function* earth(c) {
  yield* walk(c, X.m1); // the near mud seat of gate 1
  c.flag('earth_seated');
  yield* waitFlag(c, 'frozen_a');
  yield* walk(c, X.p1); // gem: it lies on Water's near pool, so only the ice lets Earth stand there
  yield* walk(c, X.m1);
  c.flag('earth_gem');
  yield* waitFlag(c, 'fire_seated');
  yield* waitFlag(c, 'air_seated');
  yield* until(c, () => open(c, 'gate1'), 0, 600, 'gate1 open');
  yield* walk(c, X.m2); // the far mud seat of gate 1
  c.flag('earth_far');
  yield* waitFlag(c, 'water_through1');
  yield* walk(c, X.m3); // the near mud seat of gate 2 (gate 1 may shut now: everyone is through)
  c.flag('earth_seated2');
  yield* waitFlag(c, 'fire_far');
  yield* until(c, () => open(c, 'gate2'), 0, 600, 'gate2 open');
  yield* walk(c, X.exEarth);
}

function* fire(c) {
  yield* waitFlag(c, 'earth_gem');
  yield* walk(c, X.p1); // onto the frozen near pool: anybody can sit on ice
  c.flag('fire_seated');
  yield* waitFlag(c, 'earth_far');
  yield* until(c, () => open(c, 'gate1'), 0, 600, 'gate1 open');
  yield* walk(c, X.l3); // the near lava seat of gate 2
  c.flag('fire_seated2');
  yield* waitFlag(c, 'air_far');
  yield* until(c, () => open(c, 'gate2'), 0, 600, 'gate2 open');
  yield* walk(c, X.c2); // the second frozen far pool
  c.flag('fire_far');
  yield* waitFlag(c, 'air_home');
  yield* walk(c, X.c1); // gem: on Air's seat, so only once Air has got up and while the ice holds
  yield* walk(c, X.exFire);
}

function* air(c) {
  yield* waitFlag(c, 'water_seated');
  yield* waitFlag(c, 'earth_seated');
  yield* until(c, () => open(c, 'gate1'), 0, 600, 'gate1 open');
  yield* walk(c, X.gate1 + 1);
  c.flag('air_across');
  yield* waitFlag(c, 'frozen_a');
  yield* walk(c, X.p2); // onto the frozen far pool of gate 1
  yield* hopUp(c); // the gem just over her head
  yield* walk(c, X.p2);
  c.flag('air_seated');
  yield* waitFlag(c, 'water_through1');
  yield* waitFlag(c, 'frozen_c');
  yield* until(c, () => open(c, 'gate2'), 0, 600, 'gate2 open');
  yield* walk(c, X.c1); // the first frozen far pool of gate 2
  c.flag('air_far');
  yield* until(c, () => past(c, 'earth', X.exFire) && past(c, 'water', X.exFire), 0, 3000, 'Earth and Water home');
  yield* walk(c, X.exAir);
  c.flag('air_home');
}

// --- Shortcuts that must fail ---------------------------------------------------------------

/** Gate 1 by owners alone: Water and Earth hold the near seats, Fire and Air cross, then Earth runs for it. */
const sc1 = {
  water: function* (c) { yield* walk(c, X.p1); c.flag('w'); yield* waitFlag(c, 'across'); yield* walk(c, X.gate1 + 1, 1200); },
  earth: function* (c) { yield* walk(c, X.m1); c.flag('e'); yield* waitFlag(c, 'across'); yield* walk(c, X.m2, 1200); },
  fire: function* (c) { yield* waitFlag(c, 'w'); yield* waitFlag(c, 'e'); yield* until(c, () => open(c, 'gate1'), 0, 600, 'gate1'); yield* walk(c, X.gate1 + 1); },
  air: function* (c) { yield* waitFlag(c, 'w'); yield* waitFlag(c, 'e'); yield* until(c, () => open(c, 'gate1'), 0, 600, 'gate1'); yield* walk(c, X.p2 + 1); c.flag('across'); },
};

/**
 * Gate 2 without pad C: gate 1 as intended, then Water sits in her own (thawed) far pool instead
 * of freezing both; Fire crosses, and Earth leaves her seat and runs for the closing gate.
 */
const sc2 = {
  water: function* (c) {
    yield* walk(c, X.p1); c.flag('water_seated'); yield* waitFlag(c, 'air_across'); yield* walk(c, X.padA);
    yield* until(c, () => frozen(c, 'pool_a') && frozen(c, 'pool_b'), 0, 300, 'freeze'); c.flag('frozen_a');
    yield* until(c, () => past(c, 'fire', X.gate1), 0, 3000, 'fire'); yield* walk(c, X.gate1 + 1); c.flag('water_through1');
    yield* until(c, () => open(c, 'gate2'), 0, 1200, 'gate2'); yield* walk(c, X.c1); c.flag('water_far');
  },
  earth: function* (c) {
    yield* walk(c, X.m1); c.flag('earth_seated'); yield* waitFlag(c, 'fire_seated'); yield* waitFlag(c, 'air_seated');
    yield* until(c, () => open(c, 'gate1'), 0, 600, 'gate1'); yield* walk(c, X.m2); c.flag('earth_far');
    yield* waitFlag(c, 'water_through1'); yield* walk(c, X.m3); yield* waitFlag(c, 'fire_far'); yield* walk(c, X.exEarth, 1200);
  },
  fire: function* (c) {
    yield* waitFlag(c, 'frozen_a'); yield* walk(c, X.p1); c.flag('fire_seated'); yield* waitFlag(c, 'earth_far');
    yield* until(c, () => open(c, 'gate1'), 0, 600, 'gate1'); yield* walk(c, X.l3); yield* waitFlag(c, 'water_far');
    yield* walk(c, X.c1 + 1); c.flag('fire_far');
  },
  air: function* (c) {
    yield* waitFlag(c, 'water_seated'); yield* until(c, () => open(c, 'gate1'), 0, 600, 'gate1'); yield* walk(c, X.gate1 + 1);
    c.flag('air_across'); yield* waitFlag(c, 'frozen_a'); yield* walk(c, X.p2); c.flag('air_seated');
    yield* waitFlag(c, 'water_far'); yield* walk(c, X.exAir, 1200);
  },
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'gate 1 by owners alone: Water and Earth hold, the others cross, then Earth runs for the closing gate', scripts: sc1, maxTicks: 3000 },
        { name: 'gate 2 without pad C: Water sits her own far pool, Fire crosses, Earth runs for the closing gate', scripts: sc2, maxTicks: 4000 },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Sits on the frozen near pool of gate 1 so Earth can leave; holds the lava seat of gate 2, then sits on a frozen far pool.',
      water: 'Gate 1: freezes her pools from the near side and crosses last, on the thaw. Gate 2: crosses first and freezes her far pools.',
      earth: 'Holds the mud seats: both sides of gate 1 and the near side of gate 2, and is last through gate 2.',
      air: 'First through gate 1, sits on its frozen far pool; first of the dry-footed through gate 2, onto a frozen pool.',
    },
  },
};
