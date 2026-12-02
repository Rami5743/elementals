// Buffer Stop: the belt drives the stone to the end of the line unless somebody is standing there.
// Fire works the belt from two lofts; Water is the buffer stop, first at the east end of the
// tunnel (opening hatch A under Fire's first loft), then at the west end (opening hatch B, Fire's
// way home).
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, interact, until, wait, waitFlag } from '../../kit.mjs';

const stoneX = (c) => c.ent('stone').s.x / TILE; // tile column of the stone's left edge

/** Water climbs out of the tunnel through the manhole at column `col`, stepping off towards `dir`. */
function* climbOut(c, col, dir) {
  const goal = col * TILE + TILE / 2;
  for (let t = 0; Math.abs(c.cx - goal) >= 6; t++) {
    if (t > 300) throw new Error(`water could not line up under manhole ${col} (at ${c.tx.toFixed(2)})`);
    yield c.cx < goal ? IN_RIGHT : IN_LEFT;
  }
  for (let t = 0; t < 14; t++) yield IN_JUMP;
  yield* until(c, () => c.bottom <= 17 * TILE && c.me.grounded === 1, dir, 200, 'water to climb out of the manhole');
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // 1. Drive the stone west, away from the end where it is wanted, so Water can get behind it.
  yield* go(c, 35);
  yield* interact(c);
  c.flag('west');
  // 2. Water is at the east wall: drive the stone back east, onto her.
  yield* waitFlag(c, 'buffered-east');
  yield* interact(c);
  yield* until(c, () => c.ent('hatch_a').s.d >= 30, 0, 900, 'hatch A to slide open');
  // 3. Down through hatch A into the second loft. The first lever stays off.
  yield* go(c, 22);
  yield* until(c, () => c.bottom === 10 * TILE && c.me.grounded === 1, 0, 300, 'fire to land in loft 2');
  yield* go(c, 17); // gem
  yield* go(c, 13);
  // 4. Lever 2 on: the stone runs west and lets Water out (hatch A shuts behind Fire).
  yield* interact(c);
  c.flag('freed');
  // 5. Water is out: drive the stone east again, clear of the west manhole.
  yield* waitFlag(c, 'out');
  yield* interact(c);
  // 6. Water is at the west end: the stone comes west and stops against her.
  yield* waitFlag(c, 'buffered-west');
  yield* interact(c);
  yield* until(c, () => c.ent('hatch_b').s.d >= 30, 0, 900, 'hatch B to slide open');
  yield* go(c, 28);
  yield* until(c, () => c.bottom === 13 * TILE && c.me.grounded === 1, 0, 300, 'fire to drop home');
  yield* go(c, 27);
  c.flag('fire-home');
  yield* until(c, () => false, 0, 1e9, 'the end');
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'west');
  yield* until(c, () => stoneX(c) < 16, 0, 900, 'the stone to pass the manhole');
  // Down the manhole and east to the end of the line, against the belt.
  yield* go(c, 18);
  yield* until(c, () => c.bottom === 19 * TILE, 0, 120, 'water to land in the tunnel');
  yield* until(c, () => c.tx >= 34.3, IN_RIGHT, 900, 'water to reach the east wall');
  c.flag('buffered-east');
  // Stand there. The stone comes back and stops against her.
  yield* until(c, () => c.has('freed'), IN_RIGHT, 3000, 'Fire to free her');
  yield* until(c, () => stoneX(c) < 16, IN_RIGHT, 900, 'the stone to clear the manhole');
  yield* climbOut(c, 18, IN_LEFT);
  c.flag('out');
  // Fire sends the stone east again; down the west manhole behind it.
  yield* go(c, 6);
  yield* until(c, () => stoneX(c) > 8, 0, 900, 'the stone to leave the west end');
  // over the west manhole (column 3) and down it; the belt runs east under her, so lean west
  for (let t = 0; !(c.bottom === 19 * TILE && c.me.grounded === 1); t++) {
    if (t > 300) throw new Error(`water could not drop in at the west end (at ${c.tx.toFixed(2)})`);
    yield c.bottom > 17 * TILE || c.cx > 3.5 * TILE + 3 ? IN_LEFT : 0;
  }
  c.flag('buffered-west');
  yield* until(c, () => c.has('fire-home'), IN_LEFT, 3000, 'Fire to get home');
  yield* climbOut(c, 3, IN_LEFT);
  yield* go(c, 2);
  yield* until(c, () => false, 0, 1e9, 'the end');
};

// ---- Shortcuts that must fail ----

/** Fire sends the bare stone east and waits on hatch A for it to pass the plates: a transit
 *  presses both east plates together for about 13 ticks, and the hatch slides 0.4 px a tick. */
const fireRidesTheTransitA = function* (c) {
  for (let round = 0; round < 3; round++) {
    yield* go(c, 35);
    yield* interact(c); // on: west
    yield* until(c, () => stoneX(c) < 5, 0, 900, 'the stone to reach the west end');
    yield* interact(c); // off: east, past both east plates
    yield* go(c, 22);
    yield* until(c, () => stoneX(c) > 33.9, 0, 900, 'the stone to reach the east wall');
    yield* wait(c, 60);
  }
  yield* until(c, () => c.bottom >= 10 * TILE, 0, 300, 'fire to fall through hatch A with no buffer');
  yield* go(c, 13);
};

/** Water stays in the hall and never goes near the tunnel. */
const waterIdles = function* (c) {
  yield* go(c, 30);
  yield* until(c, () => false, 0, 1e9, 'nothing');
};

/** Fire gets into loft 2 honestly, frees Water, then tries hatch B on a bare transit west. */
const fireRidesTheTransitB = function* (c) {
  yield* go(c, 35);
  yield* interact(c);
  c.flag('west');
  yield* waitFlag(c, 'buffered-east');
  yield* interact(c);
  yield* until(c, () => c.ent('hatch_a').s.d >= 30, 0, 900, 'hatch A to slide open');
  yield* go(c, 22);
  yield* until(c, () => c.bottom === 10 * TILE && c.me.grounded === 1, 0, 300, 'fire to land in loft 2');
  yield* go(c, 17);
  yield* go(c, 13);
  yield* interact(c); // on: west, Water is let out
  c.flag('freed');
  yield* waitFlag(c, 'out');
  for (let round = 0; round < 3; round++) {
    yield* go(c, 13);
    yield* interact(c); // off: east
    yield* until(c, () => stoneX(c) > 33.9, 0, 900, 'the stone to reach the east wall');
    yield* interact(c); // on: west, past both west plates
    yield* go(c, 28);
    yield* until(c, () => stoneX(c) < 3.2, 0, 900, 'the stone to reach the west wall');
    yield* wait(c, 60);
  }
  yield* until(c, () => c.bottom >= 13 * TILE, 0, 300, 'fire to fall through hatch B with no buffer');
  yield* go(c, 27);
};

/** Water does the east end honestly, then goes home and stays there instead of buffering west. */
const waterSkipsTheWest = function* (c) {
  yield* waitFlag(c, 'west');
  yield* until(c, () => stoneX(c) < 16, 0, 900, 'the stone to pass the manhole');
  yield* go(c, 18);
  yield* until(c, () => c.bottom === 19 * TILE, 0, 120, 'water to land in the tunnel');
  yield* until(c, () => c.tx >= 34.3, IN_RIGHT, 900, 'water to reach the east wall');
  c.flag('buffered-east');
  yield* until(c, () => c.has('freed'), IN_RIGHT, 3000, 'Fire to free her');
  yield* until(c, () => stoneX(c) < 16, IN_RIGHT, 900, 'the stone to clear the manhole');
  yield* climbOut(c, 18, IN_LEFT);
  c.flag('out');
  yield* go(c, 8);
  yield* until(c, () => false, 0, 1e9, 'nothing');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [
        { name: 'Fire drops through hatch A as the bare stone passes the east plates', scripts: { fire: fireRidesTheTransitA, water: waterIdles }, maxTicks: 6000 },
        { name: 'Fire drops through hatch B as the bare stone passes the west plates', scripts: { fire: fireRidesTheTransitB, water: waterSkipsTheWest }, maxTicks: 6000 },
      ],
    },
  ],
  roles: {
    'fire,water': {
      fire: 'Works the belt from two lofts, driving the stone away from each end and back onto Water.',
      water: 'The buffer stop: stands at the end of the line so the stone parks one body short, first at the east end, then at the west.',
    },
  },
};
