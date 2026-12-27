// Lock Keeper: each lift comes down onto whoever holds its door open.
//
// Round 1: Earth holds the heavy plate that opens door 1, Water hops the sludge into the garden
// and throws lever 1. Lift 1 comes down onto Earth's head and stops there; Earth steps off (door
// 1 shuts behind Water), the lift lands, he rides it up and drops down the chute beside door 2.
// Round 2, the other way round: Water stands in her pool on the plate that opens door 2, Earth
// goes through to lever 2, lift 2 comes down onto Water, she steps off (door 2 shuts behind
// Earth), it lands, she rides it up to her door.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, interact, jump, until, waitFlag, wait } from '../../kit.mjs';

const T = TILE;
const liftY = (c, id) => c.ent(id).s.y;
const doorOpen = (c, id) => c.ent(id).s.open >= 3 * T - 2;
const P = (c, el) => c.player(el);
const feet = (p) => p.y + 30;

/** A hopping walk, for one-tile steps up onto a lift. */
function* bound(c, x, max = 600) {
  const goal = x * T + T / 2;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const dx = goal - c.cx;
    if (Math.abs(dx) < 5 && c.me.grounded === 1) return;
    if (c.me.grounded === 1 && Math.abs(c.me.vx) < 0.5 && t > 2) h = 12;
    yield (dx > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 8); // onto the heavy plate: door 1 opens
  yield* waitFlag(c, 'lever1');
  // the lift has come down onto my head and stopped there
  yield* until(c, () => liftY(c, 'lift1') > 6 * T && c.ent('lift1').s.vy === 0, 0, 600, 'lift 1 to stop on my head');
  yield* go(c, 6.5); // step off: door 1 shuts, the lift lands
  yield* until(c, () => liftY(c, 'lift1') >= 13 * T - 1, 0, 300, 'lift 1 to land');
  yield* bound(c, 8);
  c.flag('aboard1');
  yield* until(c, () => liftY(c, 'lift1') <= 4 * T + 1, 0, 600, 'lift 1 to reach the top');
  yield* go(c, 3); // the gem
  yield* go(c, 29); // into the chute
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 17 * T - 1, 0, 300, 'landing in the pool room');
  yield* go(c, 30);
  c.flag('ready2');
  yield* until(c, () => doorOpen(c, 'door2'), 0, 1200, 'door 2 to open');
  yield* go(c, 34); // through door 2 and down into the garden
  yield* go(c, 35);
  yield* interact(c);
  c.flag('lever2');
  yield* waitFlag(c, 'aboard2');
  yield* interact(c);
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* until(c, () => doorOpen(c, 'door1'), 0, 600, 'door 1 to open');
  yield* go(c, 12, { noHop: true });
  yield* jump(c, 1, { steerUntil: 15.5 }); // over the sludge and down into the garden
  yield* go(c, 17);
  yield* interact(c);
  c.flag('lever1');
  yield* waitFlag(c, 'aboard1');
  yield* interact(c);
  yield* go(c, 22);
  yield* waitFlag(c, 'ready2');
  yield* go(c, 26); // onto the plate, standing in my pool: door 2 opens
  yield* waitFlag(c, 'lever2');
  yield* until(c, () => liftY(c, 'lift2') > 6 * T && c.ent('lift2').s.vy === 0, 0, 600, 'lift 2 to stop on my head');
  yield* go(c, 24.6); // step off: door 2 shuts, the lift lands
  yield* until(c, () => liftY(c, 'lift2') >= 16 * T - 1, 0, 300, 'lift 2 to land');
  yield* bound(c, 26);
  c.flag('aboard2');
  yield* until(c, () => liftY(c, 'lift2') <= 4 * T + 1, 0, 600, 'lift 2 to reach the top');
  yield* go(c, 24);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    { elements: ['earth', 'water'], scripts: { earth, water } },
  ],
  roles: {
    'earth,water': {
      earth: 'Holds the heavy plate under lift 1, then goes through door 2 to work lift 2.',
      water: 'Works lift 1 from the garden, then holds the plate in her pool under lift 2.',
    },
  },
};
