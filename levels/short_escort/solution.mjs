// Short Escort: each gate comes down onto whoever stands under it and stops at their height.
// Fire, Water, Earth and the stone are 30 px; Air and the crate 28 px. Nothing taller may follow
// Air or the crate under a gate. Plain scripts, sequenced with flags.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, wait } from '../../kit.mjs';

const at = (c, id) => c.ent(id).s;
const px = (x) => x * TILE;
const FOREVER = 20000;

/** A hopping walk: jumps whenever grounded, so it clears crates, stones and partners. */
function* bound(c, x, hold = 14, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 8 && c.me.grounded === 1) return;
    if (c.me.grounded === 1) h = hold;
    yield (d > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
}

/** Release, then a full jump to the right, steering until past tile x. */
function* hopOver(c, x, dir = 1) {
  yield* wait(c, 3);
  for (let t = 0; t < 24; t++) yield IN_JUMP | (dir > 0 ? IN_RIGHT : IN_LEFT);
  yield* until(c, () => c.me.grounded === 1 && (dir > 0 ? c.tx >= x : c.tx <= x), dir > 0 ? IN_RIGHT : IN_LEFT, 200, `hop past ${x}`);
}

// Map columns.
const G1 = 12, G2 = 16, G3 = 20; // the three gates
const LIGHT = 21, HEAVY = 27; // the exit gate's plates, in the lower far room
const PAD = 28, SEAT = 30; // Water's freeze pad and Fire's lava seat, on the ledge

/** From the far room up onto the ledge, over Fire's lava seat, and over the sludge sill home. */
function* home(c, x) {
  if (c.tx < PAD - 0.5) { yield* go(c, HEAVY - 1, { noHop: true }); yield* jump(c, 1, { steerUntil: PAD + 0.2 }); }
  if (c.tx < SEAT + 1) { yield* go(c, SEAT - 0.8, { noHop: true, tol: 3 }); yield* jump(c, 1, { steerUntil: SEAT + 1.7 }); }
  yield* go(c, 33, { noHop: true });
  yield* until(c, () => at(c, 'exitgate').open >= 90, 0, FOREVER, 'the exit gate');
  yield* jump(c, 1, { steerUntil: 35.2 });
  yield* go(c, x);
}

const lakeFrozen = (c) => at(c, 'lake').on === 1;
const gatesUp = (c) => at(c, 'gate1').open >= 90 && at(c, 'gate2').open >= 90;
const crateBehind = (c) => at(c, 'crate').x + 28 >= c.me.x - 3;

/** Fire: onto the ledge and into his lava seat, which holds gate 3 up. */
function* fireSits(c) {
  yield* go(c, HEAVY - 1, { noHop: true });
  yield* jump(c, 1, { steerUntil: PAD + 0.6 });
  yield* go(c, SEAT, { noHop: true });
  c.flag('fireSeated');
}
/** Water: over the lake and through all three gates to her pad. */
function* waterToPad(c) {
  yield* until(c, () => c.has('fireSeated') && gatesUp(c), 0, FOREVER, 'the gates up');
  yield* go(c, G1 - 1);
  yield* go(c, LIGHT + 1, { noHop: true });
  yield* bound(c, HEAVY - 1);
  yield* go(c, HEAVY - 1, { noHop: true });
  yield* jump(c, 1, { steerUntil: PAD + 0.2 });
  yield* go(c, PAD, { noHop: true });
  c.flag('waterOnPad');
}
/** Earth hands the plate to Air (stepping right off it), then pushes the crate into gateway `gx`. */
function* earthHandsOver(c, gx) {
  yield* until(c, () => c.has('waterOnPad') && lakeFrozen(c), 0, FOREVER, 'the lake frozen');
  yield* go(c, 2.6, { noHop: true });
  yield* until(c, () => gatesUp(c) && c.player('air').x < px(2.4) && c.player('air').x > px(1.6), 0, FOREVER, 'Air on the plate');
  yield* until(c, () => at(c, 'crate').x >= px(gx) - 1, IN_RIGHT, 1200, `the crate into gateway ${gx}`);
}
/** Air takes the plate as Earth steps off it. */
function* airTakesPlate(c) {
  yield* until(c, () => c.player('earth').x > px(2.25) && c.player('earth').grounded === 1, 0, FOREVER, 'Earth off the plate');
  yield* go(c, 2, { noHop: true });
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* fireSits(c);
  // Hold gate 3 until Air, the last of the train, is through it.
  yield* until(c, () => at(c, 'light').on === 1 && at(c, 'heavy').on === 1 && c.player('air').x > px(G3 + 0.5), 0, FOREVER, 'the train through gate 3');
  yield* until(c, () => at(c, 'exitgate').open >= 90, 0, FOREVER, 'the exit gate');
  yield* home(c, 38);
  c.flag('fireHome');
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waterToPad(c);
  // Hold the lake frozen until Air and the crate are over it.
  yield* until(c, () => c.player('air').x > px(G1), 0, FOREVER, 'Air over the lake');
  yield* until(c, () => c.has('fireHome') && at(c, 'exitgate').open >= 90, 0, FOREVER, 'the exit gate');
  yield* home(c, 37);
  c.flag('waterHome');
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // Earth starts on the plate: gates 1 and 2 are up.
  yield* earthHandsOver(c, G1);
  // Hop over the crate (now gate 1's doorstop) and stand in gateway 2.
  yield* hopOver(c, G1 + 1.6);
  yield* go(c, G2, { noHop: true });
  c.flag('earthInGate2');
  // When the crate is pressed up behind, walk on, drop into the far room and push the stone home.
  yield* until(c, () => crateBehind(c), 0, FOREVER, 'the crate behind me');
  yield* until(c, () => at(c, 'stone').x >= px(HEAVY) - 1, IN_RIGHT, 1500, 'the stone onto the heavy plate');
  c.flag('stoneSet');
  yield* until(c, () => c.has('waterHome'), 0, FOREVER, 'Water home');
  yield* home(c, 36);
  c.flag('earthHome');
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* airTakesPlate(c);
  yield* until(c, () => c.has('earthInGate2'), 0, FOREVER, 'Earth in gate 2');
  // Let go: gate 1 comes down on the crate, gate 2 on Earth. Escort the crate through all three.
  yield* go(c, G1 - 1.4, { noHop: true });
  yield* until(c, () => at(c, 'crate').x >= px(LIGHT) - 1 && at(c, 'crate').y >= px(19) - 1, IN_RIGHT, 1500, 'the crate onto the light plate');
  yield* until(c, () => c.has('earthHome'), 0, FOREVER, 'Earth home');
  yield* home(c, 35);
};

// ---------------------------------------------------------------- shortcuts that must fail

/** Earth brings the crate through gate 1 himself: once the gate rests on the crate, he is too tall. */
const earthPushesCrate = function* (c) {
  yield* earthHandsOver(c, G1);
  c.flag('earthInGate2'); // tells Air to let go
  yield* until(c, () => at(c, 'gate1').on === 0, 0, FOREVER, 'gate 1 let go');
  yield* wait(c, 40); // it has come down onto the crate
  yield* until(c, () => c.tx >= G1 + 2, IN_RIGHT, 900, 'Earth through gate 1 behind the crate');
  yield* until(c, () => at(c, 'stone').x >= px(HEAVY) - 1, IN_RIGHT, 1500, 'the stone');
  yield* home(c, 36);
};

/** Earth keeps the plate to the last and Air holds gate 1 for him: Air is too short for Earth. */
const earthKeepsPlate = function* (c) {
  yield* until(c, () => c.has('airInGate1'), 0, FOREVER, 'Air in gate 1');
  yield* go(c, G1 - 1.4, { noHop: true });
  yield* until(c, () => c.tx >= G1 + 2, IN_RIGHT, 900, 'Earth under gate 1 behind Air');
  yield* home(c, 36);
};
const airHoldsGate1 = function* (c) {
  yield* until(c, () => c.has('waterOnPad') && lakeFrozen(c), 0, FOREVER, 'the lake frozen');
  yield* hopOver(c, 2.2, -1);
  yield* go(c, 2.2, { noHop: true });
  yield* until(c, () => at(c, 'crate').x >= px(G2 + 2) - 1, IN_RIGHT, 1500, 'the crate on to room 2');
  yield* go(c, G1, { noHop: true });
  c.flag('airInGate1');
  yield* until(c, () => c.player('earth').x + 30 >= c.me.x, 0, FOREVER, 'Earth behind');
  yield* go(c, G1 + 2, { noHop: true });
};

/** Earth in gate 1 and the crate in gate 2 (the order the wrong way round): Earth cannot follow it. */
const earthInGate1 = function* (c) {
  yield* earthHandsOver(c, G2);
  yield* hopOver(c, G2 - 2.6, -1);
  yield* go(c, G1, { noHop: true });
  c.flag('earthInGate2'); // tells Air to let go
  yield* until(c, () => c.player('air').x + 24 >= c.me.x, 0, FOREVER, 'Air behind');
  yield* go(c, G2 - 1, { noHop: true });
  yield* until(c, () => at(c, 'gate2').on === 0, 0, FOREVER, 'gate 2 let go');
  yield* until(c, () => c.tx >= G2 + 2, IN_RIGHT, 900, 'Earth through gate 2 behind the crate');
  yield* until(c, () => at(c, 'stone').x >= px(HEAVY) - 1, IN_RIGHT, 1500, 'the stone');
  yield* home(c, 36);
};
const airFollowsEarth = function* (c) {
  yield* airTakesPlate(c);
  yield* until(c, () => c.has('earthInGate2'), 0, FOREVER, 'Earth in gate 1');
  yield* go(c, G1 - 1.4, { noHop: true });
  yield* until(c, () => c.tx >= G3 + 2, IN_RIGHT, 1500, 'Air east');
  yield* home(c, 35);
};

/** Fire stands on the light plate instead of the crate: the exit gate shuts on him at the end. */
const airLeavesCrateShort = function* (c) {
  yield* airTakesPlate(c);
  yield* until(c, () => c.has('earthInGate2'), 0, FOREVER, 'Earth in gate 2');
  yield* go(c, G1 - 1.4, { noHop: true });
  yield* until(c, () => at(c, 'crate').x >= px(G3 - 1.5), IN_RIGHT, 1500, 'the crate short of the plate');
  yield* go(c, G3 - 1, { noHop: true });
  yield* until(c, () => c.has('earthHome'), 0, FOREVER, 'Earth home');
  yield* home(c, 35);
};
const fireOnLightPlate = function* (c) {
  yield* fireSits(c);
  yield* until(c, () => c.has('stoneSet') && c.player('air').x > px(G3 + 0.5), 0, FOREVER, 'the stone on its plate');
  yield* go(c, SEAT - 1, { noHop: true });
  yield* jump(c, -1, { steerUntil: HEAVY - 1.5 });
  yield* go(c, LIGHT, { noHop: true });
  c.flag('fireHome'); // lets Water go
  yield* until(c, () => c.player('air').inDoor === 1, 0, FOREVER, 'everyone else home');
  yield* home(c, 38);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Earth brings the crate through gate 1 himself', scripts: { fire, water, earth: earthPushesCrate, air } },
        { name: 'Earth keeps the plate to the last and Air holds gate 1 for him', scripts: { fire, water, earth: earthKeepsPlate, air: airHoldsGate1 } },
        { name: 'Earth in gate 1 and the crate in gate 2', scripts: { fire, water, earth: earthInGate1, air: airFollowsEarth } },
        { name: 'Fire stands on the light plate instead of the crate', scripts: { fire: fireOnLightPlate, water, earth, air: airLeavesCrateShort } },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Sits in his lava seat, the only thing that holds gate 3 up, until the train is through.',
      water: 'Holds the lake frozen from her pad while the others cross it.',
      earth: 'The only tall doorstop left: holds gate 2, then pushes the stone onto the heavy plate.',
      air: 'Lets go of the plate last, because only Air can follow the crate under gate 1.',
    },
  },
};
