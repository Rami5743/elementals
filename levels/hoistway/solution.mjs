// Hoistway: four rides of one rope. Weights on the rope: Air 1/2, Fire 1, Water 1, Earth 2,
// crate 1, boulder 3. X is the left pan (it starts at the top), Y the right one.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, waitFlag, wait } from '../../kit.mjs';

const RANGE = 13 * TILE;
const xDown = (c) => c.ent('rope').s.d >= RANGE - 1;   // X at the bottom, Y at the top
const xUp = (c) => c.ent('rope').s.d <= 1;             // X at the top, Y at the bottom

/** Hop along to tile x: over a partner or the boulder. */
function* bound(c, x, hold = 14, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 10 && c.me.grounded === 1) return;
    if (c.me.grounded === 1) h = hold;
    yield (d > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(2)})`);
}

/** From the lower hall (side 'L' or 'R'), up the updraft and out of the window on side `to`. */
function* up(c, from, to, tag) {
  if (from === 'L') {
    yield* go(c, 15);
    yield* jump(c, 1, { steerUntil: 16.2 });
    yield* until(c, () => c.me.y < 15 * TILE, IN_RIGHT, 900, `${c.me.element} into the updraft from the left`);
  } else {
    yield* go(c, 22);
    yield* jump(c, -1, { steerUntil: 21.8 });
    yield* until(c, () => c.me.y < 15 * TILE, IN_LEFT, 900, `${c.me.element} into the updraft from the right`);
  }
  if (tag) c.flag(tag);
  yield* until(c, () => c.me.y <= TILE + 2, 0, 900, `${c.me.element} to the top of the updraft`);
  if (to === 'L') yield* until(c, () => c.tx <= 16.4, IN_LEFT, 300, `${c.me.element} out of the left window`);
  else yield* until(c, () => c.tx >= 21.6, IN_RIGHT, 300, `${c.me.element} out of the right window`);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 6 * TILE, 0, 300, `${c.me.element} to land upstairs`);
}

// ---------------------------------------------------------------------------------------------
// Air: half a weight, and it never leaves the right pan until the gate has latched. With the
// crate it is the ballast that makes Fire + Water (2) outweigh the pan, and later the stone (3).
const air = function* (c) {
  yield* waitFlag(c, 'crate_on');
  yield* go(c, 37);
  yield* jump(c, 1, { steerUntil: 38.2 });                       // onto the crate
  yield* until(c, () => c.me.grounded === 1 && c.bottom < 18.6 * TILE, 0, 300, 'Air on the crate');
  c.flag('air_on');
  yield* waitFlag(c, 'latched');
  yield* until(c, () => xDown(c) === false && xUp(c), 0, 2000, 'Air back down on the crate');
  yield* bound(c, 33);                                           // over Water and Fire, off the pan
  c.flag('A_off');
  yield* up(c, 'R', 'R', 'A_home_lift');
  yield* go(c, 24);
  yield* jump(c, 0, { hold: 30 });                               // the gem under the roof
  yield* go(c, 23);
};

// Water: brings the crate, then works the rope with Fire.
const water = function* (c) {
  // the crate onto the right pan, hard against the wall
  yield* go(c, 30);
  yield* until(c, () => c.ent('crate').s.x >= 38 * TILE - 1, IN_RIGHT, 900, 'the crate to the wall');
  yield* go(c, 33);
  c.flag('crate_on');
  yield* waitFlag(c, 'air_on');
  // ride 1: Fire and Water on X at the top outweigh Air and the crate (2 against 1.5)
  yield* up(c, 'R', 'L');
  yield* waitFlag(c, 'F_onX');
  yield* go(c, 2.6);
  yield* until(c, () => xDown(c), 0, 600, 'X to come down (ride 1)');
  c.flag('r1');
  // Earth loads the stone beside us; then we hop off over it
  yield* waitFlag(c, 'loaded');
  yield* bound(c, 6.5);
  c.flag('W_off1');
  // ride 2: up again, onto Y at the top: Air, crate, Fire, Water = 3.5 against the stone's 3
  yield* up(c, 'L', 'R');
  yield* go(c, 37.1, { tol: 5 });
  c.flag('W_onY2');
  yield* until(c, () => xUp(c), 0, 900, 'the stone to go up (ride 2)');
  c.flag('r2');
  // ride 3: Earth boards beside us; then off again (Fire first), back up, to the right
  yield* waitFlag(c, 'E_on');
  yield* waitFlag(c, 'F_off2');
  yield* go(c, 33);
  c.flag('W_off2');
  yield* up(c, 'R', 'R');
  // ride 4: once Fire is off X, Water and then Fire step onto Y: 3.5 against the stone again
  yield* waitFlag(c, 'F_offX');
  yield* until(c, () => xDown(c), 0, 2000, 'Y up again');
  yield* go(c, 37.1, { tol: 5 });
  c.flag('W_onY4');
  yield* waitFlag(c, 'latched');
  yield* until(c, () => xUp(c), 0, 900, 'Y down (ride 4)');
  yield* waitFlag(c, 'A_off');
  yield* go(c, 33);
  yield* waitFlag(c, 'A_home_lift');
  yield* up(c, 'R', 'L');
  yield* go(c, 11);
};

// Fire: the other half of every counterweight.
const fire = function* (c) {
  yield* up(c, 'L', 'L');
  yield* waitFlag(c, 'air_on');
  yield* go(c, 1.4);
  c.flag('F_onX');
  yield* until(c, () => xDown(c), 0, 900, 'X to come down (ride 1)');
  yield* waitFlag(c, 'W_off1');
  yield* bound(c, 7.5);
  // ride 2
  yield* up(c, 'L', 'R');
  yield* waitFlag(c, 'W_onY2');
  yield* go(c, 36.25, { tol: 5 });
  yield* until(c, () => xUp(c), 0, 900, 'the stone to go up (ride 2)');
  // ride 3: off Y (over Earth), back up, and onto the stone on X: 4 against Air, crate, Earth 3.5
  yield* waitFlag(c, 'E_on');
  yield* go(c, 33);
  c.flag('F_off2');
  yield* up(c, 'R', 'L');
  yield* waitFlag(c, 'W_off2');
  yield* go(c, 5);
  yield* jump(c, -1, { steerUntil: 3.6 });                       // onto the stone
  yield* until(c, () => xDown(c), 0, 900, 'X to come down (ride 3)');
  c.flag('r3');
  // ride 4: off the stone, back up, onto Y beside Water. Not before Earth is off Y at the top:
  // a bare stone (3) against Air, crate and Earth (3.5) would take Earth straight back down.
  yield* waitFlag(c, 'E_top');
  yield* bound(c, 7);
  c.flag('F_offX');
  yield* up(c, 'L', 'R');
  yield* waitFlag(c, 'W_onY4');
  yield* go(c, 36.25, { tol: 5 });
  yield* until(c, () => xUp(c), 0, 900, 'the stone to go up (ride 4)');
  yield* until(c, () => c.ent('gate').s.open >= TILE - 2, 0, 600, 'the trapdoor to latch open');
  c.flag('latched');
  // Air and Water step off; the pan then carries Fire (and the crate) back up.
  yield* until(c, () => xDown(c), 0, 1500, 'Y to carry Fire back up');
  yield* bound(c, 31);                                           // over the open pit
  yield* go(c, 25);
};

// Earth: loads the stone, then rides up against it.
const earth = function* (c) {
  yield* waitFlag(c, 'r1');
  yield* go(c, 8);
  yield* until(c, () => c.tx <= 4.9, IN_LEFT, 900, 'Earth to push the stone onto X');
  yield* go(c, 8);
  c.flag('loaded');
  yield* waitFlag(c, 'r2');
  yield* go(c, 35.42, { tol: 4 });                                         // through the crawlway, onto Y
  c.flag('E_on');
  yield* until(c, () => xDown(c), 0, 3000, 'Y to go up with Earth (ride 3)');
  yield* go(c, 27);                                              // onto the plate upstairs
  if (c.bottom !== 6 * TILE) throw new Error('Earth is not upstairs');
  c.flag('E_top');
  yield* until(c, () => c.ent('gate').s.open >= TILE - 2, 0, 4000, 'the trapdoor');
  yield* go(c, 33);                                              // down into the pit: home
};

// ---------------------------------------------------------------------------------------------
// Shortcuts that must fail. Each plays the honest first two rides (the stone goes up on X while
// Air, the crate, Fire and Water ride Y down) and then tries to get Earth upstairs another way.

function* airBoards(c) {
  yield* waitFlag(c, 'crate_on');
  yield* go(c, 37);
  yield* jump(c, 1, { steerUntil: 38.2 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom < 18.6 * TILE, 0, 300, 'Air on the crate');
  c.flag('air_on');
}
function* waterRides12(c) {
  yield* go(c, 30);
  yield* until(c, () => c.ent('crate').s.x >= 38 * TILE - 1, IN_RIGHT, 900, 'the crate to the wall');
  yield* go(c, 33);
  c.flag('crate_on');
  yield* waitFlag(c, 'air_on');
  yield* up(c, 'R', 'L');
  yield* waitFlag(c, 'F_onX');
  yield* go(c, 2.6);
  yield* until(c, () => xDown(c), 0, 600, 'X to come down (ride 1)');
  c.flag('r1');
  yield* waitFlag(c, 'loaded');
  yield* bound(c, 6.5);
  c.flag('W_off1');
  yield* up(c, 'L', 'R');
  yield* go(c, 37.1, { tol: 5 });
  c.flag('W_onY2');
  yield* until(c, () => xUp(c), 0, 1500, 'the stone to go up (ride 2)');
  c.flag('r2');
}
function* fireRides12(c) {
  yield* up(c, 'L', 'L');
  yield* waitFlag(c, 'air_on');
  yield* go(c, 1.4);
  c.flag('F_onX');
  yield* until(c, () => xDown(c), 0, 900, 'X to come down (ride 1)');
  yield* waitFlag(c, 'W_off1');
  yield* bound(c, 7.5);
  yield* up(c, 'L', 'R');
  yield* waitFlag(c, 'W_onY2');
  yield* go(c, 36.25, { tol: 5 });
  yield* until(c, () => xUp(c), 0, 1500, 'the stone to go up (ride 2)');
}
function* earthLoads(c) {
  yield* waitFlag(c, 'r1');
  yield* go(c, 8);
  yield* until(c, () => c.tx <= 4.9, IN_LEFT, 900, 'Earth to push the stone onto X');
  yield* go(c, 8);
  c.flag('loaded');
}
/** Earth, somehow in the updraft: up, out to the right, onto the plate, and home. */
function* earthFinishesFromTheWind(c) {
  yield* until(c, () => c.me.y <= TILE + 2, 0, 900, 'Earth to the top of the updraft');
  yield* until(c, () => c.tx >= 21.6, IN_RIGHT, 300, 'Earth out of the right window');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'Earth to land');
  yield* go(c, 27);
  yield* until(c, () => c.ent('gate').s.open >= TILE - 2, 0, 900, 'the trapdoor');
  c.flag('latched2');
  yield* go(c, 33);
}
/** Fire and Water, still on Y at the bottom, wait for the latch and go home. */
const fireHome = function* (c) {
  yield* fireRides12(c);
  yield* waitFlag(c, 'latched2');
  yield* go(c, 33);
  yield* up(c, 'R', 'R', 'F_lift2');
  yield* go(c, 25);
};
const waterHome = function* (c) {
  yield* waterRides12(c);
  yield* waitFlag(c, 'F_lift2');
  yield* go(c, 33);
  yield* up(c, 'R', 'L', 'W_lift2');
  yield* go(c, 11);
};
const airHome = function* (c) {
  yield* airBoards(c);
  yield* waitFlag(c, 'W_lift2');
  yield* bound(c, 33);
  yield* up(c, 'R', 'R');
  yield* go(c, 24);
  yield* jump(c, 0, { hold: 30 });
  yield* go(c, 23);
};

// 1. Earth walks into the updraft against the belt.
const earthAgainstTheBelt = function* (c) {
  yield* earthLoads(c);
  yield* waitFlag(c, 'r2');
  yield* go(c, 15);
  yield* jump(c, 1, { steerUntil: 16.2 });
  yield* until(c, () => c.me.y < 15 * TILE, IN_RIGHT, 1500, 'Earth to walk against the belt into the updraft');
  yield* earthFinishesFromTheWind(c);
};

// 2. Earth on Air's head: Air carries it onto the ledge and into the opening. (Fire, Water and
//    the crate stay on Y and still balance the stone, so Air is free to help.)
const airCarriesEarth = function* (c) {
  yield* airBoards(c);
  yield* waitFlag(c, 'r2');
  yield* bound(c, 33);
  yield* go(c, 14);
  c.flag('A_ready');
  yield* waitFlag(c, 'E_jump');
  yield* go(c, 12.5, { noHop: true });                           // under Earth while it is in the air
  yield* waitFlag(c, 'E_onA');
  yield* go(c, 15, { noHop: true });
  yield* jump(c, 1, { steerUntil: 16.2 });                       // onto the ledge, carrying Earth
  yield* until(c, () => c.me.y < 15 * TILE, IN_RIGHT, 900, 'Air into the updraft');
  yield* until(c, () => c.me.y <= TILE + 2, 0, 900, 'Air to the top');
  yield* until(c, () => c.tx >= 21.6, IN_RIGHT, 300, 'Air out of the right window');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'Air to land');
  yield* go(c, 24);
  yield* jump(c, 0, { hold: 30 });
  yield* waitFlag(c, 'W_lift2');
  yield* go(c, 23);
};
const earthOnAir = function* (c) {
  yield* earthLoads(c);
  yield* waitFlag(c, 'r2');
  yield* go(c, 12.5);
  yield* waitFlag(c, 'A_ready');
  c.flag('E_jump');
  yield* jump(c, 0, { hold: 30 });                               // Air walks in underneath
  if (c.bottom > 18.5 * TILE) throw new Error("Earth did not land on Air's head");
  c.flag('E_onA');
  yield* until(c, () => c.me.y < 13 * TILE, 0, 1500, "Earth to be carried into the updraft on Air's head");
  yield* earthFinishesFromTheWind(c);
};

// 3. Earth stays on X with the stone, and Fire, Water, Air and the crate pull against both.
const earthRidesWithTheStone = function* (c) {
  yield* waitFlag(c, 'r1');
  yield* go(c, 8);
  yield* until(c, () => c.tx <= 4.9, IN_LEFT, 900, 'Earth to push the stone onto X');
  yield* go(c, 6);
  yield* jump(c, -1, { steerUntil: 3.6 });                       // ... and climbs onto it, on the pan
  if (c.bottom > 18.2 * TILE) throw new Error('Earth is not on the stone');
  c.flag('loaded');
  yield* until(c, () => xUp(c), 0, 3000, 'Earth and the stone to ride up together');
  yield* go(c, 6);
  yield* go(c, 27);
};

// 4. No Air in the ballast: Fire, Water and the crate against the stone.
const airGoesHome = function* (c) {
  yield* waitFlag(c, 'crate_on');
  c.flag('air_on');
  yield* up(c, 'R', 'R');
  yield* go(c, 24);
  yield* jump(c, 0, { hold: 30 });
  yield* go(c, 23);
};

export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Earth walks against the belt into the updraft', scripts: { fire: fireHome, water: waterHome, air: airHome, earth: earthAgainstTheBelt }, maxTicks: 12000 },
        { name: 'Air carries Earth on its head into the updraft', scripts: { fire: fireHome, water: waterHome, air: airCarriesEarth, earth: earthOnAir }, maxTicks: 12000 },
        { name: 'Earth rides up beside the stone', scripts: { fire: fireHome, water: waterHome, air: airHome, earth: earthRidesWithTheStone }, maxTicks: 12000 },
        { name: 'Fire, Water and the crate pull the stone up without Air', scripts: { fire, water, air: airGoesHome, earth }, maxTicks: 12000 },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Half of every counterweight: rides X down, Y down, sits on the stone to bring Earth up, and Y down again.',
      water: 'Brings the crate to the right pan, then the other half of every counterweight.',
      earth: 'The only one who can load the stone, and the one load the stone must bring up.',
      air: 'Half a weight that never gets off the right pan: the tip that beats the stone.',
    },
  },
};
