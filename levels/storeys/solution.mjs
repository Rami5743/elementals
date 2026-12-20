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

/** Earth climbs from his room to the loft: the stair door, the ledge, the passage, the hole. */
function* earthHome(c) {
  yield* go(c, 29.5, { noHop: true });
  // onto the ledge at x=31 (top at row 5)
  for (let t = 0; t < 60; t++) {
    yield IN_RIGHT | (t < 16 ? IN_JUMP : 0);
    if (t > 4 && c.me.grounded === 1) break;
  }
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 5 * TILE, IN_RIGHT, 120, 'the ledge');
  yield* go(c, 31, { noHop: true });
  // straight up through the gap and left onto the passage floor (row 3)
  for (let t = 0; t < 80; t++) {
    yield (t < 16 ? IN_JUMP : 0) | (t > 10 ? IN_LEFT : 0);
    if (t > 12 && c.me.grounded === 1) break;
  }
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 3 * TILE, IN_LEFT, 120, 'the passage');
  // west along the passage, into the hole over the loft, onto the block, into the door
  yield* until(c, () => c.tx < 2.6, IN_LEFT, 600, 'the hole over the loft');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 5 * TILE, IN_LEFT, 200, 'the block');
  yield* go(c, 3, { noHop: true });
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // 1. Up alone: pull the lever from the platform and ride to the top.
  yield* go(c, 20, { noHop: true, tol: 1.5 });
  yield* interact(c);
  yield* until(c, () => lift(c).y < 300, 0, 300, 'the lift to rise');
  yield* liftStill(c, 'the lift to park');
  yield* outWest(c);
  c.flag('water-up');
  // 2. Douse the firewall and pull the lever behind it: the hall gate opens for Earth.
  yield* until(c, () => c.ent('fw').s.gone === 1, IN_LEFT, 300, 'the firewall');
  yield* go(c, 14, { noHop: true });
  yield* interact(c);
  // 3. Back down: Earth needs both of us on his head.
  yield* dropThrough(c, 18);
  yield* go(c, 15); // hop over Fire, out of the way of his climb
  c.flag('water-down');
  // 4. Climb onto Fire, who is on Earth.
  yield* until(c, () => c.has('fire-stacked'), 0, 1200, 'Fire on Earth');
  yield* climbOnto(c, 'fire');
  yield* centre(c);
  c.flag('water-stacked');
  // 5. Ride. Earth gets off first at the low door; then the lift sets me down on top.
  yield* until(c, () => c.has('earth-off'), 0, 1200, 'Earth off at the low door');
  yield* liftStill(c, 'the lift to park again');
  yield* outWest(c);
  c.flag('water-out');
  // 6. Wait at the hatch-bridge for Earth to stand on his plate, cross into the loft.
  yield* go(c, 13.5, { noHop: true });
  yield* until(c, () => c.ent('bridge').s.open === 0, 0, 1200, 'the bridge');
  yield* go(c, 5, { noHop: true });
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
  // 2. Climb onto Earth when he is on the platform.
  yield* until(c, () => c.has('earth-on') && c.has('water-down'), 0, 1500, 'Earth on the platform');
  yield* climbOnto(c, 'earth');
  yield* centre(c);
  c.flag('fire-stacked');
  // 3. Ride; after Earth and Water are off, the lift brings me to the top.
  yield* until(c, () => c.has('water-out'), 0, 1500, 'Water off on top');
  yield* liftStill(c, 'the lift to park with me');
  yield* outWest(c);
  // 4. Cross the bridge behind Water and light the torch on the way to my door.
  yield* until(c, () => c.ent('bridge').s.open === 0 && c.player('water').x < 13 * TILE, 0, 1500, 'the bridge and Water ahead');
  yield* go(c, 7, { noHop: true });
  c.flag('fire-home');
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // 1. Through the hall gate onto the platform once the lift is back at the foot.
  yield* until(c, () => c.ent('gate').s.open >= 4 * TILE && lift(c).y === LIFT_FOOT && c.player('fire').x < 18 * TILE, 0, 2000, 'the gate and the lift');
  yield* go(c, 20, { noHop: true, tol: 1.5 });
  c.flag('earth-on');
  // 2. Fire and Water climb on; pull the lever.
  yield* until(c, () => c.has('water-stacked'), 0, 1500, 'both of them on my head');
  yield* interact(c);
  yield* until(c, () => lift(c).y < 400, 0, 300, 'the lift to rise');
  yield* liftStill(c, 'the lift to park under the stack');
  // 3. Out at the low door, onto the heavy plate: the bridge comes out for the others.
  yield* until(c, () => c.tx >= 22.3, IN_RIGHT, 200, 'the low door');
  c.flag('earth-off');
  yield* go(c, 23, { noHop: true });
  // 4. Wait for both of them across and the torch lit, then up the stairs to the loft.
  yield* until(c, () => c.has('water-home') && c.has('fire-home') && c.ent('stairs').s.open >= 2 * TILE, 0, 3000, 'both across and the stair door open');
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
      fire: 'Calls the lift back, rides in the middle of the stack, lights the torch that opens Earth\'s stairs.',
      water: 'Rides up alone to douse the firewall and open the hall gate, comes back down to ride on top of the stack.',
      earth: 'Carries both partners up the lift to the low door, stands on the plate that brings out the bridge, climbs home last.',
    },
  },
};
