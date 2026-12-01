// Doormat: solution scripts. One generator per player, yielding input bits once a tick.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait, waitFlag } from '../../kit.mjs';

const FLOOR = 17;
const grounded = (c) => c.me.grounded === 1;
/** Walk to tile x, then edge in until the game counts us as standing in our own door. */
function* home(c, x) {
  yield* go(c, x);
  const dir = () => (c.cx < x * TILE ? IN_RIGHT : IN_LEFT);
  for (let t = 0; c.me.inDoor !== 1; t++) {
    if (t > 120) throw new Error(`${c.me.element} could not stand in its door`);
    yield t % 3 === 0 ? dir() : 0;
  }
}
/** Hold a direction until we are standing on the floor of the hall at or past tile x. */
function* flyTo(c, x, dir) {
  yield* until(c, () => grounded(c) && c.bottom === FLOOR * TILE && (dir > 0 ? c.tx >= x : c.tx <= x),
    dir > 0 ? IN_RIGHT : IN_LEFT, 900, `${c.me.element} to fly to x=${x}`);
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 3.5);                         // onto the anvil: the first of the wind's two keys
  c.flag('anvil');
  yield* waitFlag(c, 'torch');               // Fire's torch takes over from the anvil
  yield* go(c, 8.5);                         // past her gem, to where Air will come
  yield* waitFlag(c, 'air-ready');
  const air = c.player('air');
  // jump up onto Air's head
  for (let t = 0; ; t++) {
    if (t > 0 && grounded(c)) break;
    if (t > 120) throw new Error('earth could not jump onto Air');
    const d = air.x + 10 - (c.me.x + 13);    // centre to centre
    const steer = Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
    yield (t < 14 ? IN_JUMP : 0) | (t < 6 ? 0 : steer);
  }
  if (Math.abs(c.bottom - air.y) > 2) throw new Error('earth landed beside Air, not on her');
  c.flag('mounted');
  yield* waitFlag(c, 'landed');
  yield* home(c, 32.5);                        // off Air's head and home
  c.flag('earth-home');
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'torch');
  yield* go(c, 21.5);                        // walk up to the door from the bare side
  yield* flyTo(c, 11, -1);                   // the wind takes Air over the mat
  yield* go(c, 10);
  c.flag('air-ready');
  yield* waitFlag(c, 'mounted');
  yield* wait(c, 10);
  yield* flyTo(c, 22, 1);                    // carrying Earth: in at the mat, out past the door
  c.flag('landed');
  yield* waitFlag(c, 'earth-home');
  yield* home(c, 34.5);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* waitFlag(c, 'anvil');
  yield* waitFlag(c, 'bell');
  yield* flyTo(c, 22, 1);                    // into the wind on the mat, through the open door
  yield* go(c, 29.5);                        // past his gem, over Water, to the torch
  yield* until(c, () => c.ent('torch').s.on === 1, IN_RIGHT, 120, 'the torch to light');
  c.flag('torch');
  yield* home(c, 36.5);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 27.5);                        // the bell: the wind's other key, for both flights
  c.flag('bell');
  yield* waitFlag(c, 'landed');
  yield* wait(c, 30);
  yield* home(c, 1.5);                       // the door lets her out: she walks up from the bare side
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
      fire: 'Flies over the mat while Earth and Water hold the wind on, then lights the torch that keeps it on.',
      water: 'Holds the bell through both flights, then walks home through the door from the bare side.',
      earth: 'Holds the anvil so Fire can fly, then rides over the mat on Air\'s head.',
      air: 'Walks back over to the start through the door, and flies Earth across.',
    },
  },
};
