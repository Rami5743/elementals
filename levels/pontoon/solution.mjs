// Pontoon: a float only moves for the one who can stand in the liquid beside it.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, leap, drop, until, wait, waitFlag } from '../../kit.mjs';

const FLOOR_CANAL = 19 * TILE; // feet of anyone standing in the canal
const FLOOR_HALL = 17 * TILE; // feet of anyone standing in the upper hall

/** Drop through the hatch you stand on and wait to land in the canal. */
function* dropIn(c) {
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= FLOOR_CANAL - 1, 0, 120, 'landing in the canal');
}

/** Stand under hatch x in the canal and jump up through it onto the hall floor. */
function* climbOut(c, x) {
  yield* go(c, x, { noHop: true });
  for (let t = 0; t < 4; t++) {
    yield IN_JUMP;
  }
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= FLOOR_HALL + 1, IN_JUMP, 120, `climbing out at ${x}`);
  yield 0;
}

/** Hop the sludge under a door at x, going right. */
function* hopSludge(c, x) {
  yield* go(c, x - 0.9, { tol: 3 });
  yield* jump(c, 1, { hold: 20, steerUntil: x + 1.3 });
}

const crate = (c) => c.ent('crate').s;
const stone = (c) => c.ent('stone').s;
const iced = (c) => c.ent('pool').s.on === 1;

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // 1. Into the lava dock, behind the crate, and float it out onto the key plate.
  yield* go(c, 1);
  yield* dropIn(c); // onto the gem at the end of the dock
  // push east; stop with Fire's right edge at the end of the lava (x=224)
  yield* until(c, () => c.me.x + 22 >= 222, IN_RIGHT, 600, 'pushing the crate onto the key');
  c.flag('crateOnKey');
  yield* climbOut(c, 1);
  yield* go(c, 8);
  // 2. Wait for the ice (Water on the pad), then shove the same crate back into the lava.
  yield* waitFlag(c, 'onPad');
  yield* waitFlag(c, 'earthReady');
  yield* until(c, () => iced(c), 0, 3000, 'the ice');
  yield* go(c, 9);
  yield* dropIn(c);
  yield* until(c, () => crate(c).x <= 3 * TILE + 4, IN_LEFT, 900, 'pushing the crate back into the dock');
  yield* climbOut(c, 9);
  c.flag('cleared');
  // 3. When the stone is home, the gate is open again: go home.
  yield* waitFlag(c, 'earthOut');
  yield* until(c, () => c.ent('gate').s.open >= 100, 0, 600, 'the gate');
  yield* hopSludge(c, 24);
  yield* until(c, () => c.player('water').x > 34.5 * TILE, 0, 900, 'Water through the exit door');
  yield* hopSludge(c, 33);
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'crateOnKey');
  yield* until(c, () => c.ent('gate').s.open >= 100, 0, 600, 'the gate');
  yield* hopSludge(c, 24);
  yield* go(c, 27);
  yield* dropIn(c); // its own water: the gem at the end of the canal
  yield* go(c, 28);
  yield* climbOut(c, 27);
  yield* go(c, 29);
  c.flag('onPad');
  yield* waitFlag(c, 'earthOut');
  yield* until(c, () => c.ent('exitDoor').s.open >= 100, 0, 600, 'the exit door');
  yield* hopSludge(c, 33);
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'crateOnKey');
  yield* until(c, () => c.ent('gate').s.open >= 100 && c.player('water').x > 28.5 * TILE, 0, 900, 'the gate and Water ahead');
  yield* hopSludge(c, 24);
  yield* go(c, 27);
  c.flag('earthReady');
  yield* waitFlag(c, 'cleared');
  yield* until(c, () => iced(c), 0, 600, 'the ice');
  yield* dropIn(c);
  // push the stone west until Earth's left edge is at the end of tile 8: the stone covers tile 7
  yield* until(c, () => c.me.x <= 8 * TILE + 1, IN_LEFT, 1500, 'pushing the stone home');
  yield* climbOut(c, 9);
  c.flag('earthOut');
  yield* until(c, () => c.ent('gate').s.open >= 100, 0, 600, 'the gate');
  yield* until(c, () => c.player('fire').x > 35.5 * TILE, 0, 900, 'Fire ahead');
  c.flag('fireHome');
  yield* hopSludge(c, 24);
  yield* hopSludge(c, 33);
  yield* go(c, 35);
};

// ---------------------------------------------------------------------------------------------
// Shortcuts that must fail.

/** Water clears the crate off the key itself, in the thaw, from its own water. */
const waterClearsTheCrate = function* (c) {
  yield* waitFlag(c, 'earthAcross');
  yield* go(c, 9);
  yield* dropIn(c);
  yield* until(c, () => c.me.x <= 7 * TILE + 1, IN_LEFT, 600, 'pushing the crate off the key');
  c.flag('cleared');
  yield* climbOut(c, 9);
  // now to the freeze pad: the gate is shut, so through the canal
  yield* go(c, 29);
};
/** Earth crosses while the crate holds the gate, then waits east of the stone to push it. */
const earthWaitsEast = function* (c) {
  yield* waitFlag(c, 'crateOnKey');
  yield* until(c, () => c.ent('gate').s.open >= 100, 0, 900, 'the gate');
  yield* hopSludge(c, 24);
  yield* go(c, 27);
  c.flag('earthAcross');
  yield* waitFlag(c, 'cleared');
  yield* until(c, () => iced(c), 0, 1500, 'the ice');
  yield* dropIn(c);
  yield* until(c, () => c.me.x <= 8 * TILE + 1, IN_LEFT, 1500, 'pushing the stone home');
};

/** Water holds the key from the water itself while Earth stands in the gateway to hold it up. */
const waterHoldsTheKey = function* (c) {
  yield* go(c, 9);
  yield* dropIn(c);
  yield* go(c, 7.6, { noHop: true });
  c.flag('keyHeld');
  yield* until(c, () => c.player('earth').x > 23.6 * TILE || c.player('earth').dead === 1, 0, 900, 'Earth in the gateway');
  yield* climbOut(c, 9);
  yield* go(c, 31); // through the gateway Earth is holding
};
const earthDoorstops = function* (c) {
  yield* waitFlag(c, 'keyHeld');
  yield* until(c, () => c.ent('gate').s.open >= 100, 0, 600, 'the gate');
  yield* go(c, 24, { noHop: true }); // stand in the gateway (over the sludge)
  yield* wait(c, 600);
};
const fireIdles = function* (c) {
  yield* go(c, 3);
};

/** Fire floats the crate onto the key and leaves it there. */
const fireOnlyLoads = function* (c) {
  yield* go(c, 1);
  yield* dropIn(c);
  yield* until(c, () => c.me.x + 22 >= 222, IN_RIGHT, 600, 'pushing the crate onto the key');
  c.flag('crateOnKey');
  yield* climbOut(c, 1);
  yield* go(c, 4);
};
/** Earth goes east of the stone and pushes it home with the crate still on the key. */
const earthPushesAnyway = function* (c) {
  yield* waitFlag(c, 'crateOnKey');
  yield* until(c, () => c.ent('gate').s.open >= 100 && c.player('water').x > 28.5 * TILE, 0, 900, 'the gate and Water ahead');
  yield* hopSludge(c, 24);
  yield* go(c, 27);
  yield* until(c, () => iced(c) && c.player('water').x > 28.5 * TILE && c.player('water').grounded === 1 && c.player('water').y < 17 * TILE, 0, 900, 'the ice');
  yield* dropIn(c);
  yield* until(c, () => c.me.x <= 8 * TILE + 1, IN_LEFT, 1500, 'pushing the stone home past the sluice');
};
/** Water crosses while the crate holds the gate and stands on the freeze pad for good. */
const waterFreezes = function* (c) {
  yield* waitFlag(c, 'crateOnKey');
  yield* until(c, () => c.ent('gate').s.open >= 100, 0, 600, 'the gate');
  yield* hopSludge(c, 24);
  yield* go(c, 29);
  c.flag('onPad');
  yield* wait(c, 4000);
};

/** Earth stays west and clears the crate itself on the ice: then it cannot get east of the stone. */
const earthClearsTheCrate = function* (c) {
  yield* waitFlag(c, 'onPad');
  yield* until(c, () => iced(c), 0, 600, 'the ice');
  yield* go(c, 9);
  yield* dropIn(c);
  yield* until(c, () => c.me.x <= 7 * TILE + 1, IN_LEFT, 600, 'pushing the crate off the key');
  yield* climbOut(c, 9);
  // now get east of the stone: through the gate, which the crate no longer holds
  yield* until(c, () => c.ent('gate').s.open >= 100, 0, 600, 'the gate (the crate is off the key)');
  yield* hopSludge(c, 24);
  yield* go(c, 27);
};

/** Earth holds the berth with its own weight on the ice, and the others run for home. */
const earthOnTheBerth = function* (c) {
  yield* waitFlag(c, 'onPad');
  yield* until(c, () => iced(c), 0, 600, 'the ice');
  yield* go(c, 9);
  yield* dropIn(c);
  // shove the crate along to the lava's edge and stand on the berth (tile 7) itself
  yield* until(c, () => c.me.x <= 7 * TILE + 1, IN_LEFT, 600, 'standing on the berth');
  c.flag('berthHeld');
  yield* until(c, () => c.player('fire').inDoor === 1, 0, 1500, 'Fire home');
  yield* climbOut(c, 9);
  yield* until(c, () => c.ent('exitDoor').s.open >= 100, 0, 900, 'the exit door (nobody on the berth now)');
};
const fireRunsHome = function* (c) {
  yield* fireOnlyLoads(c);
  yield* waitFlag(c, 'berthHeld');
  yield* until(c, () => c.ent('gate').s.open >= 100, 0, 600, 'the gate');
  yield* hopSludge(c, 24);
  yield* until(c, () => c.ent('exitDoor').s.open >= 100, 0, 600, 'the exit door');
  yield* go(c, 27.5);
  yield* leap(c, 31, 30); // over Water on the freeze pad
  yield* hopSludge(c, 33);
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [
        { name: 'Water clears the crate itself in the thaw', scripts: { fire: fireOnlyLoads, water: waterClearsTheCrate, earth: earthWaitsEast } },
        { name: 'Water holds the key and Earth holds the gate up for it', scripts: { fire: fireIdles, water: waterHoldsTheKey, earth: earthDoorstops }, maxTicks: 1500 },
        { name: 'Earth pushes the stone without the crate being cleared', scripts: { fire: fireOnlyLoads, water: waterFreezes, earth: earthPushesAnyway } },
        { name: 'Earth stays west and clears the crate itself', scripts: { fire: fireOnlyLoads, water: waterFreezes, earth: earthClearsTheCrate } },
        { name: 'Earth holds the berth with its own weight', scripts: { fire: fireRunsHome, water: waterFreezes, earth: earthOnTheBerth } },
      ],
    },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Wades the lava to float the crate onto the key, then on the ice shoves it back into the lava to clear the berth.',
      water: 'Goes through the gate the crate opened and stands on the freeze pad, making the ice the others need.',
      earth: 'On the ice, pushes the stone along the canal onto the berth: it opens the exits and holds the gate in the crate\'s place.',
    },
  },
};
