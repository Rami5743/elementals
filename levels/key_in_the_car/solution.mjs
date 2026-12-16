// Key in the Car: a one-wide lift has a heavy plate at both of its stops, so whatever heavy rides in
// the car is a key at whichever end it stands. At the bottom it opens Fire's lava cell, where the
// hold-button that sends the car up is; at the top it opens the gate to the exits, behind which is
// Water's lever, the other control. Earth opens the cell by riding first, then drops the stone down
// the open shaft into the car: from then on the car is always a key. Water rides up on the stone and
// goes through to her lever; Fire lets go, the stone comes down and lets him out of his cell, and he
// rides home on it while Water raises the car from upstairs.
import { FOREVER, IN_INTERACT, IN_RIGHT, TILE, go, jump, runJump, until } from '../../kit.mjs';

const TOP = 7 * TILE; // the car's platform at the gallery
const BOTTOM = 20 * TILE; // the car's platform at the hall
const carY = (c) => c.ent('car').s.y;
const carUp = (c) => carY(c) <= TOP;
const carDown = (c) => carY(c) >= BOTTOM;
const stone = (c) => c.ent('stone').s;
const stoneInCarBelow = (c) => carDown(c) && stone(c).y >= BOTTOM - 31 && stone(c).x >= 26 * TILE - 2;
const stoneInCarAbove = (c) => carUp(c) && stone(c).y <= TOP - 29 && stone(c).x >= 26 * TILE - 2;

/** Land on top of the stone in the car (it stands at x=26, against the wall). */
function* boardStone(c) {
  yield* go(c, 24.5);
  yield* jump(c, 1, { steerUntil: 26 });
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 120, 'landing on the stone');
  if (c.bottom !== stone(c).y) throw new Error(`${c.me.element} is not on the stone (bottom ${c.bottom}, stone ${stone(c).y})`);
}

/** From the apron beside the shaft, up the slope and the step to the upper gallery. */
function* upToGallery(c) {
  yield* go(c, 21);
  yield* jump(c, -1, { steerUntil: 18 });
  if (c.bottom > 4 * TILE) throw new Error(`${c.me.element} missed the step (bottom ${c.bottom})`);
}

/** Over the sludge under the home gate (the gate must be open). */
function* throughHomeGate(c) {
  yield* go(c, 12);
  yield* until(c, () => c.ent('home_gate').s.open >= 96, 0, FOREVER, 'the home gate');
  yield* runJump(c, 12, 10.3, 7.5);
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // Board the empty car: Earth's weight on the landing opens Fire's cell.
  yield* go(c, 26);
  yield* until(c, () => carUp(c), 0, FOREVER, 'the car to reach the top');
  yield* go(c, 25);
  c.flag('earthOff');
  // Hop over the stone and push it into the shaft once the car has gone back down.
  yield* jump(c, -1, { steerUntil: 22.5 });
  yield* until(c, () => carDown(c), 0, FOREVER, 'the car to go down');
  yield* until(c, () => stone(c).y > TOP - 28, IN_RIGHT, 600, 'the stone to fall');
  yield* until(c, () => stone(c).y >= BOTTOM - 31, 0, 600, 'the stone to land in the car');
  yield* upToGallery(c);
  yield* go(c, 16);
  // Home once Fire is on his way up on the stone.
  yield* until(c, () => c.has('fireAboard') && stoneInCarAbove(c), 0, FOREVER, 'Fire on the stone at the top');
  yield* throughHomeGate(c);
  yield* go(c, 6);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 11);
  yield* until(c, () => c.ent('cell_gate').s.open >= 96, 0, FOREVER, 'the cell gate');
  yield* runJump(c, 11, 9.6, 6.5);
  yield* go(c, 2);
  // Send Earth up, and hold until he is off the car.
  yield* until(c, () => c.has('earthOff'), IN_INTERACT, FOREVER, 'Earth off the car');
  // Let go: the car comes down. Wait for the stone and Water in it, then send them up.
  yield* until(c, () => stoneInCarBelow(c) && c.has('waterAboard'), 0, FOREVER, 'Water on the stone');
  yield* until(c, () => c.has('waterPast'), IN_INTERACT, FOREVER, 'Water through the home gate');
  // Let go: the car brings the stone back down, and the stone opens the cell.
  yield* until(c, () => stoneInCarBelow(c) && c.ent('cell_gate').s.open >= 96, 0, FOREVER, 'the stone at the bottom');
  yield* runJump(c, 5, 7.2, 10.5);
  yield* boardStone(c);
  c.flag('fireAboard');
  yield* until(c, () => carUp(c), 0, FOREVER, 'the car at the top');
  yield* go(c, 25);
  yield* upToGallery(c);
  yield* until(c, () => c.player('earth').x < 8 * TILE, 0, FOREVER, 'Earth through the gate');
  yield* throughHomeGate(c);
  yield* go(c, 7);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 20);
  yield* until(c, () => stoneInCarBelow(c), 0, FOREVER, 'the stone in the car');
  yield* boardStone(c);
  c.flag('waterAboard');
  yield* until(c, () => carUp(c), 0, FOREVER, 'the car at the top');
  yield* go(c, 25);
  yield* upToGallery(c);
  yield* throughHomeGate(c);
  c.flag('waterPast');
  yield* go(c, 1);
  // Fire is out of his cell and on the stone: raise the car from here.
  yield* until(c, () => c.has('fireAboard'), 0, FOREVER, 'Fire on the stone');
  yield* until(c, () => c.ent('nook_lever').s.on === 1, IN_INTERACT, 10, 'the lever');
  yield* go(c, 5);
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
      fire: 'Runs the lift from the button in his lava cell, and is let out only by the stone.',
      water: 'Rides up on the stone and works the lever behind the home gate.',
      earth: 'Opens the cell by riding first, then drops the stone down the shaft into the car.',
    },
  },
};
