// Give Way: the solution and the shortcuts that must fail.
import {
  IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE,
  go, leap, until, wait,
} from '../../kit.mjs';

const T = TILE;
export const GALLERY = 4 * T;        // hoist top stop, flush with the gallery floor
export const TUNNEL = 20 * T;        // hoist bottom stop, flush with the tunnel floor
export const L_PASSED = 11 * T;      // (the gate is at x = 10)      // the stone's left edge past the launch gate
export const homesOpen = (c) => c.ent('doorE').s.open >= 96;   // Earth's door: both keys held

/** Wait until the hoist deck is at `y` (px) and has stopped. */
export function* deckAt(c, y, max = 2400) {
  yield* until(c, () => Math.abs(c.ent('hoist').s.y - y) < 1, 0, max, `the hoist at ${y / T}`);
}

/** A jump of `hold` ticks, steering with `dir` from tick `steerFrom`; returns on landing. */
export function* hopTo(c, dir, hold = 14, steerFrom = 0, max = 120) {
  const d = dir > 0 ? IN_RIGHT : dir < 0 ? IN_LEFT : 0;
  for (let t = 0; t < max; t++) {
    yield (t < hold ? IN_JUMP : 0) | (t >= steerFrom ? d : 0);
    if (t > 4 && c.me.grounded === 1) return;
  }
  throw new Error(`${c.me.element} never landed`);
}

/** Step into the chimney in column `shaft` and stop once standing at `floor` (px) below. */
export function* dropDown(c, shaft, floor, what, max = 240) {
  for (let t = 0; t < max; t++) {
    if (c.me.grounded === 1 && c.bottom === floor) return;
    yield c.cx > shaft * T + 16 ? IN_LEFT : c.cx < shaft * T + 12 ? IN_RIGHT : 0;
  }
  throw new Error(`${c.me.element}: ${what} never happened (at ${c.tx.toFixed(2)}, bottom ${c.bottom})`);
}

/** A gem detour: `ticks` of `dir` with a jump held for `hold`, then until landed. */
export function* detour(c, dir, ticks, hold = 20) {
  const d = dir > 0 ? IN_RIGHT : IN_LEFT;
  for (let t = 0; t < Math.max(ticks, hold); t++) yield (t < ticks ? d : 0) | (t < hold ? IN_JUMP : 0);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing after the gem');
}

/** Walk into the exit in column `x` and stop there. */
export function* home(c, x, max = 1200) {
  for (let t = 0; t < max; t++) {
    if (c.me.inDoor === 1) return;
    const d = (x + 0.5) * T - c.cx;
    yield Math.abs(d) < 3 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
  throw new Error(`${c.me.element} never got home to ${x}`);
}

/** Hold the turbine (the hoist rises) until `done`, then let go (it comes back down). */
export function* runHoist(c, done, max = 3000) {
  yield* go(c, 9.5);
  yield* until(c, done, 0, max, 'the hoist to be done with');
  yield* go(c, 11.5);
}

/** At the top: push the stone along the gallery into the slot until it is on the chute head. */
export function* pushIntoSlot(c, id) {
  yield* until(c, () => c.ent(id).s.x >= 9.1 * T, IN_RIGHT, 600, `${id} onto the chute head`);
}

/** Fire on the plate: wait until the stone `id` is through the gate, then jump up onto the lava. */
export function* giveWay(c, id) {
  yield* until(c, () => c.ent(id).s.x >= L_PASSED, 0, 4000, `${id} past the gate`);
  yield* hopTo(c, 1, 30, 10);
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // the first stone: ride up beside it (Air turns the turbine) and put it into the slot
  yield* deckAt(c, GALLERY);
  yield* pushIntoSlot(c, 'stone');
  yield* go(c, 6.5);
  yield* detour(c, -1, 8, 15);                         // Earth's gem, high in the gallery
  yield* go(c, 4.5);                                   // back onto the deck
  c.flag('earthAboard');
  yield* deckAt(c, TUNNEL);
  // the spare: hop over it to its left, push it onto the deck, ride up again
  yield* until(c, () => c.has('run1'), 0, 3000, 'the first run to be over');
  yield* leap(c, 1.5);                                // over the spare, to its left
  // both have to fit on the two-tile deck: Earth on the left half, the spare on the right
  yield* until(c, () => c.ent('spare').s.x >= 4.84 * T, IN_RIGHT, 600, 'the spare onto the deck');
  c.flag('spareAboard');
  yield* deckAt(c, GALLERY);
  yield* pushIntoSlot(c, 'spare');
  c.flag('spareInSlot');
  // both stones resting on their keys open Earth's door across the shaft (the deck is still up)
  yield* until(c, () => c.ent('doorE').s.open >= 96, 0, 3000, 'both keys held, Earth\'s door open');
  yield* home(c, 2);
  c.flag('earthHome');
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* runHoist(c, () => c.has('earthAboard'));
  yield* go(c, 10.5);
  yield* detour(c, 1, 2, 25);                          // Air's gem, up in the yard
  yield* until(c, () => c.has('spareAboard'), 0, 4000, 'Earth and the spare on the deck');
  yield* runHoist(c, () => c.has('earthHome'));
  yield* home(c, 12);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 21.5, { noHop: true });                // along the lane onto the lava at its mouth
  yield* dropDown(c, 20, 14 * T, 'Fire on the plate'); // and down the chimney onto the plate
  // first run: the gate opens as soon as the stone is in the slot; give way, let it go through
  yield* giveWay(c, 'stone');
  yield* until(c, () => c.ent('doorW').s.open >= 32, 0, 600, 'the far key to open Water\'s door');
  c.flag('run1');
  // second run: back down onto the plate, wait for the spare, give way again
  yield* dropDown(c, 20, 14 * T, 'Fire back on the plate');
  yield* until(c, () => c.has('spareAboard'), 0, 3000, 'the spare on its way up');
  yield* detour(c, -1, 45, 20);                        // Fire's gem, over the chute (the gate shuts meanwhile)
  yield* dropDown(c, 20, 14 * T, 'Fire back on the plate');
  yield* giveWay(c, 'spare');
  yield* until(c, () => c.ent('spare').s.x >= 22 * T, 0, 600, 'the spare past gate G');   // G is open only while he is up here
  yield* home(c, 38);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // locked out until the first stone reaches the far key
  yield* until(c, () => c.ent('doorW').s.open >= 32, 0, 4000, 'her door to open');
  yield* go(c, 25.6, { noHop: true });
  yield* dropDown(c, 25, 16 * T, 'Water on her pool');
  // her exit is her pool, right in the stone's way: the second stone stops on E against her
  yield* home(c, 25);
  yield* until(c, () => c.tx <= 23.6, IN_LEFT, 200, 'Water up the tube');
  yield* detour(c, -1, 2, 14);                         // Water's gem, up in the tube
  yield* home(c, 25);
};


// ---- shortcuts that must fail ----

/** Fire never gets out of the way: the stone stops against him at the chute's foot. */
const fireStandsFirm = function* (c) {
  yield* go(c, 21.5, { noHop: true });
  yield* dropDown(c, 20, 14 * T, 'Fire on the plate');
  yield* wait(c, 6000);
};

/** Water stays in her room: nobody brakes the second stone, so it runs on past E into the drain. */
const waterStaysOut = function* (c) {
  yield* wait(c, 6000);
};

/** Earth rides up alone after the first run, walks down the chute behind the open gate and holds E himself. */
const earthHoldsE = function* (c) {
  yield* deckAt(c, GALLERY);
  yield* pushIntoSlot(c, 'stone');
  yield* go(c, 4.5);
  c.flag('earthAboard');
  yield* deckAt(c, TUNNEL);
  yield* until(c, () => c.has('run1'), 0, 3000, 'the first run to be over');
  c.flag('spareAboard');                               // (no spare: Earth rides up alone)
  yield* deckAt(c, GALLERY);
  c.flag('spareInSlot');
  yield* until(c, () => c.tx >= 12, IN_RIGHT, 1200, 'Earth through the gate');
  c.flag('earthPastL');
  yield* until(c, () => c.tx >= 24.2 && c.me.grounded === 1, IN_RIGHT, 900, 'Earth down the chute onto E');
  yield* until(c, () => c.has('fireHome'), 0, 1500, 'Fire home through the door Earth holds');
  yield* home(c, 2);
};
const fireGoesWhenEarthHolds = function* (c) {
  yield* go(c, 21.5, { noHop: true });
  yield* dropDown(c, 20, 14 * T, 'Fire on the plate');
  yield* giveWay(c, 'stone');
  yield* until(c, () => c.ent('doorW').s.open >= 32, 0, 600, 'the far key to open Water\'s door');
  c.flag('run1');
  yield* dropDown(c, 20, 14 * T, 'Fire back on the plate');
  yield* until(c, () => c.has('earthPastL'), 0, 3000, 'Earth through the gate');
  yield* hopTo(c, 1, 30, 10);                          // out of Earth's way
  yield* until(c, () => homesOpen(c), 0, 1200, 'Earth on E');
  yield* home(c, 38);
  c.flag('fireHome');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [
      { name: 'Fire stands firm on the plate', scripts: { fire: fireStandsFirm, water, earth, air } },
      { name: 'Nobody brakes the second stone', scripts: { fire, water: waterStaysOut, earth, air } },
      { name: 'Earth holds key E himself instead of the second stone', scripts: { fire: fireGoesWhenEarthHolds, water, earth: earthHoldsE, air } },
    ],
  }],
  roles: {
    'fire,water,earth,air': {
      earth: 'Takes both stones up the hoist and pushes each into the slot above the chute.',
      air: 'Turns the hoist\'s turbine for both trips.',
      fire: 'Opens the launch gate by standing in the stone\'s path, and jumps clear onto his lava once it is through: twice.',
      water: 'Let in by the first stone, she stands in the second one\'s way so it stops on the key.',
    },
  },
};
