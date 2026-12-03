// Last Aboard: solution scripts. See NOTES.md for the design.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, until, wait, waitFlag } from '../../kit.mjs';

const LOFT = 5, HALL = 13, BANK = 11, CELLAR = 21;

/** Hop toward tile x (over the step, the lip, a partner). */
function* bound(c, x, hold = 14, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 6 && c.me.grounded === 1) return;
    if (c.me.grounded === 1 && h <= 0) h = hold;
    yield (Math.abs(d) < 6 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
}

/** Climb a ladder of gratings, two rows a rung, up to floor row `top`. */
function* climb(c, top) {
  for (let n = 0; n < 8 && c.bottom > top * TILE; n++) {
    const goal = c.bottom - 2 * TILE;
    yield* until(c, () => c.me.grounded === 1, 0, 60, 'to stand before a rung');
    for (let t = 0; t < 14; t++) yield IN_JUMP;
    yield* until(c, () => c.me.grounded === 1 && c.bottom === goal, 0, 120, `the rung at row ${goal / TILE}`);
  }
}

/** Drop through every grating below, down to floor row `row`. */
function* dropTo(c, row) {
  for (let t = 0; t < 400; t++) {
    if (c.me.grounded === 1 && c.bottom === row * TILE) return;
    yield t % 4 < 2 ? IN_DOWN : 0;
  }
  throw new Error(`${c.me.element} could not drop to row ${row} (bottom row ${c.bottom / TILE})`);
}

const onFloor = (c, row) => c.me.grounded === 1 && c.bottom === row * TILE;

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 3);                                         // onto the rider pan
  c.flag('fire_on_lift');
  yield* until(c, () => onFloor(c, LOFT), 0, 900, 'the rope to lift Fire to the loft');
  yield* go(c, 1);                                         // the fire gem, on the first loft plate
  c.flag('fire_up');
  yield* until(c, () => c.player('earth').inDoor === 1, 0, 9000, 'Earth to come up and go home');
  yield* until(c, () => c.player('water').inDoor === 1, 0, 600, 'Water to go home');
  yield* go(c, 5);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* dropTo(c, CELLAR);                                // down the west well
  yield* go(c, 25);                                        // the water gem
  yield* go(c, 33);                                        // out of Earth's way
  yield* waitFlag(c, 'earth_on_bank');
  yield* go(c, 30);
  yield* climb(c, BANK);
  yield* bound(c, 27);                                     // over the lip onto the freeze pad
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 60, 'the pool to freeze');
  c.flag('frozen');
  yield* waitFlag(c, 'staged');                            // hold the pad while Earth pushes
  yield* bound(c, 30);
  yield* dropTo(c, CELLAR);
  yield* go(c, 7);
  yield* climb(c, HALL);
  yield* go(c, 3);                                         // onto the rider pan
  c.flag('water_on_lift');
  yield* until(c, () => onFloor(c, LOFT), 0, 1500, 'the rope to lift Water to the loft');
  yield* go(c, 2);                                         // the second loft plate
  c.flag('water_up');
  yield* until(c, () => c.player('earth').inDoor === 1, 0, 9000, 'Earth to come up and go home');
  yield* go(c, 7);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // 1. Earth is the counterweight that lifts Fire.
  yield* waitFlag(c, 'fire_on_lift');
  yield* bound(c, 10.5);                                   // over the step onto the counterweight pan
  yield* until(c, () => onFloor(c, CELLAR), 0, 900, 'the pan to sink to the cellar');
  yield* waitFlag(c, 'fire_up');
  // 2. Across the cellar and up to the stone, which goes onto the shelf over Water's ice.
  yield* go(c, 20);                                        // the earth gem
  yield* go(c, 30);
  yield* climb(c, BANK);
  yield* bound(c, 24.4);                                   // over the lip, behind the stone
  c.flag('earth_on_bank');
  yield* waitFlag(c, 'frozen');
  yield* until(c, () => c.ent('stone').s.x < 14 * TILE || c.tx <= 15.3, IN_LEFT, 1200, 'the stone onto the slope');
  yield* until(c, () => c.ent('stone').s.x < 13.6 * TILE, 0, 240, 'the stone to roll down against the gate');
  c.flag('staged');
  yield* go(c, 20);                                        // back across the ice
  yield* until(c, () => c.player('water').y > 13 * TILE, 0, 900, 'Water to go down the ladder');
  yield* bound(c, 30);
  yield* dropTo(c, CELLAR);
  yield* go(c, 12);
  // 3. Earth lifts Water.
  yield* waitFlag(c, 'water_on_lift');
  yield* go(c, 7);
  yield* climb(c, HALL);
  yield* bound(c, 10.5);
  yield* until(c, () => onFloor(c, CELLAR), 0, 900, 'the pan to sink again');
  yield* waitFlag(c, 'water_up');
  // 4. Earth rides the rider pan himself, and his weight on it lets the stone go.
  yield* go(c, 7);
  yield* climb(c, HALL);
  yield* go(c, 3);
  yield* until(c, () => onFloor(c, LOFT), 0, 900, 'the stone to lift Earth');
  yield* go(c, 10);
};

// ---- shortcuts that must fail -------------------------------------------------------------
// 1. The two light players together on the counterweight pan try to lift Earth: 1 + 1 against
//    Earth's 2 and the rider pan's own half, so the rope does not move.
const earthWaitsOnTheLift = function* (c) {
  yield* go(c, 3);
  c.flag('earth_on_lift');
  yield* until(c, () => onFloor(c, LOFT), 0, 2400, 'the two light players to lift Earth');
};
const fireOntoTheCounterweight = function* (c) {
  yield* waitFlag(c, 'earth_on_lift');
  yield* bound(c, 10.2);
  yield* until(c, () => onFloor(c, CELLAR), 0, 2400, 'the pan to sink');
};
const waterOntoTheCounterweight = function* (c) {
  yield* waitFlag(c, 'earth_on_lift');
  yield* wait(c, 90);
  yield* go(c, 8);
  yield* bound(c, 11);
  yield* until(c, () => onFloor(c, CELLAR), 0, 2400, 'the pan to sink');
};

// 2. Earth rides on the stone while only Fire is up: the gate wants both loft plates, so the
//    stone stays behind it and Water would have been stranded below.
const waterFreezesAndStaysBelow = function* (c) {
  yield* dropTo(c, CELLAR);
  yield* go(c, 33);
  yield* waitFlag(c, 'earth_on_bank');
  yield* go(c, 30);
  yield* climb(c, BANK);
  yield* bound(c, 27);
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 60, 'the pool to freeze');
  c.flag('frozen');
  yield* waitFlag(c, 'staged');
  yield* wait(c, 3000);
};
const earthRidesWithoutWater = function* (c) {
  yield* waitFlag(c, 'fire_on_lift');
  yield* bound(c, 10.5);
  yield* until(c, () => onFloor(c, CELLAR), 0, 900, 'the pan to sink to the cellar');
  yield* waitFlag(c, 'fire_up');
  yield* go(c, 30);
  yield* climb(c, BANK);
  yield* bound(c, 24.4);
  c.flag('earth_on_bank');
  yield* waitFlag(c, 'frozen');
  yield* until(c, () => c.ent('stone').s.x < 14 * TILE || c.tx <= 15.3, IN_LEFT, 1200, 'the stone onto the slope');
  yield* until(c, () => c.ent('stone').s.x < 13.6 * TILE, 0, 240, 'the stone to roll down against the gate');
  c.flag('staged');
  yield* go(c, 26);
  yield* bound(c, 30);
  yield* dropTo(c, CELLAR);
  yield* go(c, 7);
  yield* climb(c, HALL);
  yield* go(c, 3);
  yield* until(c, () => onFloor(c, LOFT), 0, 1800, 'the stone to lift Earth with only Fire up');
};
const fireUpAndOnHerPlate = function* (c) {
  yield* go(c, 3);
  c.flag('fire_on_lift');
  yield* until(c, () => onFloor(c, LOFT), 0, 900, 'the rope to lift Fire');
  yield* go(c, 1);
  c.flag('fire_up');
  yield* wait(c, 5000);
};

// 3. No ice: Earth shoves the stone into the pool and follows it. Water is no floor for Earth.
const earthWadesAfterTheStone = function* (c) {
  yield* waitFlag(c, 'fire_on_lift');
  yield* bound(c, 10.5);
  yield* until(c, () => onFloor(c, CELLAR), 0, 900, 'the pan to sink to the cellar');
  yield* waitFlag(c, 'fire_up');
  yield* go(c, 30);
  yield* climb(c, BANK);
  yield* bound(c, 24.4);
  yield* until(c, () => c.ent('stone').s.x < 14 * TILE || c.tx <= 15.3, IN_LEFT, 1200, 'the stone across the unfrozen pool');
};
const waterStaysHome = function* (c) { yield* wait(c, 5000); };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [
        { name: 'Fire and Water together lift Earth', scripts: { fire: fireOntoTheCounterweight, water: waterOntoTheCounterweight, earth: earthWaitsOnTheLift }, maxTicks: 3000 },
        { name: 'Earth rides the stone with only Fire up', scripts: { fire: fireUpAndOnHerPlate, water: waterFreezesAndStaysBelow, earth: earthRidesWithoutWater } },
        { name: 'Earth pushes the stone over the unfrozen pool', scripts: { fire: fireUpAndOnHerPlate, water: waterStaysHome, earth: earthWadesAfterTheStone }, maxTicks: 3000 },
      ],
    },
  ],
  roles: {
    'fire,water,earth': {
      earth: 'The only counterweight that lifts a light player; stages the stone; rides last, on the stone.',
      water: 'Freezes the pool so Earth can put the stone on the shelf, so she must stay below until then; holds a loft plate at the end.',
      fire: 'Goes up first and holds a loft plate: the stone is let go only while both light players stand up there.',
    },
  },
};
