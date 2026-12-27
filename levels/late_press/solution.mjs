// Late Press: a two-seat ferry on timed buttons turns back wherever its clock runs out, about
// four fifths of the way over the pit. Each button sits in a pocket whose wide door shuts while
// its own clock runs and shoves the presser out, so the clock can only be started again once it
// has run out: the ferry gets to the far stop only on a prompt second press, made after it has
// given up and turned back. The far station's door opens only on a heavy plate over the ferry,
// so Earth rides every trip as the key and never gets off.
import { IN_INTERACT, IN_LEFT, IN_RIGHT, TILE, go, interact, jump, leap, until, wait } from '../../kit.mjs';

export const ferryX = (c) => c.ent('ferry').s.x / TILE;
export const atFar = (c) => ferryX(c) >= 23.95;
export const atHome = (c) => ferryX(c) <= 11.05;
export const on = (c, id) => c.ent(id).s.on === 1;
export const gateOpen = (c) => c.ent('gate').s.open >= 30;

/** Press a pocket's button, get shoved out, wait for the clock to run down, press again. */
export function* wind(c, button, door, pocketX, outX, whileWaiting = null) {
  yield* go(c, pocketX, { tol: 6 });
  yield* interact(c);
  yield* until(c, () => on(c, button), 0, 30, 'the clock to start');
  yield* until(c, () => Math.abs(c.cx - (pocketX * TILE + 16)) > 24 && c.me.grounded === 1, 0, 60, 'the pocket door to shove me out');
  if (whileWaiting) yield* whileWaiting(c);
  yield* until(c, () => !on(c, button), 0, 400, 'the clock to run out');
  yield* until(c, () => Math.abs(c.cx - (pocketX * TILE + 16)) < 8 || false, pocketX < outX ? IN_LEFT : IN_RIGHT, 120, 'to get back to the button');
  yield* interact(c);
  yield* until(c, () => on(c, button), 0, 30, 'the second press to take');
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waterToPocket(c);
  yield* wind(c, 'nl', 'w1', 3, 4.5, function* (c) { yield* jump(c, 0); }); // her gem, over the pocket mouth
  yield* waterRides(c);
};
export function* waterToPocket(c) {
  yield* leap(c, 4); // over the hole in the hall floor
  yield* go(c, 3, { tol: 6 }); // onto her own water, at the button
  yield* until(c, () => c.has('boardedT1'), 0, 1200, 'Fire and Earth aboard');
}
export function* waterRides(c) {
  // the ferry delivers Fire and comes home with Earth
  yield* until(c, () => c.has('earthOff'), 0, 3000, 'Earth to step off at home');
  yield* go(c, 4.5);
  yield* leap(c, 7);
  yield* go(c, 12); // the front seat
  c.flag('waterAboard');
  yield* until(c, () => atFar(c) && gateOpen(c), 0, 1500, 'the far stop and the open gate');
  yield* go(c, 33); // through the gate and home
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 12); // the front seat
  c.flag('fireAboard');
  yield* fireAcross(c);
};
export function* fireAcross(c) {
  yield* until(c, () => atFar(c) && gateOpen(c), 0, 1500, 'the far stop and the open gate');
  yield* fireToPocket(c);
}
export function* fireToPocket(c) {
  yield* go(c, 33);
  yield* jump(c, 1, { steerUntil: 34.5 }); // onto the step
  yield* jump(c, -1, { steerUntil: 32 }); // onto the shelf
  yield* jump(c, 0); // his gem, under the roof
  yield* go(c, 30, { tol: 6 }); // into his lava pocket
  yield* fireWindsWater(c);
}
export function* fireWindsWater(c) {
  yield* until(c, () => c.has('boardedT2'), 0, 3000, 'Water and Earth aboard');
  yield* wind(c, 'nr', 'w2', 30, 31.5);
  yield* until(c, () => c.player('water').x > 31 * TILE, 0, 1500, 'Water through the gate');
  yield* go(c, 32);
  yield* go(c, 38);
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 9);
  yield* jump(c, 0); // his gem
  yield* until(c, () => c.has('fireAboard'), 0, 600, 'Fire aboard');
  yield* go(c, 11); // the back seat
  c.flag('boardedT1');
  yield* until(c, () => atFar(c), 0, 1500, 'the far stop');
  yield* until(c, () => atHome(c), 0, 1500, 'home again');
  yield* earthSecondTrip(c);
};
export function* earthSecondTrip(c) {
  yield* go(c, 9); // step off so that Water can take the front seat
  c.flag('earthOff');
  yield* until(c, () => c.has('waterAboard'), 0, 1200, 'Water aboard');
  yield* go(c, 11);
  c.flag('boardedT2');
  yield* until(c, () => atFar(c), 0, 2000, 'the far stop');
  yield* until(c, () => atHome(c) && c.player('water').x > 31 * TILE, 0, 1500, 'home again');
  yield* go(c, 8);
}

// ---- shortcuts that must fail ----

/** Water rides the second trip alone; Earth stays at home. */
/** @type {import('../../kit.mjs').Script} */
const waterAlone = function* (c) {
  yield* leap(c, 4);
  yield* go(c, 3, { tol: 6 });
  yield* until(c, () => c.has('boardedT1'), 0, 1200, 'Fire and Earth aboard');
  yield* wind(c, 'nl', 'w1', 3, 4.5);
  yield* until(c, () => c.has('earthOff'), 0, 1500, 'Earth to step off at home');
  yield* go(c, 4.5);
  yield* leap(c, 7);
  yield* go(c, 12);
  c.flag('waterAboard');
  c.flag('boardedT2');
  yield* until(c, () => atFar(c), 0, 1500, 'the far stop');
  yield* go(c, 33); // the gate does not open for her
};
/** @type {import('../../kit.mjs').Script} */
const earthStaysHome = function* (c) {
  yield* until(c, () => c.has('fireAboard'), 0, 600, 'Fire aboard');
  yield* go(c, 11);
  c.flag('boardedT1');
  yield* until(c, () => atFar(c), 0, 1500, 'the far stop');
  yield* until(c, () => atHome(c), 0, 1500, 'home again');
  yield* go(c, 8); // home, and stays there
  c.flag('earthOff');
};

/** Fire and Earth jump into the pit and try to climb the far wall from Earth's head. */
/** @type {import('../../kit.mjs').Script} */
const fireClimbsOut = function* (c) {
  yield* until(c, () => c.bottom >= 21 * TILE - 2 && c.me.grounded === 1, IN_RIGHT, 300, 'to land in the pit');
  yield* go(c, 22);
  c.flag('fireInPit');
  yield* until(c, () => c.has('earthInPit'), 0, 600, 'Earth in the pit');
  yield* go(c, 23.5);
  yield* jump(c, 1, { steerUntil: 25 }); // onto Earth's head
  yield* jump(c, 1, { steerUntil: 27 }); // and at the far wall
  yield* go(c, 38);
};
/** @type {import('../../kit.mjs').Script} */
const earthIsTheLadder = function* (c) {
  yield* until(c, () => c.has('fireInPit'), 0, 600, 'Fire in the pit');
  yield* until(c, () => c.bottom >= 21 * TILE - 2 && c.me.grounded === 1, IN_RIGHT, 300, 'to land in the pit');
  yield* go(c, 25);
  c.flag('earthInPit');
  yield* wait(c, 900);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [
        { name: 'Water rides the second trip without Earth', scripts: { fire, water: waterAlone, earth: earthStaysHome }, maxTicks: 4000 },
        { name: 'Fire climbs out of the pit onto the far side from Earth\'s head', scripts: { fire: fireClimbsOut, water: function* (c) { yield* wait(c, 1990); }, earth: earthIsTheLadder }, maxTicks: 2000 },
      ],
    },
  ],
  roles: {
    'fire,water,earth': {
      water: 'Winds the ferry from her water pocket for Fire and Earth.',
      fire: 'Crosses first and winds the ferry from his lava pocket for Water.',
      earth: 'Rides every trip as the weight that opens the far gate, and never gets off.',
    },
  },
};
