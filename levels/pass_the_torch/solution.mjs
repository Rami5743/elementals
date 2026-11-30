// Pass the Torch: four wells under one hall, two storeys each. Every way down is a pair of
// one-tile hatches: the upper one opens on its key, the lower one is shut by its lock. Every
// lever is the key to one hatch and the lock on another, so each helper has to take their help
// back one step later.
//
//   upper hatches (from the hall)        key                    lock
//     Air's well                         Fire's lava pad        Water's upper lever
//     Earth's well                       Air's upper lever      Fire's lava pad
//     Water's well                       Earth's upper lever    Air's upper lever
//     Fire's well                        Water's upper lever    Earth's upper lever
//   lower hatches (from the upper room)
//     Earth's                            Fire's upper lever     Earth's lower lever
//     Fire's                             Earth's lower lever    Fire's upper lever
//     Air's                              Fire's lower lever     Earth's lower lever
//     Water's                            Air's lower lever      Fire's / Water's lower lever
import { TILE, IN_LEFT, IN_RIGHT, go, until, interact } from '../../kit.mjs';

const COL = { air: 3, earth: 12, water: 21, fire: 33 };
const ready = (c, ...fl) => until(c, () => fl.every((f) => c.has(f)), 0, 12000, fl.join(' + '));
// walk onto the open hatch at x and drop until standing on the floor of row `floor`
function* down(c, x, floor) {
  yield* until(c, () => c.me.grounded === 1 && c.me.y >= (floor - 1) * TILE - 4,
    Math.abs(c.cx - (x * TILE + TILE / 2)) < 4 ? 0 : (c.cx < x * TILE + TILE / 2 ? IN_RIGHT : IN_LEFT), 600, `${c.me.element} to drop to row ${floor}`);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  const x = COL.fire;
  yield* go(c, 1); // onto the lava pad: only Fire can stand here
  c.flag('pad');
  yield* ready(c, 'airIn');
  yield* go(c, 2); // off again: the pad is also the lock on Earth's well
  c.flag('padOff');
  yield* ready(c, 'waterUon', 'earthUoff');
  yield* down(c, x, 13);
  c.flag('fireIn');
  yield* go(c, x + 1);
  yield* interact(c); // Fire's upper lever: Earth's lower key (and Fire's own lower lock)
  c.flag('fireUon');
  yield* ready(c, 'earthDown');
  yield* interact(c); // take it back, or Fire locks himself out
  c.flag('fireUoff');
  yield* ready(c, 'earthDon');
  yield* down(c, x + 2, 17);
  c.flag('fireDown');
  yield* go(c, x + 4);
  yield* interact(c); // Fire's lower lever: Air's lower key (and Water's lower lock)
  c.flag('fireDon');
  yield* ready(c, 'airDown');
  yield* interact(c); // take it back for Water
  c.flag('fireDoff');
  yield* go(c, x + 3);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  const x = COL.air;
  yield* ready(c, 'pad');
  yield* down(c, x, 13);
  c.flag('airIn');
  yield* go(c, x + 1);
  yield* interact(c); // Earth's upper key (and Water's upper lock)
  c.flag('airUon');
  yield* ready(c, 'earthIn');
  yield* interact(c);
  c.flag('airUoff');
  yield* ready(c, 'fireDon', 'earthDoff');
  yield* down(c, x + 2, 17);
  c.flag('airDown');
  yield* go(c, x + 4);
  yield* interact(c); // Water's lower key
  c.flag('airDon');
  yield* go(c, x + 3);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  const x = COL.earth;
  yield* ready(c, 'airUon', 'padOff');
  yield* down(c, x, 13);
  c.flag('earthIn');
  yield* go(c, x + 1);
  yield* interact(c); // Water's upper key (and Fire's upper lock)
  c.flag('earthUon');
  yield* ready(c, 'waterIn');
  yield* interact(c);
  c.flag('earthUoff');
  yield* ready(c, 'fireUon');
  yield* down(c, x + 2, 17);
  c.flag('earthDown');
  yield* go(c, x + 4);
  yield* interact(c); // Fire's lower key (and Air's lower lock)
  c.flag('earthDon');
  yield* ready(c, 'fireDown');
  yield* interact(c);
  c.flag('earthDoff');
  yield* go(c, x + 3);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  const x = COL.water;
  yield* ready(c, 'earthUon', 'airUoff');
  yield* down(c, x, 13);
  c.flag('waterIn');
  yield* go(c, x + 1);
  yield* interact(c); // Fire's upper key
  c.flag('waterUon');
  yield* ready(c, 'airDon', 'fireDoff');
  yield* down(c, x + 2, 17);
  yield* go(c, x + 3);
};

// ---- Shortcuts that must fail ----
// 1. Nobody takes their help back: Air and Earth leave their upper levers on. Water's lock
//    (Air's upper lever) stays shut under Water's key, so Water never gets down.
const fireStepsOff = function* (c) {
  yield* go(c, 1); c.flag('pad');
  yield* ready(c, 'airIn');
  yield* go(c, 2); c.flag('padOff');
};
const airKeepsLever = function* (c) {
  yield* ready(c, 'pad');
  yield* down(c, COL.air, 13); c.flag('airIn');
  yield* go(c, COL.air + 1); yield* interact(c); c.flag('airUon');
};
const earthKeepsLever = function* (c) {
  yield* ready(c, 'airUon', 'padOff');
  yield* down(c, COL.earth, 13); c.flag('earthIn');
  yield* go(c, COL.earth + 1); yield* interact(c); c.flag('earthUon');
};
const waterTriesDown = function* (c) {
  yield* ready(c, 'earthUon');
  yield* down(c, COL.water, 13);
};
// 2. Fire stays on the pad to "keep helping": the pad is Earth's lock.
const fireStaysOnPad = function* (c) { yield* go(c, 1); c.flag('pad'); c.flag('padOff'); };
const earthTriesDown = function* (c) {
  yield* ready(c, 'airUon');
  yield* down(c, COL.earth, 13);
};
// 3. Earth jumps into Air's well while it is open, to throw Air's lever for it: the mist kills Earth.
const airWaits = function* (c) { yield* ready(c, 'pad'); };
const earthTakesAirsWell = function* (c) {
  yield* go(c, COL.air + 3); yield* ready(c, 'pad');
  yield* down(c, COL.air, 13);
  yield* go(c, COL.air + 1); yield* interact(c);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'nobody takes a lever back', scripts: { fire: fireStepsOff, air: airKeepsLever, earth: earthKeepsLever, water: waterTriesDown }, maxTicks: 3000 },
        { name: 'Fire never leaves the pad', scripts: { fire: fireStaysOnPad, air: airKeepsLever, earth: earthTriesDown, water: waterTriesDown }, maxTicks: 3000 },
        { name: 'Earth drops into Air\'s open well', scripts: { fire: fireStaysOnPad, air: airWaits, earth: earthTakesAirsWell, water: waterTriesDown }, maxTicks: 3000 },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Starts the relay from the lava pad and steps off it again; last into the upper rooms, then his two levers pass the turn to Earth and to Air.',
      water: 'Third down from the hall, and the lever that is Fire\'s only key; last to the bottom, waiting on Air.',
      earth: 'Second down; opens Water\'s well and then has to shut it again for Fire; first to the bottom and the key to Fire\'s.',
      air: 'First down; opens Earth\'s well and then has to take it back for Water; its lower lever is Water\'s last key.',
    },
  },
};
