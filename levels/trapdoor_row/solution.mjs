// Trapdoor Row: Fire's trapdoor needs three holders, Water's two (one of them heavy), Earth's
// one, and Air's is a lever at the bottom of Fire's pit. Every player who goes home is one fewer
// holder, so the homes go Fire, Water, Earth, Air; the single-file corridor decides who can stand
// on which side of each trapdoor, so the order the party drops in is the order it can hold in.
import { IN_RIGHT, IN_LEFT, IN_JUMP, go, until, interact, waitFlag, wait } from '../../kit.mjs';

const T = 32;
const home = (c, el) => c.player(el).inDoor === 1;
const inCorridor = (c, el) => { const p = c.player(el); return p.y > 11 * T && p.y < 13 * T; };

/** Drop down the shaft at x=12 into the corridor. */
function* dropIn(c) {
  yield* go(c, 12);
  yield* until(c, () => inCorridor(c, c.me.element) && c.me.grounded === 1, 0, 300, 'landing in the corridor');
}
/** Wait until the one who dropped in before has walked clear of the landing. */
const clear = (c, el) => until(c, () => c.player(el).x > 15 * T, 0, 600, `${el} to clear the landing`);

/** Walk off the corridor's right end into the lift shaft, ride the lift up to the hall. */
function* roundByTheLift(c) {
  yield* go(c, 37);
  // step off only while the lift waits at the bottom, so that it is underneath, not above
  yield* until(c, () => c.ent('lift').s.y >= 20 * T - 1, 0, 1500, 'the lift at the bottom');
  yield* until(c, () => c.tx > 38.3, IN_RIGHT, 600, 'the shaft');
  yield* until(c, () => c.me.y < 5.4 * T, 0, 1500, 'the lift to reach the hall');
  yield* until(c, () => c.tx < 37, IN_LEFT, 300, 'stepping off the lift');
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* dropIn(c); // first in goes deepest
  c.flag('air-in');
  yield* go(c, 36);
  yield* until(c, () => home(c, 'fire'), 0, 2000, 'Fire home');
  yield* until(c, () => c.player('water').x < 28.5 * T, 0, 600, 'Water to pass 29');
  yield* go(c, 29); // Water's right-hand plate
  yield* until(c, () => home(c, 'water'), 0, 2000, 'Water home');
  // Earth's plate is on the far side of Earth: nobody passes in the corridor, so go round
  yield* roundByTheLift(c);
  yield* dropIn(c);
  yield* go(c, 19);
  yield* until(c, () => home(c, 'earth'), 0, 2000, 'Earth home');
  c.flag('ready');
  // Fire opens Air's trapdoor from the bottom of his own pit
  yield* until(c, () => c.ent('hatch17').s.open > 0, 0, 600, "Fire's lever");
  yield* until(c, () => home(c, 'air'), IN_LEFT, 300, 'Air home');
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'air-in');
  yield* clear(c, 'air');
  yield* dropIn(c);
  c.flag('water-in');
  yield* go(c, 34);
  yield* until(c, () => home(c, 'fire'), 0, 2000, 'Fire home');
  yield* until(c, () => c.player('earth').x < 26 * T, 0, 600, 'Earth to clear 27');
  yield* go(c, 27);
  yield* until(c, () => home(c, 'water'), 0, 3000, 'Water home');
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* waitFlag(c, 'water-in');
  yield* clear(c, 'water');
  yield* dropIn(c);
  c.flag('fire-in');
  yield* go(c, 32);
  yield* until(c, () => home(c, 'fire'), 0, 2000, 'Fire home');
  yield* waitFlag(c, 'ready');
  yield* interact(c); // the lever at the bottom of Fire's pit opens Air's trapdoor
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'fire-in');
  yield* clear(c, 'fire');
  yield* dropIn(c);
  yield* go(c, 30); // last in: the left-hand plate of Fire's trapdoor
  yield* until(c, () => home(c, 'fire'), 0, 2000, 'Fire home');
  yield* go(c, 24); // only Earth is heavy enough for Water's left-hand plate
  yield* until(c, () => home(c, 'water'), 0, 3000, 'Water home');
  yield* go(c, 22);
  yield* until(c, () => home(c, 'earth'), 0, 2000, 'Earth home');
};

// ---- Shortcuts that must fail ----

// 1. The one-holder trapdoor is the obvious first step: Earth goes in first, Air holds behind
//    him, Earth goes home. Then only three are left for Fire's trapdoor, which needs three holders
//    besides Fire: Fire stands on it with Water and Air on two of its plates, and it stays shut.
const sc1 = {
  earth: function* (c) {
    yield* dropIn(c); c.flag('earth-in');
    yield* go(c, 22);
  },
  air: function* (c) {
    yield* waitFlag(c, 'earth-in'); yield* clear(c, 'earth');
    yield* dropIn(c); c.flag('air-in');
    yield* go(c, 19);
    yield* until(c, () => home(c, 'earth'), 0, 1500, 'Earth home');
    yield* go(c, 36);
  },
  water: function* (c) {
    yield* waitFlag(c, 'air-in');
    yield* until(c, () => home(c, 'earth') && c.player('air').x > 30 * T, 0, 2000, 'Air to pass');
    yield* dropIn(c); c.flag('water-in');
    yield* go(c, 34);
  },
  fire: function* (c) {
    yield* waitFlag(c, 'water-in'); yield* clear(c, 'water');
    yield* dropIn(c);
    yield* go(c, 32);
    yield* until(c, () => home(c, 'fire'), 0, 2000, "Fire's trapdoor to open");
  },
};

// 2. A light player on Water's heavy plate: after Fire is home, Air holds the left of Water's
//    trapdoor and Earth the right, and Water waits on it.
const sc2 = {
  earth: function* (c) {
    yield* dropIn(c); c.flag('e');
    yield* go(c, 36);
    yield* until(c, () => home(c, 'fire'), 0, 2000, 'Fire home');
    yield* until(c, () => c.player('water').x < 28.5 * T, 0, 600, 'Water to pass');
    yield* go(c, 29);
  },
  water: function* (c) {
    yield* waitFlag(c, 'e'); yield* clear(c, 'earth');
    yield* dropIn(c); c.flag('w');
    yield* go(c, 34);
    yield* until(c, () => home(c, 'fire'), 0, 2000, 'Fire home');
    yield* until(c, () => c.player('air').x < 26 * T, 0, 600, 'Air to pass');
    yield* go(c, 27);
    yield* until(c, () => home(c, 'water'), 0, 2000, "Water's trapdoor to open");
  },
  fire: function* (c) {
    yield* waitFlag(c, 'w'); yield* clear(c, 'water');
    yield* dropIn(c); c.flag('f');
    yield* go(c, 32);
  },
  air: function* (c) {
    yield* waitFlag(c, 'f'); yield* clear(c, 'fire');
    yield* dropIn(c);
    yield* go(c, 30);
    yield* until(c, () => home(c, 'fire'), 0, 2000, 'Fire home');
    yield* go(c, 24);
  },
};

// 3. Air goes down to the return tunnel and jumps up the drain under its own pit, again and again.
const sc3 = {
  air: function* (c) {
    yield* go(c, 37);
    yield* until(c, () => c.ent('lift').s.y <= 6 * T + 1, 0, 1500, 'the lift at the top');
    yield* until(c, () => c.ent('lift').s.y >= 20 * T - 1, 0, 1500, 'the lift at the bottom');
    yield* until(c, () => c.tx > 38.3, IN_RIGHT, 600, 'the shaft');
    yield* until(c, () => c.me.y > 18 * T && c.me.grounded === 1, 0, 600, 'the bottom');
    yield* go(c, 18);
    for (let i = 0; i < 20; i++) { yield* wait(c, 40, IN_JUMP | IN_LEFT); yield* wait(c, 20, 0); }
  },
};

export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Earth goes home first on the one-holder trapdoor', scripts: sc1, maxTicks: 4000 },
        { name: 'Air stands in for Earth on the heavy plate of Water\'s trapdoor', scripts: sc2, maxTicks: 4000 },
        { name: 'Air jumps up the drain into its own pit from the return tunnel', scripts: sc3, maxTicks: 4000 },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Goes home first, on the three-holder trapdoor, and pulls the lever in his pit that opens Air\'s.',
      water: 'Holds a right-hand plate for Fire, then goes home on the two-holder trapdoor.',
      earth: 'Drops in last to hold the left of Fire\'s trapdoor, holds the heavy plate for Water, then goes home.',
      air: 'Drops in first and deepest, holds for Fire and Water, goes round by the lift to hold for Earth, and goes home last.',
    },
  },
};
