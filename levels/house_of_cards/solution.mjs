// House of Cards: the party climbs onto Air in the order it will get off again, top first.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, leap, until, wait, waitFlag, steerTo, interact, drop } from '../../kit.mjs';

const onHeadOf = (c, el) => {
  const p = c.player(el);
  return c.me.grounded === 1 && Math.abs(c.bottom - p.y) < 3 && Math.abs(c.me.x - p.x) < 26;
};

/** Jump off whatever you ride, holding right, and steer to land centred on tile x. */
function* dismount(c, x) {
  for (let i = 0; i < 14; i++) yield IN_JUMP | IN_RIGHT;
  yield* steerTo(c, x);
  yield* go(c, x);
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'stacked');
  yield* wait(c, 20);
  // run for the lip and jump with the whole stack aboard, gliding all the way
  let t = 0;
  while (c.me.grounded === 1 || t < 5) {
    t++;
    yield IN_RIGHT | (c.tx > 6.4 ? IN_JUMP : 0);
    if (t > 200) throw new Error('air never took off');
  }
  for (let i = 0; i < 600 && c.me.grounded !== 1; i++) yield IN_RIGHT | IN_JUMP;
  if (c.bottom !== 13 * TILE) throw new Error(`air landed at ${c.tx.toFixed(1)},${(c.bottom / TILE).toFixed(2)}`);
  c.flag('landed');
  // wait for Fire to melt the ice, then down the hole into the exit hall
  yield* until(c, () => c.ent('ice').s.gone === 1, 0, 600, 'the ice');
  yield* waitFlag(c, 'fire-down');
  yield* go(c, 32.5);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * TILE, IN_RIGHT, 300, 'air down the hole');
  yield* go(c, 36);
  yield* jump(c, 0);
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* leap(c, 4);
  yield* until(c, () => onHeadOf(c, 'air'), 0, 120, 'fire on air');
  c.flag('fire-on');
  yield* waitFlag(c, 'landed');
  yield* wait(c, 5);
  yield* until(c, () => c.ent('ice').s.gone === 1, IN_RIGHT, 600, 'the ice to melt');
  yield* go(c, 32.5);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * TILE, IN_RIGHT, 300, 'fire down the hole');
  c.flag('fire-down');
  yield* go(c, 37);
  yield* interact(c);
  c.flag('g-open');
  yield* go(c, 35);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'fire-on');
  yield* leap(c, 4);
  yield* until(c, () => onHeadOf(c, 'fire'), 0, 120, 'water on fire');
  c.flag('water-on');
  // ride until past the door, then up through the second ledge onto the freeze pad
  yield* until(c, () => c.tx >= 20.3, 0, 900, 'water past the door');
  yield* dismount(c, 22);
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 60, 'the pool to freeze');
  yield* waitFlag(c, 'g-open');
  yield* until(c, () => c.player('air').y > 17 * TILE && c.player('fire').y > 17 * TILE, 0, 600, 'the others off the ice');
  yield* drop(c); // down through the ledge into the pit
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * TILE, IN_RIGHT, 300, 'water in the pit');
  yield* go(c, 34);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'water-on');
  yield* leap(c, 4);
  yield* until(c, () => onHeadOf(c, 'water'), 0, 120, 'earth on water');
  c.flag('stacked');
  // top of the stack, first off: up through the first ledge onto the heavy plate
  yield* until(c, () => c.tx >= 10.3, 0, 900, 'earth over the first ledge');
  yield* dismount(c, 13);
  yield* until(c, () => c.ent('p1').s.on === 1, 0, 60, 'the heavy plate');
  yield* waitFlag(c, 'g-open');
  yield* drop(c); // down through the ledge into the pit
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * TILE, IN_LEFT, 300, 'earth in the pit');
  yield* go(c, 33);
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
      air: 'The glider: carries the whole stack in one flight.',
      earth: 'Climbs on top last and gets off first, onto the heavy plate that opens the door ahead.',
      water: 'Gets off second, onto the freeze pad that ices the landing.',
      fire: 'Rides to the landing and melts the ice wall to the lever.',
    },
  },
};
