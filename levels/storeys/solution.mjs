// Storeys: the solution. `node kit.mjs check storeys` runs it.
//
// The lift in the one-wide shaft has no floors: it climbs until the head of whoever is on top meets
// the roof, and waits there while that load stays. So a stack of players is set down one storey per
// body. The low door into Earth's room opens only while somebody's head is at the roof and Earth is
// two bodies below it: Earth gets off there only carrying both partners.
import { IN_DOWN, IN_LEFT, IN_RIGHT, IN_JUMP, TILE, climbOnto, go, interact, jump, until, wait } from '../../kit.mjs';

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

/** Water, first trip: up alone, douse, lever, back down (with her gem). */
function* waterA(c) {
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
  yield* go(c, 13); // hop over Fire, out of the way, and up for the gem
  yield* jump(c, 0);
  yield* go(c, 15, { noHop: true });
  c.flag('water-down');
}

/** Water, from the hall: on top of both stacks, then across the bridge. */
function* waterB(c) {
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
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waterA(c);
  yield* waterB(c);
};

/** Fire, first: call the lift back down after Water's ride up. */
function* fireA(c) {
  // 1. Wait for Water to be up, then call the lift back down and step aside.
  yield* until(c, () => c.has('water-up'), 0, 1200, 'Water up');
  yield* go(c, 20, { noHop: true, tol: 1.5 });
  yield* interact(c);
  yield* go(c, 17, { noHop: true });
  yield* until(c, () => lift(c).y === LIFT_FOOT, 0, 600, 'the lift at the foot');
}

/** Fire, from the hall with the lift at the foot: bottom of the first stack, top of the second. */
function* fireB(c) {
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
  yield* go(c, 23, { noHop: true }); // the gem over the gateway
  yield* jump(c, 0);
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
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* fireA(c);
  yield* fireB(c);
};

/** Earth, first: the gem in his corner while the gate is shut. */
function* earthA(c) {
  // 0. While the gate is shut: the gem over the far end of my corner of the hall.
  yield* go(c, 28, { noHop: true });
  yield* jump(c, 0);
}

/** Earth, from the east of the hall: middle of the first stack, bottom of the second, plate, home. */
function* earthB(c) {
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
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* earthA(c);
  yield* earthB(c);
};

// ---- Shortcuts that must fail ---------------------------------------------------------------

/** Water's first trip, as in the solution: up alone, douse, lever, back down and aside. */
function* waterPrelim(c) {
  yield* go(c, 20, { noHop: true, tol: 1.5 });
  yield* pullAndRide(c);
  yield* outWest(c);
  c.flag('water-up');
  yield* until(c, () => c.ent('fw').s.gone === 1, IN_LEFT, 300, 'the firewall');
  yield* go(c, 14, { noHop: true });
  yield* interact(c);
}

/** Fire calls the lift back down after Water's first ride and steps aside. */
function* fireCalls(c) {
  yield* until(c, () => c.has('water-up'), 0, 1200, 'Water up');
  yield* go(c, 20, { noHop: true, tol: 1.5 });
  yield* interact(c);
  yield* go(c, 17, { noHop: true });
  yield* until(c, () => lift(c).y === LIFT_FOOT, 0, 600, 'the lift at the foot');
}

/** Water, alone on the lift at the roof: wait for Fire to call it down and climb on, ride, follow him west. */
function* waterRidesWithFire(c) {
  yield* until(c, () => c.has('fire-on-water') && lift(c).y === LIFT_FOOT, 0, 4000, 'Fire on my head at the foot');
  yield* pullAndRide(c);
  yield* until(c, () => c.player('fire').x < 18.4 * TILE, 0, 600, 'Fire off first');
  yield* outWest(c);
  yield* until(c, () => c.ent('bridge').s.open === 0 && c.player('fire').x < 9 * TILE, 0, 2000, 'the bridge and Fire ahead');
  yield* go(c, 6, { noHop: true });
  c.flag('water-home');
}

/** Fire, in Earth's room: down the grating, call the lift (Water on it), climb on her, ride, cross, home. */
function* fireFromEarthsRoom(c) {
  yield* dropThrough(c, 25);
  yield* go(c, 20, { tol: 1.5 });
  yield* interact(c);
  yield* go(c, 18, { noHop: true });
  yield* until(c, () => lift(c).y === LIFT_FOOT, 0, 900, 'the lift at the foot');
  yield* climbOnto(c, 'water');
  yield* centre(c);
  c.flag('fire-on-water');
  yield* until(c, () => lift(c).y < 400, 0, 300, 'the lift to rise');
  yield* liftStill(c, 'the lift to park');
  yield* until(c, () => c.tx <= 18.9 && c.me.grounded === 1 && c.bottom === 6 * TILE, IN_LEFT, 300, 'the top tunnel');
  yield* go(c, 13.5, { noHop: true });
  yield* until(c, () => c.ent('bridge').s.open === 0, 0, 2000, 'the bridge');
  yield* go(c, 4, { noHop: true });
  c.flag('fire-home');
}

/** Earth, in his room: on the plate until both are home, then up his stairs. */
function* earthPlateThenHome(c) {
  yield* go(c, 23, { noHop: true });
  yield* until(c, () => c.has('water-home') && c.has('fire-home') && c.ent('stairs').s.open >= 2 * TILE, 0, 6000, 'both home and the stairs open');
  yield* earthHome(c);
}

// 1. One ride for both rooms: Earth at the bottom, and Fire slips through the low door behind him
//    while it rests on Earth's head. If it worked, Fire would light the torch on the same ride.
const followEarth = {
  water: function* (c) {
    yield* waterPrelim(c);
    yield* dropThrough(c, 18);
    yield* go(c, 15);
    c.flag('water-down');
    yield* until(c, () => c.has('fire-on-earth'), 0, 1500, 'Fire on Earth');
    yield* climbOnto(c, 'fire');
    yield* centre(c);
    c.flag('w-top');
    yield* until(c, () => c.has('earth-leaving'), 0, 1500, 'Earth leaving');
    yield* waterRidesWithFire(c);
  },
  fire: function* (c) {
    yield* fireCalls(c);
    yield* until(c, () => c.has('earth-on'), 0, 1500, 'Earth on the platform');
    yield* climbOnto(c, 'earth');
    yield* centre(c);
    c.flag('fire-on-earth');
    yield* until(c, () => c.has('earth-leaving'), 0, 1500, 'Earth leaving');
    for (let t = 0; t < 240 && c.tx < 22.4; t++) yield IN_RIGHT;
    if (c.tx < 22) throw new Error(`fire could not follow Earth through the low door (at ${c.tx.toFixed(1)}, ${(c.bottom / TILE).toFixed(2)})`);
    yield* until(c, () => c.ent('torch').s.on === 1, IN_RIGHT, 120, 'the torch');
    yield* fireFromEarthsRoom(c);
  },
  earth: function* (c) {
    yield* until(c, () => c.ent('gate').s.open >= 4 * TILE && c.has('water-down') && lift(c).y === LIFT_FOOT && c.player('fire').x < 18 * TILE, 0, 2500, 'the gate and the lift');
    yield* go(c, 20, { noHop: true, tol: 1.5 });
    c.flag('earth-on');
    yield* until(c, () => c.has('w-top'), 0, 1500, 'both on my head');
    yield* pullAndRide(c);
    yield* until(c, () => c.tx >= 21.5, IN_RIGHT, 200, 'the doorway');
    c.flag('earth-leaving');
    for (let t = 0; t < 40; t++) yield 0; // stand in the doorway: the door rests on my head
    yield* earthPlateThenHome(c);
  },
};

// 2. The same the other way round: Fire at the bottom stands in the doorway, Earth follows him in
//    on the first ride, so the second ride is never needed.
const followFire = {
  water: function* (c) {
    yield* waterPrelim(c);
    yield* dropThrough(c, 18);
    yield* go(c, 15);
    c.flag('water-down');
    yield* until(c, () => c.has('earth-on-fire'), 0, 1500, 'Earth on Fire');
    yield* climbOnto(c, 'earth');
    yield* centre(c);
    c.flag('water-on-earth');
    yield* until(c, () => c.has('earth-in'), 0, 1500, 'Earth in');
    yield* waterRidesWithFire(c);
  },
  fire: function* (c) {
    yield* fireCalls(c);
    yield* until(c, () => c.has('water-down') && c.ent('gate').s.open >= 4 * TILE, 0, 1500, 'Water down and the gate open');
    yield* go(c, 20, { noHop: true, tol: 1.5 });
    c.flag('fire-on');
    yield* until(c, () => c.has('water-on-earth'), 0, 1500, 'both on my head');
    yield* pullAndRide(c);
    yield* until(c, () => c.tx >= 21.5, IN_RIGHT, 200, 'the doorway');
    c.flag('fire-leaving');
    for (let t = 0; t < 40; t++) yield 0;
    yield* until(c, () => c.tx >= 24.2, IN_RIGHT, 200, 'past the torch');
    yield* until(c, () => c.has('earth-in'), 0, 600, 'Earth in');
    yield* fireFromEarthsRoom(c);
  },
  earth: function* (c) {
    yield* until(c, () => c.ent('gate').s.open >= 4 * TILE && c.has('fire-on'), 0, 2500, 'the gate and Fire on the lift');
    yield* climbOnto(c, 'fire', 1);
    yield* centre(c);
    c.flag('earth-on-fire');
    yield* until(c, () => c.has('fire-leaving'), 0, 1500, 'Fire leaving');
    for (let t = 0; t < 240 && c.tx < 22.3; t++) yield IN_RIGHT;
    if (c.tx < 22) throw new Error(`earth could not follow Fire through the low door (at ${c.tx.toFixed(1)}, ${(c.bottom / TILE).toFixed(2)})`);
    c.flag('earth-in');
    yield* earthPlateThenHome(c);
  },
};

// 3. Water stays upstairs after the firewall: Earth tries the low door with only Fire on his head.
const twoHigh = {
  water: function* (c) {
    yield* waterPrelim(c);
    for (let t = 0; t < 3000; t++) yield 0;
  },
  fire: function* (c) {
    yield* fireCalls(c);
    yield* until(c, () => c.has('earth-on'), 0, 1500, 'Earth on the platform');
    yield* climbOnto(c, 'earth');
    yield* centre(c);
    c.flag('fire-on-earth');
    for (let t = 0; t < 3000; t++) yield 0;
  },
  earth: function* (c) {
    yield* until(c, () => c.ent('gate').s.open >= 4 * TILE && lift(c).y === LIFT_FOOT && c.player('fire').x < 18 * TILE, 0, 2500, 'the gate and the lift');
    yield* go(c, 20, { noHop: true, tol: 1.5 });
    c.flag('earth-on');
    yield* until(c, () => c.has('fire-on-earth'), 0, 1500, 'Fire on my head');
    yield* pullAndRide(c);
    for (let t = 0; t < 240 && c.tx < 22.3; t++) yield IN_RIGHT;
    if (c.tx < 22) throw new Error(`earth could not get out at the low door two high (at ${c.tx.toFixed(1)}, ${(c.bottom / TILE).toFixed(2)})`);
    yield* earthPlateThenHome(c);
  },
};

// 4. Earth alone, leaning right the whole way up, to catch the low door as the lift goes past it.
const earthAlone = {
  water: function* (c) {
    yield* waterPrelim(c);
    for (let t = 0; t < 3000; t++) yield 0;
  },
  fire: function* (c) {
    yield* fireCalls(c);
    for (let t = 0; t < 3000; t++) yield 0;
  },
  earth: function* (c) {
    yield* until(c, () => c.ent('gate').s.open >= 4 * TILE && lift(c).y === LIFT_FOOT && c.player('fire').x < 18 * TILE, 0, 2500, 'the gate and the lift');
    yield* go(c, 20, { noHop: true, tol: 1.5 });
    yield* interact(c);
    yield* until(c, () => lift(c).y < 12 * TILE, 0, 300, 'the lift up the shaft');
    for (let t = 0; t < 400 && c.tx < 22.3; t++) yield IN_RIGHT;
    if (c.tx < 22) throw new Error(`earth could not get out at the low door alone (at ${c.tx.toFixed(1)}, ${(c.bottom / TILE).toFixed(2)})`);
    yield* earthPlateThenHome(c);
  },
};

// 5. Fire and Water jump the pit in the top tunnel instead of waiting for Earth's bridge.
const jumpThePit = {
  water,
  fire: function* (c) {
    // the solution up to the top tunnel on the second ride
    yield* until(c, () => c.has('water-up'), 0, 1200, 'Water up');
    yield* go(c, 20, { noHop: true, tol: 1.5 });
    yield* interact(c);
    yield* go(c, 17, { noHop: true });
    yield* until(c, () => lift(c).y === LIFT_FOOT, 0, 600, 'the lift at the foot');
    yield* until(c, () => c.has('water-down') && c.ent('gate').s.open >= 4 * TILE, 0, 1500, 'Water down');
    yield* go(c, 20, { noHop: true, tol: 1.5 });
    c.flag('fire-on');
    yield* until(c, () => c.has('water-on-earth'), 0, 1500, 'both on my head');
    yield* pullAndRide(c);
    yield* until(c, () => c.tx >= 22.4, IN_RIGHT, 200, 'the low door');
    yield* until(c, () => c.ent('torch').s.on === 1, IN_RIGHT, 60, 'the torch');
    c.flag('fire-off');
    yield* dropThrough(c, 25);
    yield* go(c, 20, { tol: 1.5 });
    yield* interact(c);
    yield* go(c, 18, { noHop: true });
    yield* until(c, () => lift(c).y === LIFT_FOOT, 0, 600, 'the lift at the foot again');
    yield* climbOnto(c, 'water');
    yield* centre(c);
    c.flag('fire-on-top');
    yield* until(c, () => c.has('water-out'), 0, 3000, 'Water off on top');
    yield* until(c, () => c.tx <= 18.9 && c.me.grounded === 1 && c.bottom === 6 * TILE, IN_LEFT, 300, 'the top tunnel');
    // the running jump, with the bridge still pulled in
    yield* go(c, 17, { noHop: true });
    for (let t = 0; t < 120; t++) {
      yield IN_LEFT | (c.tx < 13.6 && t < 100 ? IN_JUMP : 0);
      if (c.tx < 13 && c.me.grounded === 1) break;
    }
    yield* until(c, () => c.me.grounded === 1, IN_LEFT, 200, 'landing');
    if (c.tx > 8.9 || c.bottom !== 6 * TILE) throw new Error(`fire could not jump the pit: he fell in (landed at ${c.tx.toFixed(1)}, ${(c.bottom / TILE).toFixed(2)})`);
    yield* go(c, 4, { noHop: true });
    c.flag('fire-home');
  },
  earth: function* (c) {
    yield* until(c, () => c.ent('gate').s.open >= 4 * TILE && c.has('fire-on'), 0, 2500, 'the gate and Fire on the lift');
    yield* climbOnto(c, 'fire', 1);
    yield* centre(c);
    c.flag('earth-on-fire');
    yield* until(c, () => c.has('fire-on-top'), 0, 3000, 'Fire on top of Water');
    yield* pullAndRide(c);
    yield* until(c, () => c.tx >= 22.3, IN_RIGHT, 200, 'the low door');
    c.flag('earth-off');
    // inside the room but off the plate: no bridge (back up against the shut low door)
    yield* until(c, () => c.ent('low').s.open === 0, 0, 120, 'the low door shut');
    yield* wait(c, 40, IN_LEFT);
    for (let t = 0; t < 300; t++) {
      if (c.ent('hatchkey').s.on) throw new Error('the cheat script is standing on the plate');
      if (c.has('fire-home')) break;
      yield IN_LEFT;
    }
    yield* until(c, () => c.has('water-home') && c.has('fire-home'), 0, 6000, 'both across');
    yield* earthHome(c);
  },
};

/** The pieces, for recovery.mjs. */
export const parts = { LIFT_FOOT, lift, liftStill, centre, outWest, dropThrough, earthHome, pullAndRide, waterA, waterB, fireA, fireB, earthA, earthB };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [
        { name: 'Fire follows Earth through the low door (one ride for torch and plate)', scripts: followEarth },
        { name: 'Earth follows Fire through the low door on the first ride', scripts: followFire },
        { name: 'Water stays upstairs: Earth tries the low door two high', scripts: twoHigh },
        { name: 'Earth rides alone, leaning on the low door as it passes', scripts: earthAlone },
        { name: 'Fire jumps the pit instead of waiting for the bridge', scripts: jumpThePit },
      ],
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
