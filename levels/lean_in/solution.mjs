// Lean In: solution for Fire + Earth + Air.
// Earth holds the first door up from its heavy plate while Fire and Air drop through. Fire climbs to
// his lava ledge beside the first door's slot and leans into it (that also raises the second door);
// Air climbs to her mist ledge beside the second door's slot and leans into that. Earth lets go: the
// first door comes down onto Fire's head and stops there, so the doorway under it stays open, and
// Earth drops through and on through the second door. Fire leaves his ledge: the second door comes
// down onto Air's head and stops, Fire drops through under her, and Air steps into the slot last.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, drop, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const ROW = (c) => c.bottom / TILE;                         // the row of the floor the player stands on
export const up = (c, id, px = 160) => c.ent(id).s.open >= px;
const inMiddle = (c, e) => c.player(e).y > 11 * TILE && c.player(e).x > 11 * TILE && c.player(e).x < 28 * TILE;
const inEast = (c, e) => c.player(e).y > 14 * TILE && c.player(e).x > 28 * TILE;

/** Walk off the west floor into the first door's slot and drop into the middle hall. */
export function* dropThroughFirst(c) {
  yield* go(c, 10.3);
  yield* until(c, () => ROW(c) === 15 && c.me.grounded === 1, IN_RIGHT, 200, 'the middle hall under the first slot');
}
/** Walk east along the middle hall and drop through the second door's slot into the east room. */
export function* dropThroughSecond(c) {
  yield* go(c, 27.2);
  yield* until(c, () => ROW(c) === 19 && c.me.grounded === 1, IN_RIGHT, 200, 'the east room');
}
/** From the middle hall floor up the one-way stairs onto row 11 ('=' at 17-18 when west, 21-22 when east). */
export function* climbStairs(c, west) {
  yield* go(c, west ? 19.4 : 20.6);
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1 && ROW(c) === 13, 0, 120, 'the low step');
  yield* jump(c, west ? -1 : 1, { steerUntil: west ? 18 : 22 });
  yield* until(c, () => c.me.grounded === 1 && ROW(c) === 11, 0, 120, 'the high step');
}
/** Walk toward a slot along a ledge and stop with the body overhanging it (centre between lo and hi). */
export function* lean(c, dir, stopAt) {
  const bits = dir < 0 ? IN_LEFT : IN_RIGHT;
  yield* until(c, () => (dir < 0 ? c.cx <= stopAt * TILE : c.cx >= stopAt * TILE), bits, 400, `leaning at ${stopAt}`);
  yield* wait(c, 6);
}
/** Down from a row-11 ledge to the hall floor by the one-way stairs. */
export function* downStairs(c) {
  yield* go(c, c.tx < 20 ? 18 : 21.5);
  for (let i = 0; i < 3 && ROW(c) !== 15; i++) {
    yield* drop(c);
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on the stairs');
  }
  if (ROW(c) !== 15) throw new Error(`${c.me.element} not down in the hall (row ${ROW(c)})`);
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 3);                                          // onto the heavy plate: the first door rises
  c.flag('k1');
  yield* until(c, () => c.has('fireLeans') && c.has('airLeans'), 0, 4000, 'both leaning');
  yield* dropThroughFirst(c);                               // the door is resting on Fire's head
  yield* dropThroughSecond(c);                              // the second door is up while Fire stands on his ledge
  c.flag('earthEast');
  yield* go(c, 35);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* until(c, () => c.has('airThrough'), 0, 900, 'Air through');
  yield* dropThroughFirst(c);
  yield* climbStairs(c, true);
  yield* go(c, 14);
  yield* lean(c, -1, 12.12);                                // centre over the lava lip, leaning into the slot
  c.flag('fireLeans');
  yield* until(c, () => c.has('earthEast') && c.has('airLeans'), 0, 4000, 'Earth through and Air leaning');
  yield* go(c, 16.5);                                       // off the ledge: the first door shuts, the second comes down onto Air
  yield* downStairs(c);
  yield* dropThroughSecond(c);
  c.flag('fireEast');
  yield* go(c, 33);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* until(c, () => up(c, 'p1'), 0, 600, 'the first door');
  yield* dropThroughFirst(c);
  yield* go(c, 24);
  c.flag('airThrough');
  yield* until(c, () => c.player('fire').y < 11 * TILE, 0, 900, 'Fire up the stairs');
  yield* climbStairs(c, false);
  yield* go(c, 25);
  yield* until(c, () => up(c, 'p2', 140), 0, 2000, 'the second door up');
  yield* lean(c, 1, 27.9);
  c.flag('airLeans');
  yield* until(c, () => c.has('fireEast'), 0, 4000, 'Fire through');
  yield* until(c, () => ROW(c) === 19 && c.me.grounded === 1, IN_RIGHT, 300, 'the east room');
  yield* go(c, 37);
};

// ---- Shortcuts that must fail -------------------------------------------------------------
/** Earth on the plate while both partners drop through, then a run for the closing door. */
const earthRuns = function* (c) {
  yield* go(c, 3);
  yield* until(c, () => c.player('air').y > 13 * TILE && c.player('fire').y > 13 * TILE, 0, 900, 'both through');
  yield* until(c, () => c.me.y > 13 * TILE, IN_RIGHT, 400, 'the first slot before the door shuts');
};
const fireDropsAndWaits = function* (c) {
  yield* until(c, () => c.has('airThrough'), 0, 900, 'Air through');
  yield* dropThroughFirst(c);
  yield* go(c, 16);
};
const airDropsAndWaits = function* (c) {
  yield* until(c, () => up(c, 'p1'), 0, 600, 'the first door');
  yield* dropThroughFirst(c);
  yield* go(c, 24);
  c.flag('airThrough');
};

/** A doorstop on the west floor: Fire stands at the edge of the slot, Earth right behind him, and
 *  they walk on together so Earth is under the door the moment Fire drops out from under it. */
const fireDoorstop = function* (c) {
  yield* until(c, () => c.has('airThrough'), 0, 900, 'Air through');
  yield* go(c, 10.2);
  yield* lean(c, 1, 10.95);                                 // overhanging the slot from the west floor
  c.flag('fireAtEdge');
  yield* until(c, () => c.player('earth').x + 26 >= c.me.x - 1 && c.player('earth').y > 11 * TILE, 0, 900, 'Earth behind');
  yield* until(c, () => c.me.y > 13 * TILE, IN_RIGHT, 200, 'into the slot');
  yield* go(c, 16);
};
const earthTailgates = function* (c) {
  yield* go(c, 3);
  yield* until(c, () => c.has('fireAtEdge'), 0, 900, 'Fire at the edge');
  yield* wait(c, 30);
  yield* until(c, () => c.player('earth').x > 13 * TILE || c.me.y > 13 * TILE, IN_RIGHT, 400, 'through on Fire\'s heels');
  yield* go(c, 16);
};

/** Fire leans and Earth goes through both doors, but Air never leans into the second door, so it
 *  shuts as Fire leaves his ledge. */
const airStaysDown = function* (c) {
  yield* until(c, () => up(c, 'p1'), 0, 600, 'the first door');
  yield* dropThroughFirst(c);
  yield* go(c, 24);
  c.flag('airThrough');
  c.flag('airLeans');                                       // a lie: she stays on the hall floor
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'earth', 'air'],
    scripts: { fire, earth, air },
    shortcuts: [
      { name: 'Earth runs for the closing door', scripts: { fire: fireDropsAndWaits, earth: earthRuns, air: airDropsAndWaits } },
      { name: 'Fire holds the first door from the floor and Earth follows on his heels', scripts: { fire: fireDoorstop, earth: earthTailgates, air: airDropsAndWaits } },
      { name: 'Nobody leans into the second door before Fire leaves his ledge', scripts: { fire, earth, air: airStaysDown } },
    ],
  }],
  roles: {
    'fire,earth,air': {
      earth: 'Holds the first door up from its heavy plate, then follows when Fire is holding it.',
      fire: 'Leans into the first door from his lava ledge so it stops on his head; standing there also raises the second door.',
      air: 'Leans into the second door from her mist ledge, so it stops on her when Fire lets go of it.',
    },
  },
};
