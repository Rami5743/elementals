// Key in the Car: a one-wide lift has a heavy plate at both of its stops, so whatever heavy rides in
// the car is a key at whichever end it stands. At the bottom it opens Fire's lava cell, where the
// hold-button that sends the car up is; at the top it opens the gate to the exits, behind which is
// Water's lever, the other control. Earth opens the cell by riding first, then drops the stone down
// the open shaft into the car: from then on the car is always a key. Water rides up on the stone and
// goes through to her lever; Fire lets go, the stone comes down and lets him out of his cell, and he
// rides home on it while Water raises the car from upstairs.
import { FOREVER, IN_INTERACT, IN_RIGHT, TILE, go, jump, runJump, until } from '../../kit.mjs';

export const TOP = 7 * TILE; // the car's platform at the gallery
export const BOTTOM = 20 * TILE; // the car's platform at the hall
export const carY = (c) => c.ent('car').s.y;
export const carUp = (c) => carY(c) <= TOP;
export const carDown = (c) => carY(c) >= BOTTOM;
export const stone = (c) => c.ent('stone').s;
export const stoneInCarBelow = (c) => carDown(c) && stone(c).y >= BOTTOM - 31 && stone(c).x >= 26 * TILE - 2;
export const earthInCarBelow = (c) => {
  const e = c.player('earth');
  return carDown(c) && e.grounded === 1 && e.y + 30 === BOTTOM && e.x > 25.5 * TILE;
};
export const stoneInCarAbove = (c) => carUp(c) && stone(c).y <= TOP - 29 && stone(c).x >= 26 * TILE - 2;

/** Land on top of the stone in the car (it stands at x=26, against the wall). */
export function* boardStone(c) {
  yield* go(c, 24.5);
  yield* jump(c, 1, { steerUntil: 26 });
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 120, 'landing on the stone');
  if (c.bottom !== stone(c).y) throw new Error(`${c.me.element} is not on the stone (bottom ${c.bottom}, stone ${stone(c).y})`);
}

/** From the apron beside the shaft, up the slope and the step to the upper gallery. */
export function* upToGallery(c) {
  yield* go(c, 21);
  yield* jump(c, -1, { steerUntil: 18 });
  if (c.bottom > 4 * TILE) throw new Error(`${c.me.element} missed the step (bottom ${c.bottom})`);
}

/** Over the sludge under the home gate (the gate must be open). */
export function* throughHomeGate(c) {
  yield* go(c, 12);
  yield* until(c, () => c.ent('home_gate').s.open >= 96, 0, FOREVER, 'the home gate');
  yield* runJump(c, 12, 10.3, 7.5);
}

/** @type {import('../../kit.mjs').Script} */
export const earth = function* (c) {
  // Board the empty car once it has come down: Earth's weight on the landing opens Fire's cell.
  // (Stand on the landing before it arrives and the car stops on your head instead.)
  yield* go(c, 24.5);
  yield* until(c, () => carDown(c), 0, FOREVER, 'the car to come down');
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
  yield* go(c, 18);
  yield* jump(c, 0); // the gem under the gallery roof
  yield* go(c, 16);
  // Home once Fire is on his way up on the stone.
  yield* until(c, () => c.has('fireAboard') && stoneInCarAbove(c), 0, FOREVER, 'Fire on the stone at the top');
  yield* throughHomeGate(c);
  yield* go(c, 6);
};

/** @type {import('../../kit.mjs').Script} */
export const fire = function* (c) {
  yield* go(c, 11);
  yield* until(c, () => c.ent('cell_gate').s.open >= 96, 0, FOREVER, 'the cell gate');
  yield* runJump(c, 11, 9.6, 6.5);
  yield* go(c, 6);
  yield* jump(c, 0); // the gem over the cell's doorstep
  yield* go(c, 2);
  // Send Earth up once he is standing in the car, and hold until he is off it.
  yield* until(c, () => earthInCarBelow(c), 0, FOREVER, 'Earth in the car');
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
export const water = function* (c) {
  yield* go(c, 15);
  yield* jump(c, 0); // the gem over the hall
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


// --- Shortcuts that must fail -------------------------------------------------------------------

/** Land on a partner's head in the car (the partner stands at x=26). */
function* boardPartner(c, partner) {
  yield* go(c, 24.5);
  yield* jump(c, 1, { steerUntil: 26 });
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 120, `landing on ${partner}`);
  if (c.bottom !== c.player(partner).y) throw new Error(`${c.me.element} is not on ${partner}`);
}

/** Off the car to the left, over the stone that was never moved, and up to the gallery. */
function* pastTheStone(c) {
  yield* go(c, 25);
  yield* jump(c, -1, { steerUntil: 22.5 });
  yield* upToGallery(c);
}

/** Through the home gate, giving up if it does not open. */
function* tryHomeGate(c) {
  yield* go(c, 12);
  yield* until(c, () => c.ent('home_gate').s.open >= 96, 0, 600, 'the home gate (Earth is not in the car)');
  yield* runJump(c, 12, 10.3, 7.5);
}

const earthIsTheKey = function* (c) {
  yield* go(c, 24.5);
  yield* until(c, () => carDown(c), 0, FOREVER, 'the car to come down');
  yield* go(c, 26);
  // Stay in the car the whole time: the key at both ends, with riders on his head.
  yield* until(c, () => c.player('fire').x < 8 * TILE && carUp(c), 0, FOREVER, 'Fire through the home gate');
  yield* pastTheStone(c);
  yield* tryHomeGate(c);
  yield* go(c, 6);
};
const fireRidesEarth = function* (c) {
  yield* go(c, 11);
  yield* until(c, () => c.ent('cell_gate').s.open >= 96, 0, FOREVER, 'the cell gate');
  yield* runJump(c, 11, 9.6, 6.5);
  yield* go(c, 2);
  yield* until(c, () => c.has('waterAboard'), 0, FOREVER, 'Water on Earth');
  yield* until(c, () => c.has('waterPast'), IN_INTERACT, FOREVER, 'Water through the home gate');
  yield* until(c, () => carDown(c) && c.ent('cell_gate').s.open >= 96, 0, FOREVER, 'Earth back at the bottom');
  yield* runJump(c, 5, 7.2, 10.5);
  yield* boardPartner(c, 'earth');
  c.flag('fireAboard');
  yield* until(c, () => carUp(c), 0, FOREVER, 'the car at the top');
  yield* pastTheStone(c);
  yield* tryHomeGate(c);
  yield* go(c, 7);
};
const waterRidesEarth = function* (c) {
  yield* go(c, 22);
  yield* until(c, () => carDown(c) && c.player('earth').x > 25.8 * TILE && c.player('earth').grounded === 1, 0, FOREVER, 'Earth in the car');
  yield* boardPartner(c, 'earth');
  c.flag('waterAboard');
  yield* until(c, () => carUp(c), 0, FOREVER, 'the car at the top');
  yield* pastTheStone(c);
  yield* tryHomeGate(c);
  c.flag('waterPast');
  yield* go(c, 1);
  yield* until(c, () => c.has('fireAboard'), 0, FOREVER, 'Fire on Earth');
  yield* until(c, () => c.ent('nook_lever').s.on === 1, IN_INTERACT, 10, 'the lever');
  yield* go(c, 5);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [
        {
          name: 'no stone: Earth rides in the car as the key at both ends, everyone else on his head',
          scripts: { fire: fireRidesEarth, water: waterRidesEarth, earth: earthIsTheKey },
          maxTicks: 6000,
        },
      ],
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
