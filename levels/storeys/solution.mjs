// Storeys: the solution. `node kit.mjs check storeys` runs it.
//
// The lift in the one-wide shaft has no floors: it climbs until the head of whoever is on top meets
// the roof, and waits there while that load stays. So a stack of players is set down one storey per
// body. The low door into Earth's room opens only while somebody's head is at the roof and Earth is
// two bodies below it: Earth gets off there only carrying both partners.
import { IN_DOWN, IN_LEFT, IN_RIGHT, IN_JUMP, TILE, climbOnto, go, interact, until, wait } from '../../kit.mjs';

const LIFT_FOOT = 18 * TILE; // the platform's y at the bottom stop
const lift = (c) => c.ent('lift').s;

/** Stand still until the lift has stopped moving (parked under a load, at a stop, or at the foot). */
function* liftStill(c, what, max = 1200) {
  let last = -1;
  let still = 0;
  for (let t = 0; t < max; t++) {
    const y = lift(c).y;
    still = y === last ? still + 1 : 0;
    last = y;
    if (still >= 8) return;
    yield 0;
  }
  throw new Error(`${c.me.element} waited too long for ${what}`);
}

/** Centre this player over the shaft (x = tile 20), standing on whatever is under them. */
function* centre(c) {
  yield* go(c, 20, { noHop: true, tol: 1.5 });
  for (let t = 0; t < 6; t++) yield 0;
}

/** Walk off the lift to the west into the top tunnel and land on its floor. */
function* outWest(c) {
  yield* until(c, () => c.tx <= 18.9 && c.me.grounded === 1 && c.bottom === 6 * TILE, IN_LEFT, 240, 'the top tunnel');
}

/** Drop through the grating at the given tile and fall to the hall floor. */
function* dropThrough(c, x) {
  yield* go(c, x, { noHop: true });
  yield* wait(c, 4, IN_DOWN);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * TILE, 0, 400, 'the hall floor');
}

/** Earth climbs from his room to his door on the ledge at the top of the stairs. */
function* earthHome(c) {
  yield* go(c, 29.5, { noHop: true });
  for (let t = 0; t < 60; t++) {
    yield IN_RIGHT | (t < 16 ? IN_JUMP : 0);
    if (t > 4 && c.me.grounded === 1) break;
  }
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 5 * TILE, IN_RIGHT, 120, 'the ledge');
  yield* go(c, 31, { noHop: true });
}

/** Stand on the platform at the foot and pull the lever, then wait for the lift to park. */
function* pullAndRide(c) {
  yield* interact(c);
  yield* until(c, () => lift(c).y < 400, 0, 300, 'the lift to rise');
  yield* liftStill(c, 'the lift to park under the stack');
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // 1. Up alone: pull the lever from the platform and ride to the top.
  yield* go(c, 20, { noHop: true, tol: 1.5 });
  yield* pullAndRide(c);
  yield* outWest(c);
  c.flag('water-up');
  // 2. Douse the firewall and pull the lever behind it: the hall gate opens for Earth.
  yield* until(c, () => c.ent('fw').s.gone === 1, IN_LEFT, 300, 'the firewall');
  yield* go(c, 14, { noHop: true });
  yield* interact(c);
  // 3. Back down: the low door is only for whoever carries the other two.
  yield* dropThrough(c, 18);
  yield* go(c, 15); // hop over Fire, out of the way
  c.flag('water-down');
  // 4. On top of Earth, who is on Fire: Fire is set down at the low door (his torch).
  yield* until(c, () => c.has('earth-on-fire'), 0, 1500, 'Earth on Fire');
  yield* climbOnto(c, 'earth');
  yield* centre(c);
  c.flag('water-on-earth');
  // 5. Stay on Earth's head while the lift goes back down; Fire climbs onto me; Earth is set down.
  yield* until(c, () => c.has('earth-off'), 0, 3000, 'Earth off at the low door');
  yield* liftStill(c, 'the lift to park again');
  yield* outWest(c);
  c.flag('water-out');
  // 6. Wait behind Fire for Earth to stand on his plate, cross into the loft.
  yield* until(c, () => c.ent('bridge').s.open === 0 && c.player('fire').x < 9 * TILE, 0, 1500, 'the bridge and Fire ahead');
  yield* go(c, 6, { noHop: true });
  c.flag('water-home');
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // 1. Wait for Water to be up, then call the lift back down and step aside.
  yield* until(c, () => c.has('water-up'), 0, 1200, 'Water up');
  yield* go(c, 20, { noHop: true, tol: 1.5 });
  yield* interact(c);
  yield* go(c, 17, { noHop: true });
  yield* until(c, () => lift(c).y === LIFT_FOOT, 0, 600, 'the lift at the foot');
  // 2. Onto the platform: I am the bottom of the first stack.
  yield* until(c, () => c.has('water-down') && c.ent('gate').s.open >= 4 * TILE, 0, 1500, 'Water down and the gate open');
  yield* go(c, 20, { noHop: true, tol: 1.5 });
  c.flag('fire-on');
  yield* until(c, () => c.has('water-on-earth'), 0, 1500, 'both of them on my head');
  yield* pullAndRide(c);
  // 3. Out at the low door: the torch lights as I pass it, and Earth's stairs open.
  yield* until(c, () => c.tx >= 22.4, IN_RIGHT, 200, 'the low door');
  yield* until(c, () => c.ent('torch').s.on === 1, IN_RIGHT, 60, 'the torch');
  c.flag('fire-off');
  // 4. Down the grating, back to the lever, call the lift (Earth and Water are still on it).
  yield* dropThrough(c, 25);
  yield* go(c, 20, { tol: 1.5 });
  yield* interact(c);
  yield* go(c, 18, { noHop: true });
  yield* until(c, () => lift(c).y === LIFT_FOOT, 0, 600, 'the lift at the foot again');
  // 5. Climb on top of Water, who is on Earth.
  yield* climbOnto(c, 'water');
  yield* centre(c);
  c.flag('fire-on-top');
  // 6. Ride; Earth gets off at the low door, then Water and I walk out on top.
  yield* until(c, () => c.has('water-out'), 0, 3000, 'Water off on top');
  yield* until(c, () => c.tx <= 18.9 && c.me.grounded === 1 && c.bottom === 6 * TILE, IN_LEFT, 300, 'the top tunnel');
  // 7. Wait at the edge for the bridge, across first, to my door at the far end.
  yield* go(c, 13.5, { noHop: true });
  yield* until(c, () => c.ent('bridge').s.open === 0, 0, 1500, 'the bridge');
  yield* go(c, 4, { noHop: true });
  c.flag('fire-home');
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // 1. Through the hall gate and up onto Fire's head on the platform.
  yield* until(c, () => c.ent('gate').s.open >= 4 * TILE && c.has('fire-on'), 0, 2500, 'the gate and Fire on the lift');
  yield* climbOnto(c, 'fire', 1);
  yield* centre(c);
  c.flag('earth-on-fire');
  // 2. Fire is set down at the low door; I drop onto the platform with Water on my head, and wait.
  yield* until(c, () => c.has('fire-on-top'), 0, 3000, 'Fire on top of Water');
  // 3. Now I am the one carrying two: pull the lever and ride.
  yield* pullAndRide(c);
  yield* until(c, () => c.tx >= 22.3, IN_RIGHT, 200, 'the low door');
  c.flag('earth-off');
  // 4. On the heavy plate: the bridge comes out for the others.
  yield* go(c, 23, { noHop: true });
  // 5. Both across: up my stairs (the torch opened them) to my door.
  yield* until(c, () => c.has('water-home') && c.has('fire-home'), 0, 3000, 'both across');
  yield* earthHome(c);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
    },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Carries Earth and Water up first, to the low door and the torch that opens Earth\'s stairs; then calls the lift back and rides on top.',
      water: 'Rides up alone to douse the firewall and open the hall gate, comes back down, rides on top of both stacks.',
      earth: 'Rides in the middle of the first stack, carries both partners in the second, holds the plate that brings out the bridge, climbs home last.',
    },
  },
};
