// Windage: one rope, two platforms. The windy platform lies at the foot of a gale in a sealed pit;
// the other is Earth's only lift. On a rope Fire, Water and the crate weigh 1 each and Earth 2;
// equal sides stay where they are. Nobody can walk out of the pit: the gale is the only way off the
// windy platform, and a body the gale lifts still weighs on the rope until it lands somewhere else.
//   1. The crate starts on the windy platform, so it sinks and Earth's lift waits, empty, up at the
//      deck. Fire and Water drop in beside the crate, press the gale and ride it out over the top,
//      drop through the hatch onto the deck and step onto Earth's lift: 1 against the crate is a tie,
//      2 against 1 brings it down to the bottom hall.
//   2. Water steps off (1 against 1: it stays), Earth steps on, Fire steps off. Both ride the far
//      updraft home and drop back down the gale column onto the windy platform: crate + Fire
//      against Earth is a tie, and Water makes it 3 against 2. Earth rises to the deck.
//   3. Earth latches the heavy seal (its own trapdoor downstairs, and the loft gate) and steps back
//      on its lift. Fire and Water press the gale and are blown out of the pit into the loft:
//      the crate alone (1) cannot hold Earth (2), and Earth rides down.
import { IN_LEFT, IN_RIGHT, IN_DOWN, IN_JUMP, TILE, go, until, wait, waitFlag, interact } from '../../kit.mjs';

const RANGE = 8 * TILE;
const drop = (c) => c.ent('rope').s.d; // how far the windy platform has sunk
const pitDown = (c) => drop(c) >= RANGE; // windy platform at the foot of the pit, Earth's lift at the deck
const pitUp = (c) => drop(c) <= 0; // windy platform flush with the loft, Earth's lift in the bottom hall
const galeOn = (c) => c.ent('gale').s.on === 1;

/** Steer while the gale lifts this player, through the gem column, until above row `top`. */
function* rise(c, gemX, top = 3) {
  const goal = gemX * TILE + TILE / 2;
  for (let t = 0; t < 600 && c.me.y > top * TILE; t++) {
    const d = goal - c.cx;
    yield Math.abs(d) < 4 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
  if (c.me.y > top * TILE) throw new Error(`${c.me.element} did not rise to row ${top}`);
}

/** Hop the lip and drop down the gale column. */
function* intoThePit(c) {
  yield* go(c, 12);
  yield* until(c, () => c.tx > 14 && c.me.grounded === 1, IN_RIGHT | IN_JUMP, 600, 'dropping into the pit');
}

/** From the top of the gale, along the top corridor and down the hatch onto the deck. */
function* overToTheDeck(c) {
  yield* until(c, () => c.tx > 18.6 && c.me.grounded === 1, IN_RIGHT, 600, 'the top corridor');
  yield* go(c, 27);
  yield* until(c, () => c.me.y > 5 * TILE, IN_DOWN, 120, 'dropping through the hatch');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'the deck');
}

/** From the bottom hall up the far updraft, then west along the top and down onto the windy platform. */
function* homeByTheUpdraft(c) {
  yield* go(c, 37.5, { tol: 6 });
  yield* until(c, () => c.me.y < 3 * TILE, 0, 600, 'the far updraft');
  yield* until(c, () => c.tx < 36.5 && c.me.grounded === 1, IN_LEFT, 600, 'the top corridor');
  yield* go(c, 19);
  yield* until(c, () => !galeOn(c), 0, 900, 'the gale to stop');
  yield* until(c, () => c.tx < 17.4, IN_LEFT, 300, 'the column');
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 6 * TILE, 0, 300, 'landing on the windy platform');
}

/** Leave the column to the left and land in the loft. */
function* landInLoft(c) {
  yield* until(c, () => c.tx < 13 && c.me.grounded === 1, IN_LEFT, 600, 'landing in the loft');
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* until(c, () => pitDown(c), 0, 400, 'the crate to sink the windy platform');
  yield* intoThePit(c);
  yield* go(c, 16.6, { tol: 4 });
  c.flag('fireIn');
  yield* waitFlag(c, 'waterIn');
  yield* interact(c); // the gale (the crate can only ever hide one of the two buttons)
  yield* rise(c, 16, 2); // Fire's gem
  yield* overToTheDeck(c);
  c.flag('fireOnDeck');
  // to the far end of Earth's lift: 1 against the crate's 1, a tie, it stays
  yield* until(c, () => c.me.x <= 20 * TILE + 1, IN_LEFT, 300, 'the far end of the lift');
  yield* until(c, () => pitUp(c), 0, 900, 'the lift down to the bottom hall');
  yield* waitFlag(c, 'earthOn');
  yield* go(c, 24); // hops over Earth
  yield* homeByTheUpdraft(c);
  c.flag('fireBack');
  yield* until(c, () => pitDown(c), 0, 900, 'the pit');
  yield* waitFlag(c, 'earthDone');
  yield* until(c, () => galeOn(c), 0, 600, 'the gale');
  yield* rise(c, 16, 5);
  yield* landInLoft(c);
  yield* go(c, 2);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'fireIn');
  yield* intoThePit(c);
  c.flag('waterIn');
  yield* until(c, () => galeOn(c), 0, 300, 'the gale');
  yield* rise(c, 14, 2); // Water's gem
  yield* waitFlag(c, 'fireOnDeck');
  yield* overToTheDeck(c);
  // onto the near end of Earth's lift: 2 against 1, down to the bottom hall
  yield* until(c, () => c.me.x + 22 <= 22 * TILE - 1, IN_LEFT, 300, 'stepping fully onto the lift');
  yield* until(c, () => pitUp(c), 0, 900, 'the lift down to the bottom hall');
  yield* go(c, 26); // off: Fire alone against the crate is a tie, the lift stays for Earth
  c.flag('waterOff');
  yield* waitFlag(c, 'earthOn');
  yield* until(c, () => c.player('fire').x > 23 * TILE, 0, 300, 'Fire off the lift');
  yield* waitFlag(c, 'fireBack');
  yield* homeByTheUpdraft(c);
  yield* until(c, () => pitDown(c), 0, 900, 'the pit');
  yield* waitFlag(c, 'earthDone');
  while (!galeOn(c)) yield* interact(c); // the gale: blown off the scale, both of them
  yield* rise(c, 17, 5);
  yield* landInLoft(c);
  yield* go(c, 4);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 24);
  yield* waitFlag(c, 'waterOff');
  yield* until(c, () => c.me.x + 26 <= 22 * TILE - 1, IN_LEFT, 300, 'stepping fully onto the lift');
  c.flag('earthOn');
  yield* until(c, () => pitDown(c), 0, 3000, 'the ride up to the deck');
  yield* go(c, 25); // gem
  yield* go(c, 29); // the seal: Earth's trapdoor and the loft gate latch open
  yield* until(c, () => c.ent('trap').s.open > 0, 0, 300, 'the trapdoor');
  yield* go(c, 20.8, { tol: 4 }); // back onto the lift
  c.flag('earthDone');
  yield* until(c, () => pitUp(c), 0, 3000, 'the ride down');
  yield* go(c, 28.4, { tol: 4 });
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 17 * TILE, 0, 120, 'the alcove');
  yield* go(c, 28.4, { tol: 2 });
  yield* until(c, () => c.me.inDoor === 1, 0, 300, 'home');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Rides the gale over to the deck with Water to fetch Earth\'s lift down, flies home by the far updraft and drops back in as ballast.',
      water: 'The second weight that brings the lift down and, dropping in last, the one that sends Earth up; presses the gale at the end.',
      earth: 'Rides the lift up, latches the heavy seal on the deck, and rides back down once the others are blown off the scale.',
    },
  },
};
