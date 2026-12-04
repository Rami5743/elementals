// Trapdoor Keeper: the stone rides the first trapdoor down with Earth (on the post half, Earth on the
// far half), is pushed off onto the berth in the hall (which holds the attic AND hall gates for good),
// and Earth pounds the second trapdoor alone, landing on the cellar post just as the other three keys
// of the home gate are held.
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, until, wait, waitFlag } from '../../kit.mjs';

const open = (c, id) => c.ent(id).s.open >= 90;
const stoneX = (c) => c.ent('stone').s.x / TILE;
const latched = (c) => c.ent('gate_home').s.open >= 120;

/** Earth: jump, then a fresh Down press in the air: the pound. */
function* poundHere(c) {
  for (let i = 0; i < 12; i++) yield IN_JUMP;
  yield* until(c, () => c.me.vy >= 0, 0, 60, 'the top of the jump');
  yield IN_DOWN;
  yield* until(c, () => c.me.grounded === 1 && c.me.vy === 0, 0, 240, 'landing after the pound');
  yield* wait(c, 4);
}

/** Walk right off a ledge into the chute and fall straight down until below row `row`. */
function* dropInChute(c, row) {
  for (let t = 0; t < 400; t++) {
    if (c.me.y / TILE > row && c.me.grounded === 1) return;
    yield c.me.grounded === 1 && c.cx < 25.4 * TILE ? IN_RIGHT : 0;
  }
  throw new Error(`${c.me.element} did not drop below row ${row} (at ${c.tx.toFixed(2)}, ${(c.me.y / TILE).toFixed(2)})`);
}

/** Hop over something to the right. */
function* hopRight(c, x) {
  for (let i = 0; i < 14; i++) yield IN_JUMP | IN_RIGHT;
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 120, 'landing beyond the stone');
  yield* go(c, x);
}

/**
 * Earth's script, with two switches for the shortcuts: `rideFirst` (the stone rides the first
 * trapdoor down) and `berth` (the stone is pushed off the hall trapdoor onto the berth).
 * @returns {import('../../kit.mjs').Script}
 */
const makeEarth = ({ rideFirst = true, berth = true } = {}) => function* (c) {
  // stand on the attic post: the attic gate opens and Air goes in to the vane
  yield* go(c, 25);
  yield* waitFlag(c, 'airOnVane');
  // the vane holds the gate now: fetch the stone out of the wing
  yield* go(c, 6.3);
  for (let i = 0; i < 14; i++) yield IN_JUMP | IN_LEFT;
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 120, 'landing beyond the stone');
  yield* go(c, 3.5);
  // push the stone out of the wing and along the attic onto the post half of the trapdoor, and no further
  const stop = rideFirst ? 25.0 : 22.0;
  yield* until(c, () => stoneX(c) >= stop, IN_RIGHT, 900, 'the stone to reach the post');
  // get round it: Earth stands on the far half, so that in the hall it is on the stone's right
  yield* go(c, stop - 1.5);
  yield* hopRight(c, 26);
  yield* waitFlag(c, 'airThrough');
  yield* poundHere(c); // trapdoor, stone and keeper go down together
  if (c.me.y / TILE < 8) throw new Error('earth did not fall to the hall');
  if (rideFirst && berth) {
    // push the stone off the hall trapdoor, left onto the berth
    yield* until(c, () => stoneX(c) <= 22.05, IN_LEFT, 600, 'the stone to reach the berth');
    c.flag('berthed');
    yield* go(c, 26);
  }
  if (!rideFirst) yield* go(c, 25); // hold the hall post itself
  c.flag('earthBack');
  if (!rideFirst) {
    yield* waitFlag(c, 'fireOnPlate');
    yield* go(c, 26);
  }
  // the last pound waits for the wing plate and the vane
  yield* waitFlag(c, 'fireOnPlate');
  yield* waitFlag(c, 'airOnVane');
  yield* poundHere(c); // alone this time: onto the cellar post
  c.flag('earthDown');
  yield* until(c, () => latched(c), 0, 900, 'the home gate to latch');
  yield* until(c, () => c.player('water').x < 17 * TILE, 0, 900, 'Water to go ahead');
  yield* go(c, 4);
};
const earth = makeEarth();

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* until(c, () => open(c, 'gate_attic'), 0, 900, 'the attic gate');
  yield* go(c, 8); // gem
  yield* go(c, 2); // over the stone to the vane
  c.flag('airThrough');
  c.flag('airOnVane');
  yield* until(c, () => latched(c), 0, 3000, 'the home gate to latch');
  // back out through the attic gate (the berthed stone holds it) and down the chute
  yield* until(c, () => open(c, 'gate_attic'), 0, 600, 'the attic gate');
  yield* waitFlag(c, 'fireDown');
  yield* dropInChute(c, 13);
  yield* go(c, 8);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* waitFlag(c, 'earthBack');
  yield* go(c, 24);
  yield* dropInChute(c, 7); // into the hall, beside Earth
  yield* until(c, () => open(c, 'gate_hall'), 0, 600, 'the hall gate');
  yield* go(c, 4); // gem
  yield* go(c, 6); // the wing plate
  c.flag('fireOnPlate');
  yield* until(c, () => latched(c), 0, 3000, 'the home gate to latch');
  yield* until(c, () => open(c, 'gate_hall'), 0, 600, 'the hall gate');
  yield* go(c, 24); // over the berthed stone
  yield* dropInChute(c, 13);
  c.flag('fireDown');
  yield* until(c, () => c.player('earth').inDoor === 1, 0, 900, 'Earth home');
  yield* go(c, 6);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'earthDown');
  // both trapdoors are gone: straight down the chute to the cellar
  yield* go(c, 24);
  yield* dropInChute(c, 13);
  yield* go(c, 21); // gem
  yield* go(c, 19); // the cellar plate
  yield* until(c, () => latched(c), 0, 900, 'the home gate to latch');
  yield* go(c, 2);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        {
          name: 'the stone rides both trapdoors down with Earth',
          scripts: { fire, water, air, earth: makeEarth({ berth: false }) },
        },
        {
          name: 'Earth pounds the first trapdoor alone and leaves the stone in the attic',
          scripts: { fire, water, air, earth: makeEarth({ rideFirst: false }) },
        },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      earth: 'The keeper: rides the first trapdoor down with the stone, berths the stone in the hall, and pounds the second trapdoor alone onto the cellar post.',
      air: 'Holds the vane in the attic wing, the one key no one else can turn, and comes back out through the attic gate the berthed stone holds.',
      fire: 'Drops into the hall and holds the wing plate, then leaves through the hall gate the berthed stone is holding.',
      water: 'Follows Earth down the chute and holds the cellar plate.',
    },
  },
};
