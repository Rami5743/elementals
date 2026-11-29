// Hoistway: six rides of one rope. On the rope Air weighs 1/2, Fire 1, Water 1, Earth 2, the crate 1
// and a boulder 3. X is the left cage (it starts at the top), Y the right one, which carries a
// boulder of its own wedged against the wall and so always weighs 3.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, waitFlag } from '../../kit.mjs';

const RANGE = 14 * TILE;
const xDown = (c) => c.ent('rope').s.d >= RANGE - 1;   // X at the bottom, Y at the top
const xUp = (c) => c.ent('rope').s.d <= 1;             // X at the top, Y at the bottom

/** Hop along to tile x: over a partner, the boulder or the crate. */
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

/** From the lower hall (side 'L' or 'R' of the updraft), up it and out of the window on side `to`. */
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
// Air: half a weight, and it rides X for five rides. It is the half that lets Fire, Water and
// the crate (3) beat the ballast (3), and later the stone, Fire and Water (5) beat Earth and the
// ballast (5).
const air = function* (c) {
  yield* up(c, 'R', 'L', 'A_lift1');
  yield* go(c, 7);                                               // onto X
  c.flag('A_on');
  // rides 1-5 on X; step off at the bottom after ride 5, once Earth is off Y upstairs
  yield* waitFlag(c, 'E_top');
  yield* until(c, () => xDown(c), 0, 600, 'X at the bottom (after ride 5)');
  yield* bound(c, 11);                                           // over the stone, out of the pocket
  c.flag('A_off5');
  yield* up(c, 'L', 'R', 'A_lift5');
  yield* go(c, 24);
  yield* jump(c, 0, { hold: 30 });                               // the gem under the roof
  yield* go(c, 23);
};

// Water: the tip of every balance.
const water = function* (c) {
  // ride 1: Air, Water, Fire and the crate on X (3.5) beat the ballast (3)
  yield* waitFlag(c, 'A_on');
  yield* up(c, 'R', 'L');
  yield* go(c, 8);
  c.flag('W_on');
  yield* until(c, () => xDown(c), 0, 1500, 'X to come down (ride 1)');
  c.flag('r1');
  // ride 2: Earth boards beside us; Water and Fire step off; Water on Y (4) beats Air, crate, Earth (3.5)
  yield* waitFlag(c, 'E_onX');
  yield* bound(c, 11);
  c.flag('W_off1');
  yield* up(c, 'L', 'R');
  yield* waitFlag(c, 'F_off1');
  yield* go(c, 36);
  yield* until(c, () => xUp(c), 0, 900, 'Earth to go up on X (ride 2)');
  c.flag('r2');
  // rides 3 and 4 carry Water down and up again on Y; ride 5: off Y (Earth is on it), up, onto X
  yield* waitFlag(c, 'E_onY');
  yield* bound(c, 32);                                           // over Earth, out of the pocket
  yield* up(c, 'R', 'L');
  yield* go(c, 6);                                               // onto X beside Fire: 5.5 against 5
  c.flag('W_onX5');
  yield* until(c, () => xDown(c), 0, 900, 'X to come down (ride 5)');
  // off X once Air is, then up and onto Y: 4 against the bare stone, ride 6
  yield* waitFlag(c, 'A_off5');
  yield* bound(c, 11);
  c.flag('W_off5');
  yield* waitFlag(c, 'A_lift5');
  yield* up(c, 'L', 'R');
  yield* waitFlag(c, 'F_off5');
  yield* go(c, 36);
  yield* until(c, () => xUp(c), 0, 900, 'the stone to go up (ride 6)');
  yield* until(c, () => c.ent('gate').s.open >= TILE - 2, 0, 600, 'the trapdoor to latch open');
  c.flag('latched');
  yield* bound(c, 32);
  yield* up(c, 'R', 'L');
  yield* go(c, 13);
};

// Fire: brings the crate onto X, and later the last half of the weight that lifts Earth.
const makeFire = (mode) => function* (c) {
  yield* waitFlag(c, 'W_on');
  yield* up(c, 'L', 'L');
  yield* bound(c, 2);                                            // across X, behind the crate
  yield* until(c, () => c.ent('crate').s.x >= 4 * TILE + 1, IN_RIGHT, 600, 'the crate onto X');
  yield* jump(c, 1, { steerUntil: 4.4 });                        // up onto the crate: ride 1
  yield* until(c, () => xDown(c), 0, 1500, 'X to come down (ride 1)');
  yield* waitFlag(c, 'W_off1');
  yield* bound(c, 11);                                           // off the crate, out of the pocket
  c.flag('F_off1');
  yield* up(c, 'L', 'L');
  if (mode === 'stay') {
    // Earth stays on X with the stone: Fire drops down X's shaft, goes up the other side and
    // joins Water on Y, against Air, the stone and Earth.
    yield* waitFlag(c, 'r3');
    yield* go(c, 9);
    yield* until(c, () => c.me.grounded === 1 && c.bottom > 19 * TILE, 0, 600, 'Fire down onto X');
    yield* bound(c, 11);
    yield* up(c, 'L', 'R');
    yield* go(c, 35);
    yield* until(c, () => xUp(c), 0, 1500, 'Earth and the stone to ride up together');
    return;
  }
  // rides 2-4 happen without Fire. Ride 5: onto X at the top beside Air and the stone.
  yield* waitFlag(c, 'E_onY');
  yield* go(c, 5);
  c.flag('F_onX5');
  yield* until(c, () => xDown(c), 0, 3000, 'X to come down (ride 5)');
  yield* waitFlag(c, 'W_off5');
  yield* bound(c, 11);
  c.flag('F_off5');
  yield* waitFlag(c, 'latched');
  yield* up(c, 'L', 'L');
  yield* go(c, 11);
};

// Earth: rides up to the stone, down with it, and up the other side against it.
const makeEarth = (mode) => function* (c) {
  yield* waitFlag(c, 'r1');
  yield* go(c, 9);                                               // down into the pocket, onto X
  c.flag('E_onX');
  yield* until(c, () => xUp(c), 0, 3000, 'X to carry Earth up (ride 2)');
  // the crate off X to the left, then round to the far side of the stone and push it onto X
  yield* bound(c, 5);                                            // over Air
  yield* until(c, () => c.ent('crate').s.x <= 2 * TILE + 4, IN_LEFT, 600, 'the crate off X');
  yield* bound(c, 13.5);                                         // across X and over the stone
  yield* until(c, () => c.ent('stone').s.x <= 8 * TILE, IN_LEFT, 900, 'the stone onto X');
  yield* until(c, () => xDown(c), 0, 1500, 'X to carry Earth and the stone down (ride 3)');
  c.flag('r3');
  if (mode === 'stay') { yield* until(c, () => xUp(c), 0, 4000, 'Earth and the stone to ride up together'); return; }
  // stepping off sends the stone back up (ride 4)
  yield* bound(c, 11);
  yield* until(c, () => xUp(c), 0, 1500, 'the stone to go up without Earth (ride 4)');
  yield* go(c, 34.5);                                            // through the crawlway, down onto Y
  c.flag('E_onY');
  yield* until(c, () => xDown(c), 0, 3000, 'Y to carry Earth up (ride 5)');
  yield* go(c, 33);                                              // onto the plate beside the shaft
  if (c.bottom !== 6 * TILE) throw new Error('Earth is not upstairs');
  c.flag('E_top');
  yield* until(c, () => c.ent('gate').s.open >= TILE - 2, 0, 6000, 'the trapdoor');
  yield* go(c, 27);                                              // down into the pit: home
};

const fire = makeFire('main');
const earth = makeEarth('main');

// ---------------------------------------------------------------------------------------------
// Shortcuts that must fail.

const idle = function* (c) { yield* until(c, () => false, 0, 3000, 'nothing'); };
const outOfTheWay = (x) => function* (c) { yield* go(c, x); yield* until(c, () => false, 0, 3000, 'nothing'); };

// 1. Earth walks into the updraft against the belt.
const earthAgainstTheBelt = function* (c) {
  yield* go(c, 15);
  yield* jump(c, 1, { steerUntil: 16.2 });
  yield* until(c, () => c.me.y < 15 * TILE, IN_RIGHT, 1500, 'Earth to walk against the belt into the updraft');
  yield* until(c, () => c.me.y <= TILE + 2, 0, 900, 'Earth to the top of the updraft');
};

// 2. Earth on Air's head: Air carries it onto the ledge and into the opening.
const airCarriesEarth = function* (c) {
  yield* until(c, () => c.player('fire').x > 28 * TILE && c.player('water').x > 28 * TILE, 0, 600, 'Fire and Water out of the way');
  yield* go(c, 14);
  c.flag('A_ready');
  yield* waitFlag(c, 'E_jump');
  yield* go(c, 12.5, { noHop: true });                           // under Earth while it is in the air
  yield* waitFlag(c, 'E_onA');
  yield* go(c, 15, { noHop: true });
  yield* jump(c, 1, { steerUntil: 16.2 });                       // onto the ledge, carrying Earth
  yield* until(c, () => c.me.y < 15 * TILE, IN_RIGHT, 900, 'Air into the updraft');
};
const earthOnAir = function* (c) {
  yield* go(c, 12.5);
  yield* waitFlag(c, 'A_ready');
  c.flag('E_jump');
  yield* jump(c, 0, { hold: 30 });                               // Air walks in underneath
  if (c.bottom > 18.5 * TILE) throw new Error("Earth did not land on Air's head");
  c.flag('E_onA');
  yield* until(c, () => c.me.y < 13 * TILE, 0, 1500, "Earth to be carried into the updraft on Air's head");
};

// 3. Fire, upstairs, pushes the stone onto X instead of Earth.
const firePushesTheStone = function* (c) {
  yield* up(c, 'L', 'L');
  yield* go(c, 14);
  yield* until(c, () => c.ent('stone').s.x <= 8 * TILE, IN_LEFT, 900, 'the stone to move for Fire');
};

// 4. Air, Fire and Water ride X down without the crate: 2.5 against the ballast's 3.
const fireNoCrate = function* (c) {
  yield* waitFlag(c, 'W_on');
  yield* up(c, 'L', 'L');
  yield* go(c, 5);
  yield* until(c, () => xDown(c), 0, 1500, 'X to come down without the crate');
};

export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Earth walks against the belt into the updraft', scripts: { fire: idle, water: idle, air: idle, earth: earthAgainstTheBelt } },
        { name: 'Air carries Earth on its head into the updraft', scripts: { fire: outOfTheWay(30), water: outOfTheWay(32), air: airCarriesEarth, earth: earthOnAir } },
        { name: 'Fire pushes the stone onto the cage', scripts: { fire: firePushesTheStone, water: idle, air: idle, earth: idle } },
        { name: 'Air, Fire and Water ride down without the crate', scripts: { fire: fireNoCrate, water, air, earth: idle } },
        { name: 'Earth rides back up beside the stone', scripts: { fire: makeFire('stay'), water, air, earth: makeEarth('stay') }, maxTicks: 12000 },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Pushes the crate onto the left cage, and is the weight that finally lifts Earth.',
      water: 'Tips every balance: brings Earth up, sends the stone up twice.',
      earth: 'The only one who can push the stone: rides up to it, down with it, and up the other side against it.',
      air: 'Half a weight that rides the left cage for five rides: the difference in two balances.',
    },
  },
};
