// Lock Keeper: each lift comes down onto whoever holds its door open.
//
// Round 1: Earth holds the heavy plate that opens door 1, Water hops the sludge into the garden
// and throws lever 1. Lift 1 comes down onto Earth's head and stops there (a lift never crushes);
// Earth steps off, which shuts door 1 behind Water, the lift lands, he rides it up and drops down
// the chute beside door 2. Round 2, the other way round: Water stands in her pool on the plate
// that opens door 2, Earth goes through to lever 2, lift 2 comes down onto Water's head, she
// steps off (door 2 shuts behind Earth), it lands, and she rides it up to her door.
//
// Written as each player's steps: every step waits for the game, never for the other script.
import {
  FOREVER, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, gone, goHome, interact, jump, until, wait,
} from '../../kit.mjs';

const T = TILE;
export const P = (c, el) => c.player(el);
export const feet = (p) => p.y + 30;
const width = (p) => (p.element === 'earth' ? 26 : 22);
export const lift = (c, id) => c.ent(id).s;
export const leverOn = (c, id) => c.ent(id).s.on === 1;
export const doorOpen = (c, id) => c.ent(id).s.open >= 3 * T - 2;

export const L1_TOP = 4 * T, L1_LAND = 13 * T, L2_TOP = 4 * T, L2_LAND = 16 * T;
/** Standing on lift `id`, whose shaft is column `x`. */
export const onLift = (c, p, id, x) => p.grounded === 1 && Math.abs(feet(p) - lift(c, id).y) <= 2
  && p.x >= x * T - 3 && p.x + width(p) <= (x + 1) * T + 3;
export const landed = (c, id, y) => lift(c, id).y >= y - 1;
export const atTop = (c, id, y) => lift(c, id).y <= y + 1;
/** The lift has stopped on somebody's head, above its landing. */
export const stalled = (c, id, top, land) => {
  const s = lift(c, id);
  return s.y > top + 2 && s.y < land - 2 && s.vy === 0;
};
export const onTopFloor = (p) => p.grounded === 1 && feet(p) <= 4 * T + 1;
export const downSouth = (p) => feet(p) >= 17 * T - 1; // garden 1, the pool room or garden 2
export const inGarden2 = (p) => p.grounded === 1 && feet(p) >= 20 * T - 1;
/** Earth has been up lift 1 (he is on the top floor, or already down the chute). */
export const earthUp = (c) => onTopFloor(P(c, 'earth')) || downSouth(P(c, 'earth'));
export const waterUp = (c) => onTopFloor(P(c, 'water'));

/** A hopping walk, for the one-tile step up onto a lift. */
export function* bound(c, x, max = 600) {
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

const earthOnLift1 = (c) => onLift(c, P(c, 'earth'), 'lift1', 8);
const waterOnLift2 = (c) => onLift(c, P(c, 'water'), 'lift2', 26);
const waterPast1 = (c) => downSouth(P(c, 'water')) || waterUp(c);

/** @type {import('../../kit.mjs').Companion} */
export const earthSteps = [
  {
    say: 'Holding door 1 open on the heavy plate',
    done: (c) => waterPast1(c) || earthUp(c),
    *run(c) {
      yield* go(c, 8);
      yield* until(c, () => waterPast1(c), 0, FOREVER, 'Water to get through door 1');
    },
  },
  {
    say: 'Letting go of the plate so the lift can land, then boarding it',
    done: (c) => earthOnLift1(c) || earthUp(c),
    undoable: true,
    *run(c) {
      if (c.tx > 7.4 && c.tx < 9.6 && !landed(c, 'lift1', L1_LAND)) {
        // stay on the plate until the lift is down on my head: then the door is no longer needed
        yield* until(c, () => stalled(c, 'lift1', L1_TOP, L1_LAND) || landed(c, 'lift1', L1_LAND), 0, FOREVER, 'lift 1 to come down');
      }
      yield* go(c, 6.5); // off the plate: door 1 shuts, the lift lands
      yield* until(c, () => landed(c, 'lift1', L1_LAND), 0, FOREVER, 'lift 1 to land');
      yield* bound(c, 8);
    },
  },
  {
    say: 'Riding lift 1 up',
    done: (c) => earthUp(c),
    *run(c) {
      yield* until(c, () => earthUp(c) || !earthOnLift1(c), 0, FOREVER, 'lift 1 to carry me up');
    },
  },
  {
    say: 'Taking the gem',
    done: (c) => gone(c, 'gem_earth') || downSouth(P(c, 'earth')),
    *run(c) { yield* go(c, 3); },
  },
  {
    say: 'Dropping down the chute beside door 2',
    done: (c) => downSouth(P(c, 'earth')),
    *run(c) {
      yield* go(c, 29);
      yield* until(c, () => c.me.grounded === 1 && downSouth(c.me), 0, 600, 'landing in the pool room');
    },
  },
  {
    say: 'Waiting for you to open door 2',
    done: (c) => inGarden2(P(c, 'earth')),
    *run(c) {
      yield* go(c, 30);
      yield* until(c, () => doorOpen(c, 'door2'), 0, FOREVER, 'door 2 to open');
      yield* go(c, 34); // through, and down into the garden
    },
  },
  {
    say: 'Calling lift 2 down onto you',
    done: (c) => leverOn(c, 'lever2') || waterUp(c) || waterOnLift2(c),
    undoable: true,
    *run(c) {
      yield* go(c, 35);
      yield* interact(c);
    },
  },
  {
    say: 'Sending lift 2 up once you are on it',
    done: (c) => waterUp(c),
    *run(c) {
      yield* go(c, 35);
      yield* until(c, () => waterOnLift2(c) && landed(c, 'lift2', L2_LAND), 0, FOREVER, 'Water to board lift 2');
      yield* interact(c);
      yield* until(c, () => waterUp(c) || !waterOnLift2(c), 0, FOREVER, 'lift 2 to carry Water up');
    },
  },
  goHome(37),
];

/** @type {import('../../kit.mjs').Companion} */
export const waterSteps = [
  {
    say: 'Over the sludge and down into the garden',
    done: (c) => waterPast1(c),
    *run(c) {
      yield* until(c, () => doorOpen(c, 'door1'), 0, FOREVER, 'door 1 to open');
      yield* go(c, 12, { noHop: true });
      yield* jump(c, 1, { steerUntil: 15.5 });
    },
  },
  {
    say: 'Taking the gem',
    done: (c) => gone(c, 'gem_water') || earthUp(c),
    *run(c) {
      yield* go(c, 17);
      yield* jump(c, 0);
    },
  },
  {
    say: 'Calling lift 1 down onto you',
    done: (c) => leverOn(c, 'lever1') || earthUp(c) || earthOnLift1(c),
    undoable: true,
    *run(c) {
      yield* go(c, 17);
      yield* interact(c);
    },
  },
  {
    say: 'Sending lift 1 up once you are on it',
    done: (c) => earthUp(c),
    *run(c) {
      yield* go(c, 17);
      yield* until(c, () => earthOnLift1(c) && landed(c, 'lift1', L1_LAND), 0, FOREVER, 'Earth to board lift 1');
      yield* interact(c);
      yield* until(c, () => earthUp(c) || !earthOnLift1(c), 0, FOREVER, 'lift 1 to carry Earth up');
    },
  },
  {
    say: 'Waiting for you by door 2',
    done: (c) => (downSouth(P(c, 'earth')) && P(c, 'earth').x >= 29.5 * T) || waterUp(c),
    *run(c) {
      yield* go(c, 22);
      yield* until(c, () => downSouth(P(c, 'earth')) && P(c, 'earth').grounded === 1 && P(c, 'earth').x >= 29.5 * T, 0, FOREVER, 'Earth by door 2');
    },
  },
  {
    say: 'Holding door 2 open, standing in my pool',
    done: (c) => inGarden2(P(c, 'earth')) || waterUp(c),
    *run(c) {
      yield* go(c, 26);
      yield* until(c, () => inGarden2(P(c, 'earth')), 0, FOREVER, 'Earth to get through door 2');
    },
  },
  {
    say: 'Letting go of the plate so lift 2 can land',
    done: (c) => landed(c, 'lift2', L2_LAND) || waterOnLift2(c) || waterUp(c),
    undoable: true,
    *run(c) {
      if (c.tx > 25.4 && c.tx < 26.6) {
        yield* until(c, () => stalled(c, 'lift2', L2_TOP, L2_LAND) || landed(c, 'lift2', L2_LAND), 0, FOREVER, 'lift 2 to come down');
      }
      yield* go(c, 24.6); // off the plate: door 2 shuts, the lift lands
      yield* until(c, () => landed(c, 'lift2', L2_LAND), 0, FOREVER, 'lift 2 to land');
    },
  },
  {
    say: 'Riding lift 2 up',
    done: (c) => waterUp(c),
    *run(c) {
      if (!waterOnLift2(c)) yield* bound(c, 26);
      yield* until(c, () => waterUp(c) || !waterOnLift2(c), 0, FOREVER, 'lift 2 to carry me up');
    },
  },
  goHome(24),
];

// ---- shortcuts that must fail ------------------------------------------------------------------

/** Water stands at the edge of the sludge under door 1, so the door closes onto her head. */
function* waterPropsDoor1(c) {
  yield* until(c, () => doorOpen(c, 'door1'), 0, 600, 'door 1 to open');
  yield* until(c, () => c.me.x + 22 >= 13 * T - 10, IN_RIGHT, 300, 'near the sludge');
  yield* wait(c, 20);
  // inch out until she overhangs the sludge by 3 px: the door now closes onto her head
  for (let i = 0; i < 200 && c.me.x + 22 < 13 * T + 3; i++) { yield IN_RIGHT; yield* wait(c, 8); }
  yield* wait(c, 3000);
}
/** ...and Earth lets go of the plate and tries to follow her through. */
function* earthFollowsUnderTheDoor(c) {
  yield* go(c, 8);
  yield* until(c, () => P(c, 'water').x + 22 >= 13 * T + 3 && P(c, 'water').vx === 0, 0, 900, 'Water at the door');
  yield* go(c, 6);
  yield* wait(c, 60);
  yield* go(c, 16); // she holds the door on her head, but nobody gets past her
}

/** Earth keeps standing on plate 1 and waits for the lift to land there. */
function* earthWaitsForTheLift(c) {
  yield* go(c, 8);
  yield* until(c, () => landed(c, 'lift1', L1_LAND), 0, 5000, 'lift 1 to land while Earth stands on its plate');
  yield* bound(c, 8);
}
function* waterCallsTheLift(c) {
  yield* until(c, () => doorOpen(c, 'door1'), 0, 600, 'door 1 to open');
  yield* go(c, 12, { noHop: true });
  yield* jump(c, 1, { steerUntil: 15.5 });
  yield* go(c, 17);
  yield* interact(c);
  yield* wait(c, 5000);
}

/** Earth goes for door 2 alone, without Water on the plate in her pool. */
function* earthGoesAlone(c) {
  yield* go(c, 8);
  yield* until(c, () => downSouth(P(c, 'water')), 0, 900, 'Water in the garden');
  yield* until(c, () => stalled(c, 'lift1', L1_TOP, L1_LAND), 0, 900, 'lift 1 on my head');
  yield* go(c, 6.5);
  yield* until(c, () => landed(c, 'lift1', L1_LAND), 0, 300, 'lift 1 to land');
  yield* bound(c, 8);
  yield* until(c, () => onTopFloor(c.me), 0, 900, 'the top');
  yield* go(c, 29);
  yield* until(c, () => c.me.grounded === 1 && downSouth(c.me), 0, 600, 'the pool room');
  yield* go(c, 35); // door 2 is shut: nobody holds its plate
}
function* waterStaysInTheGarden(c) {
  yield* until(c, () => doorOpen(c, 'door1'), 0, 600, 'door 1 to open');
  yield* go(c, 12, { noHop: true });
  yield* jump(c, 1, { steerUntil: 15.5 });
  yield* go(c, 17);
  yield* interact(c);
  yield* until(c, () => earthOnLift1(c) && landed(c, 'lift1', L1_LAND), 0, 900, 'Earth aboard');
  yield* interact(c);
  yield* go(c, 20);
  yield* wait(c, 4000);
}

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['earth', 'water'],
      companions: { earth: earthSteps, water: waterSteps },
      shortcuts: [
        { name: 'Water props door 1 on her head at the sludge so Earth can follow', scripts: { earth: earthFollowsUnderTheDoor, water: waterPropsDoor1 } },
        { name: 'Earth stays on plate 1 and waits for lift 1 to land', scripts: { earth: earthWaitsForTheLift, water: waterCallsTheLift } },
        { name: 'Earth goes through door 2 without Water on its plate', scripts: { earth: earthGoesAlone, water: waterStaysInTheGarden } },
      ],
    },
  ],
  roles: {
    'earth,water': {
      earth: 'Holds the heavy plate under lift 1, then goes through door 2 to work lift 2.',
      water: 'Works lift 1 from the garden, then holds the plate in her pool under lift 2.',
    },
  },
};
