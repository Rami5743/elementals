// Sent Up — Fire is in the loft, Water in the hall below, and the lift between them goes down
// only while its seat (a plate over a one-tile lava pocket in the loft) is held. Only Fire, in
// his own lava, or the crate, floating on it, can hold the seat, and the crate lies beyond Water's
// pool in the loft. So Fire has to call the lift down and then GIVE UP the seat to send Water up;
// Water ferries the crate over her pool onto the seat; and the lift, held down for good, lets
// both of them drop down the shaft to the hall.
import { IN_JUMP, IN_RIGHT, TILE, go, jump, leap, until, wait, waitFlag } from '../../kit.mjs';

const TOP = 7 * TILE;
const BOTTOM = 19 * TILE;
const liftY = (c) => c.ent('lift').s.y;
const seatOn = (c) => c.ent('seat').s.on === 1;
const grounded = (c) => c.me.grounded === 1;

/** From the lift at the bottom of the well, hop up the step into the hall. */
function* climbOut(c) {
  let h = 0;
  for (let t = 0; t < 300; t++) {
    if (grounded(c) && c.bottom <= 18 * TILE && c.tx >= 22.3) return;
    if (grounded(c)) h = 12;
    yield IN_RIGHT | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not climb out of the well (at ${c.tx.toFixed(1)})`);
}

/** Fall down the open shaft onto the lift, which the crate holds at the bottom. */
function* dropDown(c) {
  yield* until(c, () => c.tx >= 20.4, IN_RIGHT, 200, 'stepping into the shaft');
  yield* until(c, () => grounded(c) && c.bottom >= BOTTOM - 2, 0, 300, 'landing on the lift');
}

const fire = function* (c) {
  yield* go(c, 26); // the gem over the loft
  yield* jump(c, 0, { hold: 20 });
  yield* go(c, 16); // into the lava pocket: the seat
  yield* waitFlag(c, 'aboard');
  yield* go(c, 18.2); // and off it again: the lift goes back up with Water
  yield* until(c, () => seatOn(c), 0, 3000, 'the crate to land on the seat');
  yield* until(c, () => liftY(c) >= BOTTOM, 0, 600, 'the lift to reach the bottom');
  yield* dropDown(c);
  yield* climbOut(c);
  yield* go(c, 30);
  yield* until(c, () => false, 0, 1200, 'home');
};

const water = function* (c) {
  yield* until(c, () => liftY(c) >= BOTTOM, 0, 1500, 'the lift to come down');
  yield* go(c, 21); // down the step onto the lift
  c.flag('aboard');
  yield* until(c, () => liftY(c) <= TOP && grounded(c), 0, 900, 'riding up');
  yield* go(c, 17.3); // past Fire
  yield* leap(c, 14.8); // over the lava seat
  yield* go(c, 9); // her gem, over the middle of the pool
  yield* jump(c, 0, { hold: 20 });
  yield* go(c, 5.3); // on to the crate
  yield* leap(c, 1.6); // over it
  yield* until(c, () => seatOn(c), IN_RIGHT, 1500, 'ferrying the crate onto the seat');
  c.flag('seated');
  yield* go(c, 2); // back over the pool to her door
  yield* until(c, () => false, 0, 1200, 'home');
};

// ---- Shortcuts that must fail ----

/** Fire calls the lift down for Water, then gives up the seat and jumps after it as it comes back up. */
const fireDropsAfterIt = function* (c) {
  yield* go(c, 16);
  yield* until(c, () => liftY(c) >= BOTTOM, 0, 900, 'the lift to reach the bottom');
  yield* until(c, () => c.tx >= 20.4, IN_RIGHT, 200, 'stepping into the shaft');
  // fall, then try every tick to walk (or hop) out into the hall as the lift passes it
  for (let i = 0; i < 400 && !(grounded(c) && c.tx >= 22.3); i++) yield IN_RIGHT | (i % 20 < 12 ? IN_JUMP : 0);
  yield* go(c, 30);
  yield* until(c, () => false, 0, 6000, 'home');
};
const waterWaits = function* (c) {
  yield* go(c, 33);
  yield* until(c, () => false, 0, 6000, 'home');
};

/** Water stands in for Fire on the seat, so that he can ride down. */
const waterHoldsTheSeat = function* (c) {
  yield* until(c, () => liftY(c) >= BOTTOM, 0, 1500, 'the lift to come down');
  yield* go(c, 21);
  c.flag('aboard');
  yield* until(c, () => liftY(c) <= TOP && grounded(c), 0, 900, 'riding up');
  yield* go(c, 16); // into the lava
  yield* until(c, () => false, 0, 6000, 'holding');
};
const fireRidesWithHer = function* (c) {
  yield* go(c, 16);
  yield* waitFlag(c, 'aboard');
  yield* go(c, 18.2);
  yield* until(c, () => liftY(c) <= TOP, 0, 900, 'the lift to come up');
  yield* wait(c, 30);
  yield* go(c, 21);
  yield* until(c, () => false, 0, 6000, 'riding');
};

/** Water goes for Fire's way up, the updraft at the end of the hall, instead of waiting for the lift. */
const waterTakesTheUpdraft = function* (c) {
  yield* go(c, 33);
  for (let i = 0; i < 600; i++) yield IN_RIGHT | (i % 30 < 15 ? IN_JUMP : 0);
  yield* until(c, () => false, 0, 6000, 'gone up');
};
const fireSitsAndWaits = function* (c) {
  yield* go(c, 16);
  yield* until(c, () => false, 0, 6000, 'sitting');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [
        { name: 'Fire jumps down the shaft after the lift as it comes back up', scripts: { fire: fireDropsAfterIt, water: waterWaits }, maxTicks: 3000 },
        { name: 'Water rides Fire\'s updraft up instead of the lift', scripts: { fire: fireSitsAndWaits, water: waterTakesTheUpdraft }, maxTicks: 3000 },
        { name: 'Water holds the seat while Fire rides down', scripts: { fire: fireRidesWithHer, water: waterHoldsTheSeat }, maxTicks: 3000 },
      ],
    },
  ],
  roles: {
    'fire,water': {
      fire: 'Sits in the lava to call the lift down, then gives up the seat so that it carries Water up.',
      water: 'Rides up, ferries the crate over her pool and pushes it onto the seat, which holds the lift down for both of them.',
    },
  },
};
