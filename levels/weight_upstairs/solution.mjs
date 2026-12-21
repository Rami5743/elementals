// Weight Upstairs: the solution as each player's steps (see docs/SOLUTIONS.md).
//
// On the rope Fire and Water weigh 1 each, Earth 2, the crate 1. The east cage starts upstairs, the
// west cage (the crate's) downstairs. Fire floats the crate out of the lava dock, Water freezes the
// strip it has to cross, and the crate drops into the west cage. Fire and Water climb their gales
// and ride the east cage down: 2 against 1, so the crate goes UP. Earth boards the east cage before
// the second of them steps off (or the crate would sink straight back), they climb again and ride
// the west cage down beside the crate: 3 against 2, and Earth goes up.
import {
  FOREVER, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, goHome, gone, jump, until, waitFor,
} from '../../kit.mjs';

const T = TILE;
export const FULL = 13 * T; // the rope's whole run, in px
const d = (c) => c.ent('rope').s.d; // 0: east cage up, west cage down; FULL: the other way round
export const eastDown = (c) => d(c) >= FULL;
export const eastUp = (c) => d(c) <= 0;
const P = (c, el) => c.player(el);
const feet = (p) => p.y + 30;
const wide = (p) => (p.element === 'earth' ? 26 : 22);
const inside = (p, x0) => p.x >= x0 * T && p.x + wide(p) <= (x0 + 3) * T;
/** On the east cage (x 26..28, top at row 6 + d). */
export const onEast = (c, p) => p.grounded === 1 && Math.abs(feet(p) - (6 * T + d(c))) <= 2 && inside(p, 26);
/** On the west cage (x 14..16, top at row 20 - d). */
export const onWest = (c, p) => p.grounded === 1 && Math.abs(feet(p) - (20 * T - d(c))) <= 2 && inside(p, 14);
const crate = (c) => c.ent('crate').s;
export const crateCx = (c) => crate(c).x + 14;
/** The crate is in the west cage (it can only get there by dropping off the end of the dock). */
export const crateInCage = (c) => crate(c).x >= 14 * T - 1 && crateCx(c) <= 17 * T;
const frozen = (c) => c.ent('strip').s.on === 1;
/** The second ride must only start once Earth alone is the east cage's load: 2 against 2. */
const onlyEarthOnEast = (c) => onEast(c, P(c, 'earth')) && !onEast(c, P(c, 'fire')) && !onEast(c, P(c, 'water'));
/** Earth is upstairs and wholly off his cage: now the crate alone holds it up there. */
const earthClearUpstairs = (c) => { const e = P(c, 'earth'); return eastUp(c) && feet(e) <= 6 * T + 2 && (e.x + 26 <= 26 * T || e.x >= 29 * T); };
const upstairs = (c) => c.me.grounded === 1 && c.bottom <= 6 * T + 2;
const onGallery = (c) => c.me.grounded === 1 && c.bottom <= 3 * T + 1;

/** A hopping walk: gets up the one-tile steps (dock, dais, an empty cage pit). */
export function* bound(c, x, max = 1200) {
  const goal = x * T + T / 2;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const dx = goal - c.cx;
    if (Math.abs(dx) < 6 && c.me.grounded === 1) return;
    if (c.me.grounded === 1 && Math.abs(c.me.vx) < 0.5 && t > 2) h = 12;
    yield (dx > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
}

/** Into the gale (Water along her water crawl, Fire up on the ledge and along his lava crawl),
 * up to the top, and out west onto the gallery. */
export function* climb(c, el) {
  yield* bound(c, 30);
  if (el === 'fire') yield* jump(c, 1, { steerUntil: 31.6 }); // up onto the ledge: under it is Water's crawl
  yield* until(c, () => c.bottom <= 3 * T - 2, IN_RIGHT, 1200, 'the gale to lift me to the top');
  yield* until(c, () => onGallery(c) && c.tx <= 35.6, IN_LEFT, 300, 'a step out onto the gallery');
}

/** Along the gallery and down through the ledge onto whatever is under tile x. */
export function* dropAt(c, x, ready = () => true) {
  yield* go(c, x, { noHop: true });
  yield* until(c, ready, 0, FOREVER, 'my moment to drop');
  yield* until(c, () => c.bottom > 3 * T + 8, IN_DOWN, 60, 'to drop through the ledge');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'to land');
}

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Floating the crate to the end of the lava',
    done: (c) => crateInCage(c) || crateCx(c) >= 11 * T,
    *run(c) {
      yield* bound(c, 6);
      yield* jump(c, 1, { hold: 10, steerUntil: 7.4 }); // a hop up onto the lava, behind the crate
      // lava is Fire's floor: walk the crate along it, as far as the lava goes
      yield* until(c, () => c.me.x + 22 >= 11 * T, IN_RIGHT, 600, 'the crate at the end of the lava');
    },
  },
  waitFor('Waiting for Water to freeze the strip', (c) => frozen(c) || crateInCage(c)),
  waitFor('Waiting for Earth to sit in the cage and open the gate', (c) => c.ent('gate').s.open >= 3 * T - 2 || crateInCage(c)),
  {
    say: 'Pushing the crate off the end, into the cage',
    done: (c) => crateInCage(c),
    *run(c) {
      yield* until(c, () => crateInCage(c) || c.me.x + 22 >= 14 * T, IN_RIGHT, 600, 'the end of the lip');
      yield* until(c, () => crateInCage(c), 0, 120, 'the crate to drop into the cage');
    },
  },
  {
    say: 'Climbing up, only to ride down as weight',
    done: (c) => upstairs(c) || !eastUp(c),
    *run(c) {
      yield* until(c, () => !onWest(c, P(c, 'earth')) && P(c, 'earth').x > 18 * T, 0, FOREVER, 'Earth out of the cage below me');
      yield* climb(c, 'fire');
    },
  },
  {
    say: 'Riding the east cage down: the crate goes up',
    done: (c) => eastDown(c),
    *run(c) {
      if (onEast(c, c.me)) { yield* until(c, () => eastDown(c), 0, FOREVER, 'the cage to sink'); return; }
      yield* dropAt(c, 31); // into the upper hall beside the cage, over Fire's gem
      yield* until(c, () => crateInCage(c) && eastUp(c) && !onWest(c, P(c, 'earth')), 0, FOREVER, 'the crate alone in the other cage');
      yield* go(c, 28, { noHop: true });
      yield* until(c, () => eastDown(c), 0, FOREVER, 'Water to join me: 2 against the crate');
    },
  },
  {
    say: 'Making room for Earth, and climbing again',
    done: (c) => onGallery(c) || !eastDown(c),
    *run(c) {
      yield* climb(c, 'fire'); // off the east end of the cage, so Earth can board at the west end
    },
  },
  {
    say: 'Riding the crate down: three against Earth',
    done: (c) => eastUp(c) && c.bottom >= 15 * T,
    *run(c) {
      // only once Earth is aboard and Water is off, or the cage would leave without him
      yield* dropAt(c, 16, () => onlyEarthOnEast(c));
      yield* until(c, () => eastUp(c), 0, FOREVER, 'Water: 3 against 2');
    },
  },
  waitFor('Waiting for Earth to step off up there', (c) => earthClearUpstairs(c)),
  goHome(20),
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Freezing the strip',
    done: (c) => frozen(c),
    *run(c) {
      yield* go(c, 21);
      yield* until(c, () => frozen(c), 0, 60, 'the strip to freeze');
    },
  },
  {
    say: 'Climbing up, only to ride down as weight',
    done: (c) => upstairs(c) || !eastUp(c),
    *run(c) { yield* climb(c, 'water'); },
  },
  {
    say: 'Riding the east cage down: the crate goes up',
    done: (c) => eastDown(c),
    *run(c) {
      if (onEast(c, c.me)) { yield* until(c, () => eastDown(c), 0, FOREVER, 'the cage to sink'); return; }
      yield* dropAt(c, 27, () => crateInCage(c) && eastUp(c) && !onWest(c, P(c, 'earth')));
      yield* until(c, () => eastDown(c), 0, 600, 'the cage to sink');
    },
  },
  waitFor('Holding the cage down until Earth is aboard', (c) => onEast(c, P(c, 'earth'))),
  {
    say: 'Climbing again',
    done: (c) => onGallery(c) || !eastDown(c),
    *run(c) { yield* climb(c, 'water'); },
  },
  {
    say: 'Riding the crate down: three against Earth',
    done: (c) => eastUp(c) && c.bottom >= 15 * T,
    *run(c) {
      yield* dropAt(c, 11); // into the upper hall west of the cage, over Water's gem
      yield* until(c, () => onlyEarthOnEast(c), 0, FOREVER, 'Earth alone in the east cage');
      yield* bound(c, 15);
      yield* until(c, () => eastUp(c), 0, 600, 'the cages to swap');
    },
  },
  waitFor('Waiting for Earth to step off up there', (c) => earthClearUpstairs(c)),
  goHome(18),
];

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Sitting in the crate\'s cage: my weight opens the gate',
    done: (c) => crateInCage(c),
    *run(c) {
      yield* go(c, 16, { noHop: true });
      yield* until(c, () => crateInCage(c), 0, FOREVER, 'Fire to push the crate through');
    },
  },
  {
    say: 'Out of the crate\'s cage, or it stays down',
    done: (c) => !onWest(c, c.me),
    *run(c) { yield* bound(c, 22); },
  },
  {
    say: 'Waiting for the cage to come down',
    done: (c) => eastDown(c),
    *run(c) {
      yield* bound(c, 24.4); // clear of the pit: the cage would stop on my head
      yield* until(c, () => eastDown(c), 0, FOREVER, 'Fire and Water to bring the cage down');
    },
  },
  {
    say: 'Boarding before the second of them steps off',
    done: (c) => onEast(c, c.me),
    *run(c) {
      const inTheWay = (p) => feet(p) > 15 * T && p.x > 24.5 * T && p.x < 27 * T;
      yield* until(c, () => !inTheWay(P(c, 'fire')) && !inTheWay(P(c, 'water')), 0, FOREVER, 'room at the west end of the cage');
      yield* go(c, 26.3, { noHop: true, tol: 3 });
    },
  },
  {
    say: 'Riding up',
    done: (c) => eastUp(c) && onEast(c, c.me),
    *run(c) { yield* until(c, () => eastUp(c), 0, FOREVER, 'three against me'); },
  },
  {
    say: 'Taking my gem',
    done: (c) => gone(c, 'gem_earth'),
    *run(c) { yield* go(c, 23); yield* jump(c, 0); },
  },
  goHome(20),
];

// ---- Shortcuts that must fail -----------------------------------------------------------------
const gateOpen = (c) => c.ent('gate').s.open >= 3 * T - 2;
/** Water's part in both: freeze the strip, climb, ride the east cage down beside Fire. */
function* waterFreezesClimbsRides(c) {
  yield* go(c, 21);
  yield* until(c, () => frozen(c), 0, 60, 'the strip to freeze');
  yield* climb(c, 'water');
  yield* dropAt(c, 27, () => onEast(c, P(c, 'fire')));
  yield* until(c, () => false, 0, 6000, 'the cage to move');
}
/** Earth opens the gate long enough for Fire to come out of the dock (with or without the crate). */
function* earthLetsFireOut(c) {
  yield* go(c, 16, { noHop: true });
  yield* until(c, () => P(c, 'fire').x > 14 * T, 0, 1500, 'Fire through the gate');
  yield* bound(c, 24.4);
}

// 1. The crate is left in the dock: two against Earth is a tie, so the second ride never starts.
const noCrate = {
  fire: function* (c) {
    yield* until(c, () => frozen(c), 0, 600, 'the strip frozen');
    yield* jump(c, 1, { hold: 10, steerUntil: 7.4 }); // onto the lava behind the crate
    yield* jump(c, 1, { steerUntil: 10.4 }); // and over it, leaving it floating in the dock
    yield* until(c, () => gateOpen(c), 0, 600, 'the gate open');
    yield* bound(c, 18);
    yield* climb(c, 'fire');
    yield* dropAt(c, 28); // 1 against an empty cage: the east cage sinks with Fire
    yield* until(c, () => eastDown(c), 0, 600, 'the cage to sink');
    yield* until(c, () => onEast(c, P(c, 'earth')), 0, 1200, 'Earth aboard');
    yield* climb(c, 'fire');
    yield* dropAt(c, 16, () => eastDown(c)); // into the empty west cage: Fire alone against Earth
    yield* until(c, () => eastUp(c), 0, 6000, 'Earth to come up');
  },
  water: function* (c) {
    yield* go(c, 21);
    yield* until(c, () => frozen(c), 0, 60, 'the strip to freeze');
    yield* climb(c, 'water');
    yield* go(c, 20, { noHop: true }); // out of the gale's mouth
    yield* until(c, () => onEast(c, P(c, 'earth')), 0, 3000, 'Earth aboard below');
    yield* dropAt(c, 15, () => onWest(c, P(c, 'fire'))); // two against Earth: a tie
    yield* until(c, () => eastUp(c), 0, 6000, 'Earth to come up');
  },
  earth: function* (c) {
    yield* earthLetsFireOut(c);
    yield* until(c, () => eastDown(c), 0, 3000, 'the cage to come down');
    yield* go(c, 26.3, { noHop: true, tol: 3 });
    yield* until(c, () => eastUp(c), 0, 6000, 'a ride up');
    yield* goHome(20).run(c);
  },
};

// 2. Earth waits in the crate's cage for the pair to haul him up: 2 against 3, nothing moves.
const earthWithTheCrate = {
  fire: function* (c) {
    yield* bound(c, 6);
    yield* jump(c, 1, { hold: 10, steerUntil: 7.4 });
    yield* until(c, () => frozen(c) && gateOpen(c), IN_RIGHT, 600, 'the strip frozen and the gate open');
    yield* until(c, () => crateInCage(c) || c.me.x + 22 >= 14 * T, IN_RIGHT, 600, 'the crate off the lip');
    yield* climb(c, 'fire');
    yield* dropAt(c, 28);
    yield* until(c, () => eastDown(c), 0, 6000, 'the cage to sink');
  },
  water: waterFreezesClimbsRides,
  earth: function* (c) {
    yield* go(c, 16, { noHop: true }); // sits in the crate's cage, opens the gate, and stays there
    yield* until(c, () => eastDown(c), 0, 6000, 'a ride up');
    yield* goHome(20).run(c);
  },
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      companions: { fire, water, earth },
      shortcuts: [
        { name: 'the crate is left in the dock: Fire and Water ride the empty west cage against Earth', scripts: noCrate },
        { name: 'Earth waits in the crate\'s cage for Fire and Water to haul him up', scripts: earthWithTheCrate },
      ],
    },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Floats the crate out of the lava, then climbs and rides down as weight, twice.',
      water: 'Freezes the strip the crate must cross, then climbs and rides down as weight, twice.',
      earth: 'The passenger: his 2 ties the pair, so he only goes up against Fire, Water and the crate.',
    },
  },
};
