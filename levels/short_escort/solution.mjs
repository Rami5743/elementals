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

/** Into the exit at x: over the stone and the sludge sill of the exit gate. */
function* home(c, x) {
  yield* bound(c, 32);
  yield* go(c, 33, { noHop: true });
  yield* until(c, () => at(c, 'exitgate').open >= 90, 0, FOREVER, 'the exit gate');
  yield* jump(c, 1, { steerUntil: 35.2 });
  yield* go(c, x);
}

const lakeFrozen = (c) => at(c, 'lake').on === 1;
const gatesUp = (c) => at(c, 'gate1').open >= 90 && at(c, 'gate2').open >= 90;

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // 1. Earth starts on the plate: both gates are up. Hold it until Air comes to take over.
  yield* until(c, () => c.has('airAtPlate'), 0, FOREVER, 'Air to come for the plate');
  // 2. Hop right over Air, off the plate; Air steps on behind.
  yield* jump(c, 1, { steerUntil: 3.2 });
  yield* go(c, 3.4, { noHop: true });
  yield* until(c, () => gatesUp(c) && c.player('air').x < px(1.6), 0, FOREVER, 'Air on the plate');
  // 3. Push the crate over the ice into the first gateway.
  yield* until(c, () => at(c, 'crate').x >= px(14) - 1, IN_RIGHT, 900, 'crate into gate1');
  // 4. Hop over the crate and stand in the second gateway.
  yield* hopOver(c, 15.6);
  yield* go(c, 20, { noHop: true });
  c.flag('earthInGate2');
  // 5. When the crate is pressed up behind, walk on and push the stone onto the heavy plate.
  yield* until(c, () => at(c, 'crate').x + 28 >= c.me.x - 3, 0, FOREVER, 'the crate behind me');
  yield* until(c, () => at(c, 'stone').x >= px(27) - 1, IN_RIGHT, 1200, 'the stone onto the heavy plate');
  c.flag('stoneSet');
  yield* until(c, () => c.has('waterHome'), 0, FOREVER, 'Water home');
  yield* home(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // Through the second gate while Earth holds the plate; melt the ice sealing the freeze pad.
  yield* until(c, () => gatesUp(c), 0, FOREVER, 'gates');
  yield* bound(c, 27);
  yield* go(c, 28, { noHop: true });
  yield* until(c, () => at(c, 'ice').gone, IN_RIGHT, 600, 'the ice to melt');
  yield* bound(c, 33);
  c.flag('fireWaiting');
  yield* until(c, () => at(c, 'exitgate').open >= 90, 0, FOREVER, 'the exit gate');
  yield* jump(c, 1, { steerUntil: 35.2 });
  yield* go(c, 38);
  c.flag('fireHome');
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* until(c, () => c.has('fireWaiting'), 0, FOREVER, 'the ice gone');
  // Wade the lake and go to the freeze pad at the far end.
  yield* go(c, 13);
  yield* bound(c, 29);
  yield* go(c, 30, { noHop: true });
  c.flag('waterOnPad');
  // Stay until Air and the crate are over the lake for good.
  yield* until(c, () => c.player('air').x > px(15), 0, FOREVER, 'Air over the lake');
  yield* until(c, () => c.has('fireHome') && at(c, 'exitgate').open >= 90, 0, FOREVER, 'the exit gate');
  yield* bound(c, 33);
  yield* jump(c, 1, { steerUntil: 35.2 });
  yield* go(c, 37);
  c.flag('waterHome');
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // Over the frozen lake to the plate, past the crate.
  yield* until(c, () => c.has('waterOnPad') && lakeFrozen(c), 0, FOREVER, 'the lake frozen');
  yield* go(c, 7, { noHop: true });
  yield* jump(c, -1, { steerUntil: 2.5 });
  yield* go(c, 2.3, { noHop: true });
  c.flag('airAtPlate');
  yield* until(c, () => c.player('earth').x > px(2.5) && c.player('earth').grounded === 1, 0, FOREVER, 'Earth off the plate');
  yield* go(c, 1);
  // Hold the plate until the crate is in gateway 1 and Earth in gateway 2.
  yield* until(c, () => c.has('earthInGate2'), 0, FOREVER, 'Earth in gate 2');
  // Step off: gate 1 comes down on the crate, gate 2 on Earth. Escort the crate through both.
  yield* go(c, 12.5, { noHop: true });
  yield* until(c, () => at(c, 'crate').x >= px(25) - 1, IN_RIGHT, 1500, 'the crate onto the light plate');
  yield* until(c, () => c.has('earthHome') || c.has('waterHome'), 0, FOREVER, 'the others home');
  yield* until(c, () => c.player('earth').inDoor === 1, 0, FOREVER, 'Earth home');
  yield* home(c, 35);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Melts the ice sealing the freeze pad.',
      water: 'Holds the lake frozen from the pad while the others cross.',
      earth: 'Doorstop of the second gate; pushes the stone onto the heavy plate.',
      air: 'The last to leave the plate: the only one who can follow the crate under a gate.',
    },
  },
};
