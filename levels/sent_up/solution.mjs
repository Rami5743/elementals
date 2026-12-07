// Sent Up — Fire is in the loft, Water in the hall below, and the lift between them goes down
// only while its seat (a plate over a one-tile lava pocket in the loft) is held. Only Fire, in
// his own lava, or the crate, floating on it, can hold the seat, and the crate lies beyond Water's
// pool in the loft. So Fire has to call the lift down and then GIVE UP the seat to send Water up;
// Water ferries the crate over her pool onto the seat; and the lift, held down for good, lets
// Fire drop down the open shaft to the hall while Water stays up.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, leap, until, wait, waitFlag } from '../../kit.mjs';

const TOP = 7 * TILE;
const BOTTOM = 19 * TILE;
const liftY = (c) => c.ent('lift').s.y;
const seatOn = (c) => c.ent('seat').s.on === 1;
const grounded = (c) => c.me.grounded === 1;

/** From the lift at the bottom of the well, hop up the step into the hall. */
export function* climbOut(c) {
  let h = 0;
  for (let t = 0; t < 300; t++) {
    if (grounded(c) && c.bottom <= 18 * TILE && c.tx >= 22.3) return;
    if (grounded(c)) h = 12;
    yield IN_RIGHT | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not climb out of the well (at ${c.tx.toFixed(1)})`);
}

/** From the pool, hop the crate's stop (a one-tile door at the mouth of the bay) into the bay. */
export function* intoTheBay(c) {
  for (let t = 0; !(grounded(c) && c.tx <= 3.6); t++) {
    if (t > 300) throw new Error(`water could not get into the bay (at ${c.tx.toFixed(2)})`);
    yield IN_LEFT | (t < 14 ? IN_JUMP : 0);
  }
}

/** Fall down the open shaft onto the lift, which the crate holds at the bottom. */
export function* dropDown(c) {
  yield* until(c, () => c.tx >= 20.4, IN_RIGHT, 200, 'stepping into the shaft');
  yield* until(c, () => grounded(c) && c.bottom >= BOTTOM - 2, 0, 300, 'landing on the lift');
}

/** Water: from the lift at the top, over the seat and the pool, round the crate and push it home. */
export function* ferry(c) {
  yield* go(c, 17.6); // past Fire, waiting by the shaft
  yield* leap(c, 15); // over the lava seat
  yield* go(c, 9); // her gem, over the middle of the pool
  yield* jump(c, 0, { hold: 20 });
  yield* go(c, 6.6); // on to the crate
  yield* intoTheBay(c); // up onto the crate, over the stop, down onto the plate that lowers it
  yield* go(c, 2.2);
  yield* until(c, () => seatOn(c), IN_RIGHT, 1500, 'ferrying the crate onto the seat');
}

const fire = function* (c) {
  yield* go(c, 14); // through the seat to the bank, for his gem
  yield* jump(c, 0, { hold: 20 });
  yield* go(c, 16); // into the lava pocket: the seat
  yield* waitFlag(c, 'aboard');
  yield* go(c, 19); // and off it again: the lift goes back up with Water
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
  yield* ferry(c);
  yield* go(c, 6.6); // back over the pool
  yield* intoTheBay(c); // and over the stop to her door
  yield* go(c, 2);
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
  yield* go(c, 19);
  yield* until(c, () => liftY(c) <= TOP, 0, 900, 'the lift to come up');
  yield* wait(c, 30);
  yield* go(c, 21);
  yield* until(c, () => false, 0, 6000, 'riding');
};

/** Water goes for Fire's way up, the updraft beside the shaft, instead of riding the lift up. */
const waterTakesTheUpdraft = function* (c) {
  yield* until(c, () => liftY(c) >= BOTTOM, 0, 1500, 'the lift to come down');
  yield* go(c, 21); // onto the lift in the well
  for (let i = 0; i < 600; i++) yield IN_LEFT | (i % 30 < 15 ? IN_JUMP : 0); // into the tunnel at its foot
  yield* until(c, () => false, 0, 6000, 'gone up');
};
const fireSitsAndWaits = function* (c) {
  yield* go(c, 16);
  yield* until(c, () => false, 0, 6000, 'sitting');
};

/** Water walks up to the crate from the pool and pushes it the wrong way, into the bay. */
const waterPushesItIn = function* (c) {
  yield* until(c, () => liftY(c) >= BOTTOM, 0, 1500, 'the lift to come down');
  yield* go(c, 21);
  c.flag('aboard');
  yield* until(c, () => liftY(c) <= TOP && grounded(c), 0, 900, 'riding up');
  yield* go(c, 17.6);
  yield* leap(c, 15);
  yield* until(c, () => c.tx <= 4.2, IN_LEFT, 600, 'pushing the crate into the bay');
};
const fireSendsHerUp = function* (c) {
  yield* go(c, 16);
  yield* waitFlag(c, 'aboard');
  yield* go(c, 19);
  yield* until(c, () => false, 0, 6000, 'waiting');
};

/** Fire drops through the cap of his updraft (Down on the one-way tile) to get down without the crate. */
const fireDownTheUpdraft = function* (c) {
  yield* go(c, 17.6);
  for (let i = 0; i < 600; i++) yield i % 40 < 20 ? IN_DOWN : (i % 80 < 40 ? IN_DOWN | IN_LEFT : IN_DOWN | IN_RIGHT);
  yield* go(c, 30);
  yield* until(c, () => false, 0, 6000, 'home');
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
        { name: 'Fire drops down through the cap of his updraft', scripts: { fire: fireDownTheUpdraft, water: waterWaits }, maxTicks: 3000 },
        { name: 'Water pushes the crate into the corner of the bay', scripts: { fire: fireSendsHerUp, water: waterPushesItIn }, maxTicks: 3000 },
      ],
    },
  ],
  roles: {
    'fire,water': {
      fire: 'Sits in the lava to call the lift down, then gives up the seat so that it carries Water up.',
      water: 'Rides up, ferries the crate over her pool and pushes it onto the seat, which holds the lift down for Fire.',
    },
  },
};
