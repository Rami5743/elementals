// Windage: one plank, two pans. The left pan lies at the foot of a gale in a sealed pit; the right
// pan is Earth's only lift. The plank sums what STANDS on each half, so whoever the gale lifts off
// the left pan stops counting at once.
//   1. The crate starts in the pit, so the plank is tipped and Earth's pan waits, empty, up at the
//      deck. Fire presses the gale, rides it over to the top corridor, drops through the hatch to
//      the deck and stands on Earth's pan: 1 against 1, the plank goes level and brings the pan to
//      the middle ledge. Earth boards (3 against 1) and the pan sinks to the bottom hall.
//   2. Fire steps off there, rides the far updraft home and drops back down the gale column onto
//      the left pan: crate + Fire (2) against Earth (2), level again. Water drops in last: 3 against
//      2, and Earth rises to the deck.
//   3. Earth latches the heavy plate (its own trapdoor downstairs) and steps back on its pan.
//      Fire and Water press the gale: blown off the scale, they leave the crate (1) against Earth
//      (2), and Earth rides down.
import { IN_LEFT, IN_RIGHT, IN_DOWN, IN_JUMP, TILE, go, until, wait, waitFlag, interact } from '../../kit.mjs';

const plank = (c) => c.ent('plank').s.d; // +128: left pan down, right pan up at the deck
const leftDown = (c) => plank(c) >= 128;
const level = (c) => plank(c) === 0;
const rightDown = (c) => plank(c) <= -128;
const galeOn = (c) => c.ent('gale').s.on === 1;

/** Steer while the gale lifts this player, through the gem column, until above row `top`. */
function* rise(c, gemX, top = 3) {
  const goal = gemX * TILE + TILE / 2;
  for (let t = 0; t < 600 && c.me.y > top * TILE; t++) {
    const d = goal - c.cx;
    yield Math.abs(d) < 4 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
  if (c.me.y > top * TILE) throw new Error(`${c.me.element} did not rise to row ${top}`);
}

/** Jump straight up through a one-way ledge whose top is row `row`, and stand on it. */
function* climb(c, row) {
  for (let t = 0; t < 20; t++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1 && c.bottom === row * TILE, 0, 90, `up onto row ${row}`);
  yield 0;
}

/** Leave the column to the left and land in the loft. */
function* landInLoft(c) {
  yield* until(c, () => c.tx < 13 && c.me.grounded === 1, IN_LEFT, 600, 'landing in the loft');
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // into the pit beside the crate, and the gale
  yield* until(c, () => leftDown(c), 0, 300, 'the plank to tip');
  yield* go(c, 13);
  yield* until(c, () => c.tx > 14 && c.me.grounded === 1, IN_RIGHT, 300, 'dropping into the pit');
  yield* go(c, 14.4, { tol: 4 });
  yield* interact(c);
  yield* rise(c, 16, 2); // Fire's gem on the way up
  // across the top of the column into the corridor, along to the hatch, down onto the deck
  yield* until(c, () => c.tx > 18.6 && c.me.grounded === 1, IN_RIGHT, 600, 'the top corridor');
  yield* go(c, 27);
  yield* until(c, () => c.me.y > 5 * TILE, IN_DOWN, 120, 'dropping through the hatch');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'the deck');
  // onto Earth's pan at the left end: 1 against the crate's 1, the plank goes level
  yield* until(c, () => c.me.x <= 20 * TILE + 1, IN_LEFT, 300, 'the far end of the pan');
  yield* until(c, () => level(c), 0, 600, 'the pan at the middle ledge');
  c.flag('fireOnPan');
  yield* until(c, () => rightDown(c), 0, 900, 'riding down with Earth');
  // off at the bottom (over Earth), to the far updraft and home along the top
  yield* go(c, 35);
  yield* go(c, 37.5, { tol: 6 });
  yield* until(c, () => c.me.y < 3 * TILE, 0, 600, 'the far updraft');
  yield* until(c, () => c.tx < 36.5 && c.me.grounded === 1, IN_LEFT, 600, 'the top corridor again');
  yield* until(c, () => !galeOn(c), 0, 900, 'the gale to stop');
  // west along the top and down the column onto the left pan (flush with the loft): 2 against 2
  yield* until(c, () => c.tx < 17.2, IN_LEFT, 900, 'the column');
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 6 * TILE, 0, 300, 'landing on the left pan');
  yield* go(c, 16.5, { tol: 6 });
  yield* until(c, () => level(c), 0, 300, 'the plank level again');
  c.flag('fireBack');
  yield* until(c, () => leftDown(c), 0, 600, 'the pit');
  yield* waitFlag(c, 'earthDone');
  yield* until(c, () => galeOn(c), 0, 600, 'the gale');
  yield* rise(c, 16, 5);
  yield* landInLoft(c);
  yield* go(c, 2);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'fireBack');
  // drop into the column onto the level pan: 3 against 2
  yield* go(c, 12);
  yield* until(c, () => c.me.grounded === 1 && c.tx > 14, IN_RIGHT, 600, 'dropping into the pit');
  yield* go(c, 14.4, { tol: 4 });
  yield* until(c, () => leftDown(c), 0, 600, 'the pit');
  yield* waitFlag(c, 'earthDone');
  yield* interact(c); // the gale: blown off the scale
  yield* rise(c, 14, 2); // Water's gem
  yield* landInLoft(c);
  yield* go(c, 4);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // up the step and through the grating to the middle ledge
  yield* go(c, 34.5, { tol: 6 });
  yield* climb(c, 15);
  yield* climb(c, 13);
  yield* go(c, 23);
  // onto the pan beside Fire: 3 against 1, down to the bottom hall
  yield* waitFlag(c, 'fireOnPan');
  yield* until(c, () => c.me.x + 26 <= 22 * TILE - 2, IN_LEFT, 300, 'stepping fully onto the pan');
  yield* until(c, () => leftDown(c), 0, 3000, 'the ride up to the deck');
  yield* go(c, 25); // gem
  yield* go(c, 29); // the seal: Earth's own trapdoor downstairs latches open
  yield* until(c, () => c.ent('trap').s.open > 0, 0, 300, 'the trapdoor');
  yield* go(c, 20.8, { tol: 4 }); // back onto the pan
  c.flag('earthDone');
  yield* until(c, () => rightDown(c), 0, 3000, 'the ride down');
  yield* go(c, 28.4, { tol: 4 });
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 17 * TILE, 0, 120, 'the alcove');
  yield* go(c, 28.4, { tol: 2 });
  yield* until(c, () => c.me.inDoor === 1, 0, 300, 'home');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Rides the gale over to the deck to fetch Earth\'s pan down, then flies home and drops back in as ballast.',
      water: 'Drops into the pit last, tipping the plank, and presses the gale that blows both of them off the scale.',
      earth: 'Rides the right pan up, latches its own trapdoor on the deck, and rides back down.',
    },
  },
};
