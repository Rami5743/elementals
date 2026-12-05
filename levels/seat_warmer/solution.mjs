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

/**
 * Walk to tile x, jumping over any one-tile basin that would kill me (and, like `go`, hopping over
 * partners in the way). Partners sitting in a basin are hopped over too.
 */
function* walk(c, x, max = 2400) {
  const goal = x * TILE + TILE / 2;
  let hold = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 3 && c.me.grounded === 1) { yield 0; return; }
    const dir = d > 0 ? 1 : -1;
    const bits = dir > 0 ? IN_RIGHT : IN_LEFT;
    if (c.me.grounded === 1 && hold <= 0) {
      const lead = dir > 0 ? c.me.x + 24 + 10 : c.me.x - 10;
      const ahead = Math.floor(lead / TILE);
      const here = Math.floor(c.cx / TILE);
      if (ahead !== here && deadly(c, ahead)) hold = 14;
      // a partner right in front: hop over
      for (const p of c.state.players) {
        if (p === c.me) continue;
        const pc = p.x + 11;
        if (Math.abs(p.y - c.me.y) < 8 && dir * (pc - c.cx) > 0 && dir * (pc - c.cx) < 30 && Math.abs(d) > 20) hold = 14;
      }
    }
    if (hold > 0) { hold--; yield bits | IN_JUMP; continue; }
    if (!c.me.grounded) { yield Math.abs(d) < 3 ? 0 : bits; continue; }
    yield Math.abs(d) < 3 ? 0 : bits;
  }
  throw new Error(`${c.me.element} could not walk to ${x} (at ${c.tx.toFixed(2)})`);
}

const open = (c, id, px = 120) => c.ent(id).s.open >= px;
const frozen = (c, id) => c.ent(id).s.on === 1;
const past = (c, el, x) => c.player(el).x > x * TILE + 4;

function* water(c) {
  yield* walk(c, 5); // sit in her own pool, the near seat
  c.flag('water_seated');
  yield* waitFlag(c, 'air_across');
  yield* walk(c, 2); // to the freeze pad: the door shuts behind Air
  yield* until(c, () => frozen(c, 'pool_a') && frozen(c, 'pool_b'), 0, 300, 'pools to freeze');
  c.flag('frozen');
  yield* until(c, () => past(c, 'fire', 14), 0, 3000, 'Fire through gate 1');
  yield* walk(c, 34);
  c.flag('water_home');
}

function* earth(c) {
  yield* walk(c, 8); // the near mud seat
  c.flag('earth_seated');
  yield* waitFlag(c, 'fire_seated');
  yield* waitFlag(c, 'air_seated');
  yield* until(c, () => open(c, 'gate1'), 0, 600, 'gate1 open');
  yield* walk(c, 21); // the far mud seat
  c.flag('earth_far');
  yield* until(c, () => past(c, 'air', 30), 0, 3000, 'Air home');
  yield* walk(c, 33);
}

function* fire(c) {
  yield* waitFlag(c, 'frozen');
  yield* walk(c, 5); // onto the frozen near pool: anybody can sit on ice
  c.flag('fire_seated');
  yield* waitFlag(c, 'earth_far');
  yield* until(c, () => open(c, 'gate1'), 0, 600, 'gate1 open');
  yield* walk(c, 36);
  c.flag('fire_home');
}

function* air(c) {
  yield* waitFlag(c, 'water_seated');
  yield* waitFlag(c, 'earth_seated');
  yield* until(c, () => open(c, 'gate1'), 0, 600, 'gate1 open');
  yield* walk(c, 17);
  c.flag('air_across');
  yield* waitFlag(c, 'frozen');
  yield* walk(c, 18); // onto the frozen far pool
  c.flag('air_seated');
  yield* until(c, () => past(c, 'water', 22), 0, 3000, 'Water past the far seats');
  yield* walk(c, 35);
}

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
      fire: 'Sits on the frozen near pool so Earth can leave.',
      water: 'Freezes both pools from the pad and crosses last, on the thaw.',
      earth: 'Holds the mud seat on both sides of the gate.',
      air: 'Goes first and sits on the frozen far pool.',
    },
  },
};
