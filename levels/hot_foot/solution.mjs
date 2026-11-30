// Hot Foot: solution scripts.
// Every ice block bears 20 ticks of Fire's touch in all, ever. A full-speed run over one-tile
// blocks costs 17 of them, so Fire crosses each run once and can never stop on it. Each run's door
// is at its far end, opened by a timed button on that far side that runs out before a full run is
// over: Fire has to be on the ice before his partner presses it.
import { IN_LEFT, IN_RIGHT, IN_DOWN, IN_JUMP, TILE, go, jump, leap, until, interact, waitFlag } from '../../kit.mjs';

const frozen = (c) => c.ent('pool').s.on === 1;
const landedAt = (c, row) => c.me.grounded === 1 && Math.abs(c.bottom - row * TILE) <= 1;

// the west tower's one-way ledges, from the yard (floor row 15) to the top ledge (row 9)
function* climbTower(c) {
  yield* go(c, 5);
  yield* jump(c, 0);                                   // up through the row-13 ledge
  yield* until(c, () => landedAt(c, 13), 0, 120, 'ledge 13');
  yield* go(c, 4);
  yield* jump(c, -1, { steerUntil: 2.5 });             // the row-11 ledge
  yield* until(c, () => landedAt(c, 11), 0, 120, 'ledge 11');
  yield* fromLedge11ToTop(c);
}
function* fromLedge11ToTop(c) {
  yield* go(c, 3);
  yield* jump(c, 1, { steerUntil: 4.8 });              // the row-9 ledge
  yield* until(c, () => landedAt(c, 9), 0, 120, 'ledge 9');
}
// from the top ledge onto the upper button's trapdoor (row 7), once it is shut
function* toButtonB(c) {
  yield* until(c, () => c.ent('trapB').s.open === 0, 0, 300, 'the trapdoor to shut');
  yield* go(c, 5);
  yield* jump(c, -1, { steerUntil: 3 });
  yield* until(c, () => landedAt(c, 7), 0, 120, 'the trapdoor');
  yield* go(c, 2.5);
}
// from the floor by the old ice wall, up the step to the shelf at the upper run's east mouth
function* toShelf(c) {
  yield* go(c, 23.5);
  yield* jump(c, 0);                                   // up through the step ledge
  yield* until(c, () => landedAt(c, 16), 0, 120, 'the step');
  yield* jump(c, -1, { steerUntil: 22.3 });            // onto the shelf
  yield* until(c, () => landedAt(c, 14), 0, 120, 'the shelf');
}

// ---------------------------------------------------------------------------------------------
/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 6);                                     // on the freeze pad: the pool is ice
  yield* waitFlag(c, 'earthOverPool');
  yield* climbTower(c);
  yield* go(c, 12);                                    // swim out for the gem over the pool
  yield* go(c, 6);
  yield* waitFlag(c, 'fireOnShelf');
  yield* toButtonB(c);
  c.flag('waterAtButton');
  yield* until(c, () => c.player('fire').x / TILE <= 16, 0, 600, 'Fire well out on the upper run');
  yield* interact(c);                                  // door B opens; the trapdoor drops Water
  yield* until(c, () => landedAt(c, 11), 0, 200, 'the ledge below');
  // climb back for Earth, who waits at door B on the ice (Earth does not melt it)
  yield* fromLedge11ToTop(c);
  yield* toButtonB(c);
  yield* waitFlag(c, 'earthAtDoorB');
  yield* interact(c);
  yield* until(c, () => landedAt(c, 11), 0, 200, 'the ledge below');
  yield* go(c, 1);
  yield* until(c, () => landedAt(c, 15), IN_DOWN, 200, 'down through the ledge into her door');
};

// ---------------------------------------------------------------------------------------------
const earthPressing = (pressWhen) => function* (c) {
  yield* until(c, () => frozen(c), 0, 300, 'the pool to freeze');
  yield* climbTower(c);
  yield* go(c, 16);                                    // over the frozen pool
  c.flag('earthOverPool');
  yield* go(c, 18);                                    // wade the mud (gem)
  yield* go(c, 20);                                    // behind the boulder
  yield* until(c, () => c.ent('stone').s.y > 10 * TILE, IN_RIGHT, 600, 'the boulder to drop');
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 15 * TILE, IN_RIGHT, 300, 'Earth down the hole');
  yield* go(c, 31);                                    // onto the trapdoor, at the button
  c.flag('earthAtButton');
  yield* until(c, () => pressWhen(c), 0, 600, 'the moment to press');
  yield* interact(c);                                  // door A opens; the trapdoor drops Earth
  yield* until(c, () => landedAt(c, 20), 0, 200, 'the channel');
  yield* go(c, 34);
  yield* jump(c, 0);                                   // up through the ledge into the hall
  yield* until(c, () => landedAt(c, 18), 0, 200, 'back in the hall');
  yield* go(c, 29);                                    // out of Fire's way to the boulder
  yield* waitFlag(c, 'fireRunningB');
  yield* until(c, () => c.ent('wall').s.gone === 1, 0, 1200, 'Fire to melt the ice wall');
  yield* toShelf(c);
  yield* until(c, () => c.player('fire').x / TILE <= 8, 0, 400, 'Fire off the upper run');
  yield* go(c, 10);                                    // along the upper run to its door; Earth may wait on ice
  c.flag('earthAtDoorB');
  yield* until(c, () => c.tx <= 8.6, IN_LEFT, 600, 'Earth through door B');
  yield* until(c, () => landedAt(c, 15), IN_LEFT, 200, 'the yard');
  yield* go(c, 3);
};

/** @type {import('../../kit.mjs').Script} */
const earth = earthPressing((c) => c.has('fireRunningA') && c.player('fire').x / TILE >= 13);

// ---------------------------------------------------------------------------------------------
/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* waitFlag(c, 'earthAtButton');
  yield* go(c, 8);
  yield* until(c, () => landedAt(c, 18), IN_DOWN, 120, 'down into the lower run');
  c.flag('fireRunningA');
  yield* until(c, () => c.tx >= 22.5, IN_RIGHT, 400, 'Fire across the lower run');
  yield* go(c, 24);
  yield* until(c, () => c.ent('wall').s.gone === 1, IN_RIGHT, 200, 'the ice wall to melt'); // for Earth
  yield* go(c, 35.5);
  yield* leap(c, 37);                                  // onto the boulder on the scale
  yield* until(c, () => c.me.grounded === 1 && c.bottom < 17.5 * TILE, 0, 120, 'the boulder');
  yield* jump(c, 0);                                   // gem, only reachable from the stone
  yield* until(c, () => c.me.grounded === 1 && c.bottom < 17.5 * TILE, 0, 120, 'back on the boulder');
  yield* toShelf(c);
  yield* go(c, 21);
  c.flag('fireOnShelf');
  yield* waitFlag(c, 'waterAtButton');
  c.flag('fireRunningB');
  yield* until(c, () => c.tx <= 8.5, IN_LEFT, 400, 'Fire across the upper run');
  yield* until(c, () => landedAt(c, 15), IN_LEFT, 200, 'the yard');
  yield* go(c, 2);
};

// ---------------------------------------------------------------------------------------------
// Shortcuts that must fail.

// 1. The cautious run: Earth presses while Fire waits at the mouth, and Fire sets off only once he
//    can see door A open. The run is longer than the door's timer, so it shuts in front of him and
//    the last blocks melt under him.
const earthPressesFirst = earthPressing((c) => c.has('fireAtMouth'));
/** @type {import('../../kit.mjs').Script} */
const fireWaitsForTheDoor = function* (c) {
  yield* waitFlag(c, 'earthAtButton');
  yield* go(c, 8);
  yield* until(c, () => landedAt(c, 18), IN_DOWN, 120, 'down into the lower run');
  c.flag('fireAtMouth');
  yield* until(c, () => c.ent('doorA').s.open >= 30, 0, 400, 'door A to open');
  c.flag('fireRunningA');
  yield* until(c, () => c.tx >= 22.5, IN_RIGHT, 400, 'Fire across the lower run');
  yield* until(c, () => false, 0, 6000, 'nothing');
};

// 2. Fire takes the high road behind Earth while Water keeps the pool frozen: the mud is Earth's.
/** @type {import('../../kit.mjs').Script} */
const waterHoldsThePad = function* (c) {
  yield* go(c, 6);
  yield* until(c, () => false, 0, 6000, 'nothing');
};
/** @type {import('../../kit.mjs').Script} */
const fireTakesTheHighRoad = function* (c) {
  yield* waitFlag(c, 'earthOverPool');
  yield* climbTower(c);
  yield* go(c, 30);
};

// 3. Out by the upper run, whose door is behind you on the way east (no timing at all), and home
//    over it again. Every block is spent: the first one melts under Fire.
/** @type {import('../../kit.mjs').Script} */
const waterOpensTheUpperRunTwice = function* (c) {
  yield* climbTower(c);
  yield* toButtonB(c);
  yield* waitFlag(c, 'fireAtUpperMouth');
  yield* interact(c);
  yield* until(c, () => landedAt(c, 11), 0, 200, 'the ledge below');
  yield* fromLedge11ToTop(c);
  yield* toButtonB(c);
  c.flag('waterBackAtButton');
  yield* waitFlag(c, 'fireRunningB');
  yield* until(c, () => c.player('fire').x / TILE <= 16, 0, 600, 'Fire on the upper run again');
  yield* interact(c);
  yield* until(c, () => false, 0, 6000, 'nothing');
};
/** @type {import('../../kit.mjs').Script} */
const fireOutByTheUpperRun = function* (c) {
  yield* go(c, 8, { tol: 0.03 });                      // on the lid, right under the mouth
  c.flag('fireAtUpperMouth');
  yield* until(c, () => c.ent('doorB').s.open >= 32, 0, 900, 'door B to open');
  // a short hop pressed into the mouth: one tile up, feet over its floor before the head meets its roof
  for (let t = 0; t < 60 && c.tx < 9.6; t++) yield (t < 6 ? IN_JUMP : 0) | IN_RIGHT;
  yield* until(c, () => c.tx >= 21.5, IN_RIGHT, 400, 'Fire east over the upper run');
  yield* waitFlag(c, 'waterBackAtButton');
  c.flag('fireRunningB');
  yield* until(c, () => c.tx <= 8.5, IN_LEFT, 400, 'Fire home over the upper run');
  yield* until(c, () => landedAt(c, 15), IN_LEFT, 200, 'the yard');
  yield* go(c, 2);
};
/** @type {import('../../kit.mjs').Script} */
const idle = function* (c) {
  yield* until(c, () => false, 0, 6000, 'nothing');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [
        { name: 'Fire waits until door A is open, then runs', scripts: { fire: fireWaitsForTheDoor, water, earth: earthPressesFirst }, maxTicks: 3000 },
        { name: 'Fire follows Earth over the high road', scripts: { fire: fireTakesTheHighRoad, water: waterHoldsThePad, earth }, maxTicks: 3000 },
        { name: 'Fire goes out over the upper run (door behind him) and comes home over it again', scripts: { fire: fireOutByTheUpperRun, water: waterOpensTheUpperRunTwice, earth: idle }, maxTicks: 3000 },
      ],
    },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Runs each ice run once, without stopping, before its door is open.',
      water: 'Freezes the pool for Earth, then presses the upper button twice: during Fire\'s run home, and for Earth.',
      earth: 'Takes the high road east, drops the boulder on the scale, presses the lower button while Fire is already running, and comes home over the upper run.',
    },
  },
};
