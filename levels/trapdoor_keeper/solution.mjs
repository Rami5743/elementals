// Trapdoor Keeper: the stone rides the first trapdoor down with Earth, is pushed off onto the berth
// in the hall (which holds the attic AND hall gates for good), and Earth pounds the second trapdoor
// alone, landing on the cellar post just as the other three keys of the home gate are held.
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, until, wait, waitFlag } from '../../kit.mjs';

const open = (c, id) => c.ent(id).s.open >= 90;
const stoneX = (c) => c.ent('stone').s.x / TILE;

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
    yield c.me.grounded === 1 && c.cx < 25.6 * TILE ? IN_RIGHT : 0;
  }
  throw new Error(`${c.me.element} did not drop below row ${row}`);
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // push the stone along the attic onto the trapdoor, over the post and on to the far half
  yield* go(c, 18.6);
  yield* until(c, () => stoneX(c) >= 26.0, IN_RIGHT, 900, 'the stone to reach the far half of the trapdoor');
  yield* go(c, 25);
  // stay on the post (the attic gate is open) until Fire and Air are through it
  yield* waitFlag(c, 'fireThrough');
  yield* waitFlag(c, 'airThrough');
  yield* poundHere(c); // trapdoor and stone go down together
  if (c.me.y / TILE < 8) throw new Error('earth did not fall to the hall');
  // push the stone off the hall trapdoor onto the berth
  yield* until(c, () => stoneX(c) >= 27.95, IN_RIGHT, 600, 'the stone to reach the berth');
  c.flag('berthed');
  yield* go(c, 25);
  // the last pound waits for the wing plate and the vane
  yield* waitFlag(c, 'fireOnPlate');
  yield* waitFlag(c, 'airOnVane');
  yield* poundHere(c); // alone this time: onto the cellar post
  c.flag('earthDown');
  yield* until(c, () => open(c, 'gate_home') && c.ent('gate_home').s.on === 1, 0, 900, 'the home gate');
  yield* go(c, 2);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* until(c, () => open(c, 'gate_attic'), 0, 900, 'the attic gate');
  yield* go(c, 7); // gem
  yield* go(c, 5); // the vane
  c.flag('airThrough');
  c.flag('airOnVane');
  yield* until(c, () => c.ent('gate_home').s.open >= 120, 0, 3000, 'the home gate to latch');
  yield* waitFlag(c, 'fireOut');
  yield* go(c, 2.2);
  yield* until(c, () => c.me.y / TILE > 7, IN_LEFT, 200, 'the drop into the hall wing');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing in the hall wing');
  yield* go(c, 24); // through the hall gate (the stone on the berth holds it)
  yield* dropInChute(c, 13);
  yield* go(c, 8);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* until(c, () => open(c, 'gate_attic') && c.player('air').x < 10.5 * TILE, 0, 900, 'the attic gate and Air');
  yield* go(c, 9);
  c.flag('fireThrough');
  yield* go(c, 3);
  yield* until(c, () => c.me.y / TILE > 7, IN_LEFT, 200, 'the drop into the hall wing');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing in the hall wing');
  yield* go(c, 4); // gem
  yield* go(c, 6); // the wing plate
  c.flag('fireOnPlate');
  yield* until(c, () => c.ent('gate_home').s.open >= 120, 0, 3000, 'the home gate to latch');
  yield* until(c, () => open(c, 'gate_hall'), 0, 600, 'the hall gate');
  yield* go(c, 24);
  c.flag('fireOut');
  yield* dropInChute(c, 13);
  yield* until(c, () => c.player('water').inDoor === 1, 0, 900, 'Water home');
  yield* go(c, 6);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'earthDown');
  yield* go(c, 24);
  // both trapdoors are gone: straight down the chute to the cellar
  yield* dropInChute(c, 13);
  yield* go(c, 29); // gem, then the cellar plate
  yield* until(c, () => c.ent('gate_home').s.open >= 120, 0, 900, 'the home gate to latch');
  yield* until(c, () => c.player('earth').x < 20 * TILE, 0, 900, 'Earth to go ahead');
  yield* go(c, 4);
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
      earth: 'The keeper: rides the first trapdoor down with the stone, berths the stone in the hall, and pounds the second trapdoor alone onto the cellar post.',
      air: 'Holds the vane in the attic wing, the one key no one else can turn.',
      fire: 'Drops into the hall wing and holds its plate, then leaves through the hall gate the berthed stone is holding.',
      water: 'Follows Earth down the chute and holds the cellar plate.',
    },
  },
};
