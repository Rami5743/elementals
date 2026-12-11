// Falsework: the two halves of the bridge hold each other up.
// near (x 11-14) stands while something heavy is on the far half, or while the falsework plate is held;
// far (x 15-18) stands only while both plates on the near half are loaded.
import { go, jump, until, wait, waitFlag, TILE, IN_LEFT, IN_RIGHT, IN_JUMP } from '../../kit.mjs';
import { pushUntilStuck, climbOnto, rideAlong } from '../_lib.mjs';

const BANK = 14 * TILE;
export const up = (c, id) => c.ent(id).s.open === 0;            // a half that is there

/** Jump to the right over whatever is in front (a crate, a partner), landing by tile `x`. */
export function* hopRight(c, x) {
  yield* jump(c, 1, { steerUntil: x });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
}

/** From the pit floor, walk the east tunnel into Air's breeze and step out onto the far bank. */
export function* breezeHome(c) {
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * TILE, 0, 400, 'the pit floor');
  const crate = c.ent('crate').s;
  if (crate.y > BANK && crate.x > c.me.x) {                   // the crate fell too: over it, not into it
    yield* go(c, crate.x / TILE - 1, { tol: 4 });
    yield* hopRight(c, crate.x / TILE + 2);
  }
  yield* go(c, 20);                                           // the foot of the step
  yield* hopRight(c, 22);                                     // up the step into the low tunnel
  yield* until(c, () => c.bottom < 19 * TILE - 8, IN_RIGHT, 600, 'the breeze at the end of the tunnel');
  yield* until(c, () => c.bottom < BANK - 40, 0, 400, 'the breeze to lift her');
  yield* until(c, () => c.me.grounded === 1 && c.tx > 30, IN_RIGHT, 300, 'out of the breeze onto the far bank');
}

/** Along the far bank, up its one-tile step, into the door at tile `x`. */
export function* home(c, x) {
  if (c.tx < 26) {
    yield* go(c, 25);
    yield* hopRight(c, 27);
  }
  yield* go(c, x);
}

// Each player's script is split into phases so that recovery.mjs can play a mistake and rejoin.

/** Air: hold the falsework. */
export function* airHold(c) {
  yield* go(c, 5);                                            // the falsework plate
  yield* until(c, () => up(c, 'near'), 0, 600, 'the near half');
  c.flag('fw');
}
/** Air: once Earth holds the near half from the far half, be its last load, ride it down, fly home. */
export function* airLast(c) {
  yield* waitFlag(c, 'earthOnFar');                           // Earth holds the near half now
  yield* go(c, 11);                                           // last load on the near half
  c.flag('airOn');
  yield* airFallHome(c);
}
export function* airFallHome(c) {
  yield* until(c, () => !up(c, 'near'), 0, 3000, 'Earth to let the bridge go');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * TILE, 0, 400, 'the pit floor');
  yield* go(c, 6);                                            // her gem, down the west tunnel
  yield* breezeHome(c);
  yield* home(c, 32);
}
const air = function* (c) { yield* airHold(c); yield* airLast(c); };

/** Earth: first onto the near half, to its far end. */
export function* earthOn(c) {
  yield* waitFlag(c, 'fw');
  yield* go(c, 14);
  c.flag('earthOn');
}
/** Earth: over the far half once both plates are loaded; bring the crate back onto the near half. */
export function* earthCross(c) {
  yield* until(c, () => up(c, 'far'), 0, 1200, 'the far half');
  yield* go(c, 17);
  yield* jump(c, 0);                                          // his gem over the far half
  yield* go(c, 20);                                           // over the far half to the far bank
  c.flag('earthAtC');
}
export function* earthCrate(c) {
  yield* until(c, () => up(c, 'far') && c.ent('gate').s.open >= 96, 0, 3000, 'the far half and the gate');
  yield* hopRight(c, 22.5);                                   // over the crate
  yield* pushUntilStuck(c, 'crate', IN_LEFT);                 // the keystone goes back onto the near half
  yield* go(c, 23);                                           // off the bridge again: the falsework holds it
  c.flag('earthClear');
}
export function* earthEnd(c) {
  yield* waitFlag(c, 'fireOver');
  yield* go(c, 18);                                           // the far end of the far half
  c.flag('earthOnFar');
  yield* waitFlag(c, 'waterOver');
  yield* home(c, 33);                                         // and the bridge falls behind him
}
const earth = function* (c) { yield* earthOn(c); yield* earthCross(c); yield* earthCrate(c); yield* earthEnd(c); };

/** Fire: the right-hand load. */
export function* fireOn(c) {
  yield* waitFlag(c, 'earthOn');
  yield* go(c, 13);
  c.flag('fireOn');
}
export function* fireOver(c) {
  yield* waitFlag(c, 'earthClear');
  yield* hopRight(c, 16);                                     // over the crate onto the far half
  yield* go(c, 20);
  yield* jump(c, 0);                                          // his gem at the landing
  yield* home(c, 35);
  c.flag('fireOver');
}
const fire = function* (c) { yield* fireOn(c); yield* fireOver(c); };

/** Water: the left-hand load, relieved by Air at the end. */
export function* waterOn(c) {
  yield* waitFlag(c, 'fireOn');
  yield* go(c, 12);
  c.flag('waterOn');
}
export function* waterOver(c) {
  yield* waitFlag(c, 'airOn');
  yield* go(c, 13);
  yield* hopRight(c, 16);                                     // over the crate
  yield* hopRight(c, 20);                                     // over Earth
  c.flag('waterOver');
  yield* home(c, 30);
  yield* jump(c, 0);                                          // her gem beside Air's breeze
  yield* go(c, 34);
}
const water = function* (c) { yield* waterOn(c); yield* waterOver(c); };

/** Ride the lift out of the pit to the start bank, stepping off on the `side` (-1 west, +1 east). */
export function* liftUp(c, side = 1) {
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * TILE, 0, 600, 'the pit floor');
  yield* go(c, 3.5);
  yield* until(c, () => c.ent('lift').s.y === 20 * TILE, 0, 2000, 'the lift at the bottom');
  yield* go(c, 2, { tol: 4 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom === BANK, 0, 400, 'the top of the lift');
  yield* go(c, side > 0 ? 3.5 : 1);
}

// ---- Shortcuts that must fail -------------------------------------------------------------------

const idle = function* (c) { yield* wait(c, 6000); };
const onFarBank = (c) => c.me.grounded === 1 && c.tx > 19 && c.bottom <= BANK;

/** Three of them try the first crossing: Air holds the falsework, Fire one plate, Earth walks over. */
const s1 = {
  air: function* (c) { yield* go(c, 5); yield* wait(c, 3000); },
  fire: function* (c) {
    yield* until(c, () => up(c, 'near'), 0, 300, 'the near half');
    yield* go(c, 12);
    yield* wait(c, 3000);
  },
  earth: function* (c) {
    yield* until(c, () => up(c, 'near'), 0, 300, 'the near half');
    yield* go(c, 14);                                         // on the right-hand plate: the far half is up...
    yield* wait(c, 60);
    yield* until(c, () => onFarBank(c), IN_RIGHT, 600, 'Earth to walk over to the far bank');
  },
  water: idle,
};

/** Fire waits at the foot of Air's breeze, jumps, and Air steps in under him to carry him up. */
const s2 = {
  fire: function* (c) {
    yield* go(c, 10);
    yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * TILE, IN_RIGHT, 300, 'the pit floor');
    yield* go(c, 20);
    yield* hopRight(c, 22);
    yield* go(c, 29);                                         // the foot of the shaft
    c.flag('s2_fireAtFoot');
    yield* waitFlag(c, 's2_airBehind');
    for (let t = 0; t < 30; t++) yield IN_JUMP;              // up into the shaft...
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
    if (c.bottom !== c.player('air').y) throw new Error('the trick did not happen: Fire did not land on Air');
    yield* until(c, () => onFarBank(c), 0, 900, 'Fire to be carried up the breeze onto the far bank');
  },
  air: function* (c) {
    yield* waitFlag(c, 's2_fireAtFoot');
    yield* go(c, 10);
    yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * TILE, IN_RIGHT, 300, 'the pit floor');
    yield* go(c, 20);
    yield* hopRight(c, 22);
    yield* go(c, 27.6);
    c.flag('s2_airBehind');
    yield* until(c, () => c.player('fire').y + 30 < 18 * TILE, 0, 60, 'Fire to jump');
    yield* until(c, () => c.tx > 28.9, IN_RIGHT, 60, 'Air under Fire');
    yield* wait(c, 900);
  },
  earth: idle,
  water: idle,
};

/** With the near half up, Fire runs along it and jumps the gap where the far half should be. */
const s3 = {
  air: function* (c) { yield* go(c, 5); yield* wait(c, 3000); },
  fire: function* (c) {
    yield* until(c, () => up(c, 'near'), 0, 300, 'the near half');
    yield* go(c, 8);
    for (let t = 0; t < 120; t++) {                           // full speed, jump at the end of the near half
      yield IN_RIGHT | (c.tx > 14.4 || (t > 0 && !c.me.grounded) ? IN_JUMP : 0);
      if (!c.me.grounded && c.tx > 15) break;
    }
    yield* until(c, () => onFarBank(c), IN_RIGHT, 600, 'Fire to land on the far bank');
  },
  earth: idle,
  water: idle,
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Three make the first crossing: Earth walks over with only Fire on the near half', scripts: s1 },
        { name: "Fire waits at the foot of Air's breeze and lands on her head as she steps in", scripts: s2 },
        { name: 'Fire jumps the gap of the missing far half from the end of the near half', scripts: s3 },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      air: 'Holds the falsework at the start, then is the last load on the near half: rides it down and flies home up the breeze.',
      earth: 'Crosses first, brings the crate back onto the near half, and holds the near half from the far half until the end.',
      fire: 'One of the two loads on the near half while Earth crosses.',
      water: 'The other load on the near half; Air takes her place before she crosses.',
    },
  },
};
