import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, interact, jump, leap, until, wait, waitFlag } from '../../kit.mjs';

const TOP = 5 * TILE; // the lift's platform at the top stop
const BOTTOM = 20 * TILE; // and at the bottom, flush with the hall
const liftY = (c) => c.ent('lift').s.y;
const atTop = (c) => liftY(c) <= TOP + 1;
const atBottom = (c) => liftY(c) >= BOTTOM - 1;
const atMezzanine = (c) => Math.abs(liftY(c) - (12 * TILE + 30)) <= 3; // a load under the low roof
const stoneX = (c) => c.ent('stone').s.x;

/** One jump toward tile x, steering until landed. */
function* hop1(c, x, hold = 20) {
  const goal = x * TILE + TILE / 2;
  for (let t = 0; t < 200; t++) {
    const d = goal - c.cx;
    const dir = Math.abs(d) < 4 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
    if (t > 4 && c.me.grounded === 1) return;
    yield dir | (t < hold ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} hop to ${x} did not land`);
}

/** Hop toward tile x, jumping again on every landing, until standing on it. */
function* hop(c, x, hold = 20, max = 400) {
  const goal = x * TILE + TILE / 2;
  let press = 0;
  let rest = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 8 && c.me.grounded === 1 && press === 0) return;
    if (press === 0 && rest === 0 && c.me.grounded === 1) rest = 3;
    let bits = Math.abs(d) < 4 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
    if (rest > 0) { rest--; if (rest === 0) press = hold; }
    else if (press > 0) { press--; bits |= IN_JUMP; }
    yield bits;
  }
  throw new Error(`${c.me.element} could not hop to ${x} (at ${c.tx.toFixed(2)})`);
}

/** Water: works the hall's lever (her own water is the only way to it), then rides last on Air's lever. */
/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 1); // her gem, at the back of her own water
  yield* go(c, 2);
  yield* waitFlag(c, 'air-aboard');
  yield* interact(c); // up: Air in the low-roofed column stops it at the mezzanine
  yield* until(c, () => c.has('air-off') && atTop(c), 0, 1200, 'the lift to reach the top');
  yield* interact(c); // down again, the stone still aboard
  yield* until(c, () => atBottom(c), 0, 1200, 'the lift to come down');
  yield* waitFlag(c, 'earth-aboard');
  yield* interact(c); // up: Earth gets off halfway, the stone goes on alone
  yield* waitFlag(c, 'air-across');
  yield* interact(c); // down, empty
  yield* until(c, () => atBottom(c), 0, 1200, 'the lift to come down');
  yield* waitFlag(c, 'fire-aboard');
  yield* interact(c); // up with Fire in the open column
  yield* waitFlag(c, 'fire-off');
  yield* interact(c); // down: her own ride needs Fire's lever now
  yield* until(c, () => atBottom(c), 0, 1200, 'the lift to come down');
  yield* go(c, 19);
  c.flag('water-aboard');
  yield* until(c, () => atTop(c), 0, 1200, 'the lift to carry Water up');
  yield* hop(c, 22);
  yield* go(c, 24);
  yield* hop(c, 26);
  yield* go(c, 27);
};

/** Air: rides the low-roofed column to the mezzanine, stands in the mist as Earth's ladder, then climbs. */
/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 18);
  c.flag('air-aboard');
  yield* until(c, () => atMezzanine(c), 0, 1200, 'the lift to stop at the mezzanine');
  yield* go(c, 3);
  c.flag('air-off');
  yield* waitFlag(c, 'earth-up');
  yield* jump(c, 0); // up through the gratings, one at a time
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
  yield* go(c, 1); // her gem, at the back of the second grating
  yield* go(c, 3);
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
  yield* hop1(c, 6);
  yield* waitFlag(c, 'stone-off');
  yield* go(c, 19);
  yield* hop(c, 22);
  c.flag('air-across');
  yield* go(c, 24);
  yield* hop(c, 26);
  yield* go(c, 30);
};

/** Earth: rides under the low roof with the stone beside him, climbs from Air's head, unloads the stone up top. */
/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'air-off');
  yield* until(c, () => atBottom(c), 0, 1200, 'the lift to come down');
  yield* go(c, 18);
  c.flag('earth-aboard');
  yield* until(c, () => atMezzanine(c), 0, 1200, 'the lift to stop at the mezzanine');
  yield* go(c, 5);
  yield* hop1(c, 3, 12); // onto Air's head
  yield* hop1(c, 2); // up onto the first grating
  c.flag('earth-up');
  yield* hop1(c, 2);
  yield* hop1(c, 2);
  yield* hop1(c, 5);
  yield* go(c, 10);
  yield* jump(c, 0); // his gem, a jump above the loft floor
  yield* go(c, 16);
  yield* until(c, () => atTop(c), 0, 1200, 'the lift to wait at the top');
  yield* until(c, () => stoneX(c) >= 20 * TILE && c.ent('stone').s.y > 5 * TILE, IN_RIGHT, 600, 'the stone into the scale');
  yield* go(c, 19);
  yield* hop(c, 22);
  yield* go(c, 24);
  c.flag('stone-off');
  yield* hop(c, 26);
  yield* go(c, 33);
};

/** Fire: rides the open column once the stone is off, and works the top lever (in the lava) for Water. */
/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* waitFlag(c, 'air-across');
  yield* until(c, () => atBottom(c), 0, 1200, 'the lift to come down');
  yield* go(c, 19);
  c.flag('fire-aboard');
  yield* until(c, () => atTop(c), 0, 1200, 'the lift to carry Fire up');
  yield* hop(c, 22);
  c.flag('fire-off');
  yield* go(c, 24);
  yield* hop(c, 26);
  yield* go(c, 38); // his gem, through the lava past the lever
  yield* go(c, 36);
  yield* waitFlag(c, 'water-aboard');
  yield* interact(c);
  yield* until(c, () => c.player('water').inDoor === 1, 0, 1500, 'Water home');
  yield* go(c, 28);
};


// ---- Shortcuts that must fail -------------------------------------------------------------

/** Earth rides on top of the stone, alone in the open column, and tries to unload it at the top. */
/** @type {import('../../kit.mjs').Script} */
const earthRidesTheStone = function* (c) {
  yield* go(c, 17);
  yield* hop1(c, 19); // up onto the stone
  c.flag('on-stone');
  yield* until(c, () => liftY(c) < 7 * TILE && c.ent('lift').s.vy === 0, 0, 1200, 'the lift to stop');
  yield* wait(c, 30);
  yield* go(c, 18, { max: 200 }); // step left onto the other column, behind the stone
  yield* until(c, () => stoneX(c) >= 20 * TILE, IN_RIGHT, 300, 'the stone into the scale');
};
/** @type {import('../../kit.mjs').Script} */
const waterSendsTheStone = function* (c) {
  yield* go(c, 2);
  yield* waitFlag(c, 'on-stone');
  yield* interact(c);
};

/** Fire stands outside the mist as Earth's ladder (Earth and Fire both dropped at the mezzanine). */
/** @type {import('../../kit.mjs').Script} */
const fireLadder = function* (c) {
  yield* go(c, 18);
  c.flag('fire-aboard');
  yield* until(c, () => atMezzanine(c), 0, 1200, 'the mezzanine');
  yield* go(c, 4);
  c.flag('fire-off');
};
/** @type {import('../../kit.mjs').Script} */
const earthClimbsFire = function* (c) {
  yield* waitFlag(c, 'fire-off');
  yield* until(c, () => atBottom(c), 0, 1200, 'the lift to come down');
  yield* go(c, 18);
  c.flag('earth-aboard');
  yield* until(c, () => atMezzanine(c), 0, 1200, 'the mezzanine');
  yield* go(c, 6);
  yield* hop1(c, 4, 12); // onto Fire's head
  yield* hop1(c, 2); // and up-left toward the first grating
  yield* until(c, () => c.me.y < 9 * TILE, 0, 60, 'Earth up on the grating');
};
/** @type {import('../../kit.mjs').Script} */
const waterRunsTwoRides = function* (c) {
  yield* go(c, 2);
  yield* waitFlag(c, 'fire-aboard');
  yield* interact(c);
  yield* until(c, () => c.has('fire-off') && atTop(c), 0, 1200, 'the top');
  yield* interact(c);
  yield* until(c, () => atBottom(c), 0, 1200, 'the bottom');
  yield* waitFlag(c, 'earth-aboard');
  yield* interact(c);
};
const idle = function* (c) { yield* wait(c, 10); };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Earth rides up on top of the stone', scripts: { fire: idle, water: waterSendsTheStone, earth: earthRidesTheStone, air: idle } },
        { name: 'Fire is the ladder, outside the mist', scripts: { fire: fireLadder, water: waterRunsTwoRides, earth: earthClimbsFire, air: idle } },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      water: 'Works the hall lever from her own water; rides up last.',
      air: 'Rides under the low roof to the mezzanine and is the ladder in the mist.',
      earth: 'Rides beside the stone, gets off halfway, climbs and unloads it at the top.',
      fire: 'Rides up once the stone is off and works the top lever from the lava.',
    },
  },
};
