// Gale Diver: a strength-4 gale lifts even Earth, and a Down press dives him straight back down
// through it, while Air is held at its top for as long as it blows. The gale blows only while the
// stone sits on the heavy plate at its foot, so once Earth is up it can only be stilled from below:
// he dives down the wind he rode up, and Air hovers at its top to hold his door open.
import { FOREVER, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, holdAt, jump, leap, steerTo, until, wait } from '../../kit.mjs';

const P = (c, el) => c.player(el);
const ent = (c, id) => c.ent(id).s;
const W = { earth: 26, air: 20 };
export const tileX = (c, el) => (P(c, el).x + W[el] / 2) / TILE - 0.5;
export const penOpen = (c) => ent(c, 'pen').on === 1 || ent(c, 'pen').open >= 1;
export const galeOn = (c) => ent(c, 'gale').on === 1;
export const stoneOnFoot = (c) => Math.abs(ent(c, 'stone').x - 13 * TILE) <= 8 && ent(c, 'stone').y >= 18 * TILE - 4;
export const airGateOpen = (c) => ent(c, 'airgate').on === 1;
export const upstairs = (c, el) => P(c, el).y + 30 <= 8 * TILE + 2;
export const downstairs = (c, el) => P(c, el).y >= 15 * TILE;
/** On the lower floor and out of the gale's column, so it no longer lifts you. */
export const downAndOut = (c, el) => downstairs(c, el) && P(c, el).grounded === 1 && (tileX(c, el) < 18.4 || tileX(c, el) > 21.6);
export const gotGem = (c, el) => c.state.gems[el] >= 1;
const UP_X = 19.5; // the middle of the gale's two columns

/** Into the gale from where we stand, up to its roof, and out onto the upper floor at x. */
export function* rideUp(c, x) {
  yield* until(c, () => galeOn(c), 0, FOREVER, 'the gale to blow');
  yield* go(c, UP_X, { noHop: true });
  yield* until(c, () => c.me.y < 5 * TILE + 4, 0, 900, 'the gale to lift me to its roof');
  yield* steerTo(c, x);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing upstairs');
  yield* go(c, x);
}

export const inGale = (c) => c.me.grounded === 0 && c.cx > 19 * TILE && c.cx < 21 * TILE;

/** Earth: into the gale from the left upper floor (or from wherever he hangs in it), then dive (Down) to its foot and step out right. */
export function* dive(c) {
  if (!inGale(c)) {
    yield* go(c, 18.2);
    yield* until(c, () => inGale(c), IN_RIGHT, 120, 'into the gale');
  }
  yield* wait(c, 10); // airtime: a pound counts only once coyote time has run out
  yield* until(c, () => c.me.pound === 1 || c.me.vy > 4, IN_DOWN, 20, 'the dive to start');
  yield* until(c, () => c.me.grounded === 1 && downstairs(c, 'earth'), 0, 240, 'the foot of the gale');
  yield* go(c, 23);
}

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Jumping for my gem',
    done: (c) => gotGem(c, 'earth') || penOpen(c) || upstairs(c, 'earth'),
    *run(c) {
      yield* go(c, 10);
      yield* jump(c, 0);
    },
  },
  {
    say: 'Standing on the foot plate so the gale lifts Air',
    done: (c) => penOpen(c) || stoneOnFoot(c) || upstairs(c, 'earth'),
    *run(c) {
      yield* go(c, 13);
      yield* until(c, () => penOpen(c), 0, FOREVER, 'Air to open the pen');
    },
  },
  {
    say: 'Putting the stone on the foot plate in my place',
    done: (c) => stoneOnFoot(c) || upstairs(c, 'earth'),
    *run(c) {
      const stoneX = () => ent(c, 'stone').x / TILE;
      if (tileX(c, 'earth') > stoneX()) {
        yield* go(c, stoneX() + 1.1);
        yield* leap(c, stoneX() - 1); // over the stone, behind it
      }
      // push, guarding on my own position: the stone covers the plate when my right side reaches it
      yield* until(c, () => c.me.x + 26 >= 13 * TILE - 1, IN_RIGHT, 900, 'the stone on the plate');
    },
  },
  {
    say: 'Riding the gale up',
    done: (c) => upstairs(c, 'earth'),
    *run(c) {
      if (c.tx < 13.5) yield* leap(c, 15.5); // over the stone
      yield* rideUp(c, 15);
    },
  },
  {
    say: 'Standing on the loft plate to open Air\'s gate',
    done: (c) => airGateOpen(c),
    *run(c) {
      yield* go(c, 4);
      yield* until(c, () => airGateOpen(c), 0, 120, 'the gate to latch');
    },
  },
  {
    say: 'Diving down the gale',
    done: (c) => downAndOut(c, 'earth'),
    *run(c) {
      yield* dive(c);
    },
  },
  {
    say: 'Going home through the door Air holds',
    done: () => false,
    *run(c) {
      if (!downAndOut(c, 'earth')) yield* dive(c);
      yield* until(c, () => ent(c, 'earthgate').open >= TILE * 3, 0, FOREVER, 'Air on the cap plate');
      yield* go(c, 35);
      yield* until(c, () => false, 0, FOREVER, 'everyone home');
    },
  },
];

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Riding the gale up while Earth holds it',
    done: (c) => upstairs(c, 'air') || penOpen(c),
    *run(c) {
      yield* rideUp(c, 23);
    },
  },
  {
    say: 'Spinning the turbine to open the stone\'s pen',
    done: (c) => penOpen(c),
    *run(c) {
      yield* go(c, 25);
      yield* until(c, () => penOpen(c), 0, 60, 'the pen to latch');
    },
  },
  {
    say: 'Jumping for my gem',
    done: (c) => gotGem(c, 'air') || downstairs(c, 'air'),
    *run(c) {
      yield* go(c, 27);
      yield* jump(c, 0);
      yield* go(c, 23);
    },
  },
  {
    say: 'Holding Earth\'s door open from the top of the gale',
    done: (c) => P(c, 'earth').inDoor === 1,
    *run(c) {
      yield* until(c, () => downAndOut(c, 'earth') && airGateOpen(c), 0, FOREVER, 'Earth down the gale');
      if (!inGale(c)) {
        if (downstairs(c, 'air')) yield* go(c, UP_X, { noHop: true });
        else {
          yield* go(c, 21.4);
          yield* until(c, () => inGale(c), IN_LEFT, 60, 'into the gale');
        }
      }
      yield* holdAt(c, UP_X, () => P(c, 'earth').inDoor === 1, FOREVER, 'Earth home');
    },
  },
  {
    say: 'Going home',
    done: () => false,
    *run(c) {
      if (downstairs(c, 'air')) yield* rideUp(c, 23);
      if (c.me.grounded === 0) {
        yield* steerTo(c, 23);
        yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
      }
      yield* go(c, 35);
      yield* until(c, () => false, 0, FOREVER, 'everyone home');
    },
  },
];

// ---- Shortcuts that must fail ----

/** Play a companion's steps in order, from `from` up to (not including) `to`, skipping those done. */
function* steps(c, list, from, to) {
  for (const st of list.slice(from, to)) if (!st.done(c)) yield* st.run(c);
}
const earthGateOpen = (c) => ent(c, 'earthgate').open >= 3 * TILE;

/**
 * Air holds Earth's door on her head instead of hovering for it. She drops back down the shaft while
 * the gale is off (Earth fetching the stone), waits by the door, and steps under it while Earth hovers
 * on the cap plate; Earth then dives and walks for the door, and Air steps on through as he arrives.
 * A door resting on Air stands 28 px open and Earth is 30 px tall, so he never gets under it.
 */
export function* earthUnderAirsHat(c) {
  yield* steps(c, earth, 0, 5); // gem, foot plate, stone, ride up, loft plate: Air's gate is latched
  yield* go(c, 18.2);
  yield* until(c, () => inGale(c), IN_RIGHT, 120, 'into the gale');
  yield* holdAt(c, UP_X, () => tileX(c, 'air') > 29.5 && tileX(c, 'air') < 30.5 && P(c, 'air').grounded === 1, 3000, 'Air under my door');
  yield* steerTo(c, 17); // off the cap plate: the door comes down onto Air
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  yield* dive(c);
  yield* go(c, 35);
  yield* until(c, () => false, 0, FOREVER, 'home');
}
export function* airHatsTheDoor(c) {
  yield* steps(c, air, 0, 3); // up, turbine, gem
  yield* until(c, () => !galeOn(c), 0, 1200, 'the gale to drop while Earth fetches the stone');
  yield* go(c, 21.4);
  yield* until(c, () => downstairs(c, 'air') && c.me.grounded === 1, IN_LEFT, 300, 'down the still shaft');
  yield* go(c, 27);
  yield* until(c, () => earthGateOpen(c), 0, 3000, 'Earth on the cap plate');
  yield* go(c, 30);
  yield* until(c, () => tileX(c, 'earth') > 28 && downstairs(c, 'earth'), 0, 3000, 'Earth at the door');
  yield* go(c, 32); // step on through as he arrives
  yield* until(c, () => P(c, 'earth').inDoor === 1, 0, 600, 'Earth home');
  yield* go(c, 29);
  yield* rideUp(c, 23);
  yield* go(c, 35);
  yield* until(c, () => false, 0, FOREVER, 'home');
}

/** Earth keeps the gale on with his own weight and walks into it: it dies as he steps off the plate. */
export function* earthRidesHisOwnGale(c) {
  yield* go(c, 13);
  yield* until(c, () => upstairs(c, 'air'), 0, 1200, 'Air up');
  yield* go(c, UP_X, { noHop: true });
  yield* until(c, () => upstairs(c, 'earth'), 0, 600, 'the gale to lift me with nobody on its plate');
}
export function* airWaitsUpstairs(c) {
  yield* steps(c, air, 0, 3);
  yield* until(c, () => false, 0, FOREVER, 'Earth');
}

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['earth', 'air'],
      companions: { earth, air },
      shortcuts: [
        { name: 'Air holds Earth\'s door on her head instead of hovering for it', scripts: { earth: earthUnderAirsHat, air: airHatsTheDoor }, maxTicks: 6000 },
        { name: 'Earth rides the gale he holds on himself, without the stone', scripts: { earth: earthRidesHisOwnGale, air: airWaitsUpstairs }, maxTicks: 3000 },
      ],
    },
  ],
  roles: {
    'earth,air': {
      earth: 'Holds the gale on with his own weight for Air, replaces himself with the stone, rides up to latch Air\'s gate, and dives back down the gale.',
      air: 'Flies up to spin the turbine that opens the stone\'s pen, and hovers at the top of the gale to hold Earth\'s door open.',
    },
  },
};
