// Gale Diver: a strength-4 gale lifts even Earth, and a Down press dives him straight back down
// through it, while Air is held at its top for as long as it blows. The gale blows while something
// heavy is on the plate at its foot. Air has to be upstairs, at the turbine, while Earth latches her
// gate in the loft, so once that is done she is stranded up there: Earth dives down the gale he rode
// up, takes the stone off its plate so that she can come down, and puts it back to ride up again.
import { FOREVER, IN_DOWN, IN_LEFT, IN_RIGHT, TILE, go, holdAt, jump, leap, steerTo, until, wait } from '../../kit.mjs';

const P = (c, el) => c.player(el);
const ent = (c, id) => c.ent(id).s;
const W = { earth: 26, air: 20 };
export const tileX = (c, el) => (P(c, el).x + W[el] / 2) / TILE - 0.5;
export const penOpen = (c) => ent(c, 'pen').on === 1 || ent(c, 'pen').open >= 1;
export const galeOn = (c) => ent(c, 'gale').on === 1;
export const stoneOnFoot = (c) => Math.abs(ent(c, 'stone').x - 13 * TILE) <= 8 && ent(c, 'stone').y >= 18 * TILE - 4;
/** Air's gate has latched: Earth has stood on the loft plate. */
export const latched = (c) => ent(c, 'airgate').on === 1;
export const loftDoorOpen = (c) => ent(c, 'loftdoor').open >= 4 * TILE - 2;
export const earthGateOpen = (c) => ent(c, 'earthgate').open >= 4 * TILE - 2;
export const upstairs = (c, el) => P(c, el).y + 30 <= 8 * TILE + 2;
export const downstairs = (c, el) => P(c, el).y >= 15 * TILE;
/** On the lower floor and out of the gale's column, so it no longer lifts you. */
export const downAndOut = (c, el) => downstairs(c, el) && P(c, el).grounded === 1 && (tileX(c, el) < 18.4 || tileX(c, el) > 21.6);
export const gotGem = (c, el) => c.state.gems[el] >= 1;
/** Air has come down after the gate latched: Earth's second ride is next. */
export const airBackDown = (c) => latched(c) && downAndOut(c, 'air');
const UP_X = 19.5; // the middle of the gale's two columns
export const inGale = (c) => c.me.grounded === 0 && c.cx > 19 * TILE && c.cx < 21 * TILE;

/** Into the gale from where we stand, up to its roof, and out onto the upper floor at x. */
export function* rideUp(c, x) {
  yield* until(c, () => galeOn(c), 0, FOREVER, 'the gale to blow');
  if (!inGale(c)) yield* go(c, UP_X, { noHop: true });
  // keep to the middle of the column: lifted half under the shaft's lip, you hang against it
  const mid = UP_X * TILE + TILE / 2;
  for (let t = 0; c.me.y >= 5 * TILE + 4; t++) {
    if (t > 900) throw new Error(`${c.me.element} timed out waiting for the gale to lift me to its roof`);
    const d = mid - c.cx;
    yield Math.abs(d) > 4 ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0;
  }
  yield* steerTo(c, x);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing upstairs');
  yield* go(c, x);
}

/** Earth: into the gale from the upper floor (or from wherever he hangs in it), dive (Down) to its foot, and step out to x. */
export function* dive(c, x = 17.4) {
  if (!inGale(c)) {
    const fromRight = tileX(c, 'earth') > 20;
    yield* go(c, fromRight ? 21.8 : 18.2);
    yield* until(c, () => inGale(c), fromRight ? IN_LEFT : IN_RIGHT, 120, 'into the gale');
  }
  yield* wait(c, 10); // airtime: a pound counts only once coyote time has run out
  yield* until(c, () => c.me.pound === 1 || c.me.vy > 4, IN_DOWN, 20, 'the dive to start');
  yield* until(c, () => c.me.grounded === 1 && downstairs(c, 'earth'), 0, 240, 'the foot of the gale');
  yield* go(c, x);
}

/** Earth: get behind the stone (left of it) and push it right onto the foot plate. */
export function* loadStone(c) {
  const stoneX = () => ent(c, 'stone').x / TILE;
  if (stoneX() > 13.25) {
    // pushed past the plate: over it, and push it back from the shaft's side
    if (tileX(c, 'earth') < stoneX()) {
      yield* go(c, stoneX() - 1.1);
      yield* leap(c, stoneX() + 1.6);
    }
    yield* until(c, () => c.me.x <= 14 * TILE + 1, IN_LEFT, 900, 'the stone back on the plate');
    return;
  }
  if (tileX(c, 'earth') > stoneX()) {
    yield* go(c, stoneX() + 1.1);
    yield* leap(c, stoneX() - 1); // over the stone, behind it
  }
  // push, guarding on my own position: the stone covers the plate when my right side reaches it
  yield* until(c, () => c.me.x + 26 >= 13 * TILE - 1, IN_RIGHT, 900, 'the stone on the plate');
}

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Jumping for my gem',
    done: (c) => gotGem(c, 'earth') || penOpen(c) || latched(c),
    *run(c) {
      yield* go(c, 10);
      yield* jump(c, 0);
    },
  },
  {
    say: 'Standing on the foot plate so the gale lifts Air',
    done: (c) => penOpen(c) || stoneOnFoot(c) || latched(c),
    *run(c) {
      yield* go(c, 13);
      yield* until(c, () => penOpen(c), 0, FOREVER, 'Air to open the pen');
    },
  },
  {
    say: 'Putting the stone on the foot plate in my place',
    done: (c) => stoneOnFoot(c) || latched(c),
    *run(c) {
      yield* loadStone(c);
    },
  },
  {
    say: 'Riding the gale up',
    done: (c) => upstairs(c, 'earth') || latched(c),
    *run(c) {
      yield* until(c, () => upstairs(c, 'air'), 0, FOREVER, 'Air upstairs');
      if (c.tx < 13.5) yield* leap(c, 15.5); // over the stone
      yield* rideUp(c, 15);
    },
  },
  {
    say: 'Standing on the loft plate while Air holds the door',
    done: (c) => latched(c),
    *run(c) {
      yield* go(c, 12);
      yield* until(c, () => loftDoorOpen(c), 0, FOREVER, 'Air on the turbine');
      yield* go(c, 3);
      yield* until(c, () => latched(c), 0, 120, 'Air\'s gate to latch');
    },
  },
  {
    say: 'Out of the loft',
    done: (c) => latched(c) && (tileX(c, 'earth') > 11.5 || !upstairs(c, 'earth')),
    *run(c) {
      yield* until(c, () => loftDoorOpen(c), 0, FOREVER, 'Air on the turbine');
      yield* go(c, 13);
    },
  },
  {
    say: 'Diving down the gale',
    done: (c) => downAndOut(c, 'earth') || airBackDown(c),
    *run(c) {
      yield* dive(c, 17.4);
    },
  },
  {
    say: 'Taking the stone off the plate so the gale lets Air down',
    done: (c) => (latched(c) && !galeOn(c)) || airBackDown(c),
    *run(c) {
      if (tileX(c, 'earth') < ent(c, 'stone').x / TILE) { yield* go(c, 11.4); yield* leap(c, 15); }
      // push it left, guarding on my own position: my left side at 12.4 tiles leaves the stone clear of the plate
      yield* until(c, () => c.me.x <= 12.4 * TILE, IN_LEFT, 600, 'the stone off the plate');
      yield* go(c, 15); // and off the plate myself: I weigh enough to hold the gale on
    },
  },
  {
    say: 'Putting the stone back once Air is down',
    done: (c) => stoneOnFoot(c) && airBackDown(c),
    *run(c) {
      yield* go(c, 15);
      yield* until(c, () => airBackDown(c), 0, FOREVER, 'Air down the still shaft');
      yield* loadStone(c);
    },
  },
  {
    say: 'Riding the gale up again',
    done: (c) => upstairs(c, 'earth') && airBackDown(c),
    *run(c) {
      if (c.tx < 13.5) yield* leap(c, 15.5); // over the stone
      yield* rideUp(c, 22);
    },
  },
  {
    say: 'Going home through the gate Air holds',
    done: () => false,
    *run(c) {
      yield* until(c, () => earthGateOpen(c), 0, FOREVER, 'Air on the plate downstairs');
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
      yield* go(c, 24);
      yield* until(c, () => penOpen(c), 0, 60, 'the pen to latch');
    },
  },
  {
    say: 'Jumping for my gem',
    done: (c) => gotGem(c, 'air') || latched(c) || !upstairs(c, 'air'),
    *run(c) {
      yield* go(c, 27);
      yield* jump(c, 0);
    },
  },
  {
    say: 'Spinning the turbine to hold the loft door for Earth',
    done: (c) => latched(c) && (tileX(c, 'earth') > 11.5 || !upstairs(c, 'earth')),
    *run(c) {
      if (!upstairs(c, 'air')) yield* rideUp(c, 23);
      yield* go(c, 24);
      yield* until(c, () => latched(c) && tileX(c, 'earth') > 11.5, 0, FOREVER, 'Earth in and out of the loft');
    },
  },
  {
    say: 'Coming down once Earth stills the gale',
    done: (c) => airBackDown(c),
    *run(c) {
      yield* go(c, 23);
      yield* until(c, () => !galeOn(c), 0, FOREVER, 'Earth to take the stone off the plate');
      yield* go(c, 21.4);
      yield* until(c, () => downstairs(c, 'air') && c.me.grounded === 1, IN_LEFT, 300, 'down the still shaft');
      yield* go(c, 23);
    },
  },
  {
    say: 'Standing on the plate that opens Earth\'s gate',
    done: (c) => P(c, 'earth').inDoor === 1,
    *run(c) {
      yield* go(c, 25);
      yield* until(c, () => P(c, 'earth').inDoor === 1, 0, FOREVER, 'Earth home');
    },
  },
  {
    say: 'Going home',
    done: () => false,
    *run(c) {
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

/**
 * Nobody takes the stone off: Earth dives and waits by the plate downstairs, and Air tries to come
 * down the gale (walking into it, pressing Down in it) to stand on the plate for him.
 */
export function* earthLeavesTheStone(c) {
  yield* steps(c, earth, 0, 7); // up to and including the dive
  yield* go(c, 26);
  yield* until(c, () => false, 0, FOREVER, 'Air on the plate');
}
export function* airTriesToComeDownTheGale(c) {
  yield* steps(c, air, 0, 4); // up, turbine, gem, loft door
  yield* until(c, () => downAndOut(c, 'earth'), 0, 1200, 'Earth down');
  yield* go(c, 21.4);
  yield* until(c, () => inGale(c), IN_LEFT, 60, 'into the gale');
  yield* until(c, () => downstairs(c, 'air'), IN_DOWN, 1200, 'down the blowing gale');
}

/**
 * Air comes down in the first still moment (while Earth fetches the stone) so as to be downstairs
 * already, and Earth rides up and tries the loft without her at the turbine.
 */
export function* airComesDownEarly(c) {
  yield* steps(c, air, 0, 3); // up, turbine, gem
  yield* until(c, () => !galeOn(c), 0, 1200, 'the still moment');
  yield* go(c, 21.4);
  yield* until(c, () => downstairs(c, 'air') && c.me.grounded === 1, IN_LEFT, 300, 'down the still shaft');
  yield* go(c, 25);
  yield* until(c, () => false, 0, FOREVER, 'Earth');
}
export function* earthTriesTheLoftAlone(c) {
  yield* steps(c, earth, 0, 3); // gem, foot plate, stone
  if (c.tx < 13.5) yield* leap(c, 15.5);
  yield* rideUp(c, 15);
  yield* go(c, 3); // the loft door is shut
  yield* until(c, () => latched(c), 0, 600, 'Air\'s gate to latch');
}

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['earth', 'air'],
      companions: { earth, air },
      shortcuts: [
        { name: 'Earth rides the gale he holds on himself, without the stone', scripts: { earth: earthRidesHisOwnGale, air: airWaitsUpstairs }, maxTicks: 3000 },
        { name: 'Nobody takes the stone off: Air tries to come down the blowing gale', scripts: { earth: earthLeavesTheStone, air: airTriesToComeDownTheGale }, maxTicks: 6000 },
        { name: 'Air comes down early and Earth tries the loft without her', scripts: { earth: earthTriesTheLoftAlone, air: airComesDownEarly }, maxTicks: 6000 },
      ],
    },
  ],
  roles: {
    'earth,air': {
      earth: 'Holds the gale on with his own weight for Air, puts the stone there instead, rides up to latch Air\'s gate, dives back down the gale, and takes the stone off and puts it back so that Air can come down.',
      air: 'Flies up to spin the turbine that opens the stone\'s pen and holds the loft door, comes down when Earth stills the gale, and holds Earth\'s gate open from below.',
    },
  },
};
