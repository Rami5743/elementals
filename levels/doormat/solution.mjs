// Doormat: solution scripts. One generator per player, yielding input bits once a tick.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait, waitFlag } from '../../kit.mjs';

const FLOOR = 17;
const grounded = (c) => c.me.grounded === 1;
const onFloor = (c) => grounded(c) && c.bottom === FLOOR * TILE;

/** Walk to tile x, then edge in until the game counts us as standing in our own door. */
function* home(c, x) {
  yield* go(c, x);
  const dir = () => (c.cx < x * TILE ? IN_RIGHT : IN_LEFT);
  for (let t = 0; c.me.inDoor !== 1; t++) {
    if (t > 120) throw new Error(`${c.me.element} could not stand in its door`);
    yield t % 3 === 0 ? dir() : 0;
  }
}

/** Hold a direction until we stand on the hall floor at or past tile x (the wind does the rest). */
function* flyTo(c, x, dir, max = 900) {
  yield* until(c, () => onFloor(c) && (dir > 0 ? c.tx >= x : c.tx <= x),
    dir > 0 ? IN_RIGHT : IN_LEFT, max, `${c.me.element} to fly to x=${x}`);
}

/** Jump onto a partner's head. */
function* mount(c, el) {
  const p = c.player(el);
  for (let t = 0; ; t++) {
    if (t > 0 && grounded(c)) break;
    if (t > 120) throw new Error(`${c.me.element} could not jump onto ${el}`);
    const d = p.x + 10 - (c.me.x + 13);
    const steer = Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
    yield (t < 14 ? IN_JUMP : 0) | (t < 6 ? 0 : steer);
  }
  if (Math.abs(c.bottom - p.y) > 2) throw new Error(`${c.me.element} landed beside ${el}, not on her`);
}

const allIn = (c) => ['fire', 'air', 'earth'].every((e) => c.player(e).inDoor === 1);
const gateOpen = (c) => c.ent('gate').s.open > 60;

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* until(c, () => gateOpen(c), 0, 600, 'the gate to open');
  yield* go(c, 24.5);                        // out of the bay
  c.flag('earth-out');
  yield* waitFlag(c, 'fire-off-mat');
  yield* wait(c, 30);
  yield* go(c, 2.5);                         // all the way back, through the door from the bare side, onto the anvil
  c.flag('anvil');
  yield* waitFlag(c, 'torch');               // the torch takes over from the anvil
  yield* waitFlag(c, 'air-ready');
  yield* go(c, 5.4);                         // to where Air waits
  yield* mount(c, 'air');
  c.flag('mounted');
  yield* waitFlag(c, 'parked');
  yield* until(c, () => onFloor(c), IN_LEFT, 60, 'earth to step off Air');
  yield* go(c, 24.6);
  c.flag('earth-off');
  yield* waitFlag(c, 'on-mat');
  yield* until(c, () => gateOpen(c), 0, 300, 'the gate to open');
  yield* wait(c, 40);
  yield* home(c, 30.5);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 14.5);                        // onto the mat: the door shuts, the gate opens
  yield* waitFlag(c, 'out');                 // Water and Air are out of the bay
  yield* go(c, 11.5);                        // off the mat: the gate shuts, the door opens
  c.flag('fire-off-mat');
  yield* waitFlag(c, 'bell');
  yield* waitFlag(c, 'anvil');
  yield* flyTo(c, 24, 1);                    // into the wind on the mat, out through the open door
  yield* go(c, 27.2);                        // lights the torch on the way past, takes his gem
  if (c.ent('torch').s.on !== 1) throw new Error('the torch is not lit');
  c.flag('torch');
  yield* waitFlag(c, 'on-mat');
  yield* until(c, () => gateOpen(c), 0, 300, 'the gate to open');
  yield* home(c, 34.5);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* until(c, () => gateOpen(c), 0, 600, 'the gate to open');
  yield* go(c, 23.0);                        // out of the bay, past her gem
  c.flag('water-out');
  yield* waitFlag(c, 'fire-off-mat');
  yield* go(c, 1.5);                         // through the door from the bare side, over to the bell
  for (let t = 0; t < 2 || !grounded(c); t++) yield t < 14 ? IN_JUMP : 0;   // straight up for her gem
  c.flag('bell');
  yield* waitFlag(c, 'earth-off');
  yield* go(c, 14.5);                        // off the bell (the wind dies) and onto the mat
  c.flag('on-mat');
  yield* until(c, () => allIn(c), 0, 1200, 'the others to get home');
  yield* home(c, 5.5);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* until(c, () => gateOpen(c), 0, 600, 'the gate to open');
  yield* go(c, 26);
  yield* waitFlag(c, 'water-out');
  yield* waitFlag(c, 'earth-out');
  c.flag('out');
  yield* waitFlag(c, 'torch');
  yield* go(c, 4.5);                         // from the bare side the door lets Air through; the wind carries her over the mat
  for (let t = 0; t < 70; t++) yield t < 20 ? IN_JUMP : 0;   // straight up for her gem
  yield* go(c, 7);
  c.flag('air-ready');
  yield* waitFlag(c, 'mounted');
  yield* wait(c, 10);
  yield* flyTo(c, 24, 1);                    // with Earth on her head: in at the mat, out past the door
  yield* go(c, 26.2);
  c.flag('parked');
  yield* waitFlag(c, 'on-mat');
  yield* until(c, () => gateOpen(c), 0, 300, 'the gate to open');
  yield* wait(c, 20);
  yield* home(c, 32.5);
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
      fire: 'Opens the gate from the mat to let Water and Air out, flies over the mat on the wind, and lights the torch that lets Earth go.',
      water: 'Walks to the start through the door, holds the bell through both flights, and stands on the mat at the end to open the gate for the others.',
      earth: 'Holds the anvil so Fire can fly, then rides over the mat on Air\'s head.',
      air: 'Walks back to the start through the door and flies Earth across on the wind.',
    },
  },
};
