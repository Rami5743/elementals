// Falsework: the two halves of the bridge hold each other up.
// near (x 11-14) stands while something heavy is on the far half, or while the falsework plate is held;
// far (x 15-18) stands only while both plates on the near half are loaded.
import { go, jump, until, wait, waitFlag, TILE, IN_LEFT, IN_RIGHT, IN_JUMP } from '../../kit.mjs';
import { pushUntilStuck } from '../_lib.mjs';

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

const air = function* (c) {
  yield* go(c, 4);                                            // the falsework plate
  yield* until(c, () => up(c, 'near'), 0, 200, 'the near half');
  c.flag('fw');
  yield* waitFlag(c, 'earthOnFar');                           // Earth holds the near half now
  yield* go(c, 11);                                           // last load on the near half
  c.flag('airOn');
  yield* until(c, () => !up(c, 'near'), 0, 3000, 'Earth to let the bridge go');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * TILE, 0, 400, 'the pit floor');
  yield* go(c, 6);                                            // her gem, down the west tunnel
  yield* breezeHome(c);
  yield* home(c, 32);
};

const earth = function* (c) {
  yield* waitFlag(c, 'fw');
  yield* go(c, 14);                                           // first onto the near half, to its far end
  c.flag('earthOn');
  yield* until(c, () => up(c, 'far'), 0, 1200, 'the far half');
  yield* go(c, 17);
  yield* jump(c, 0);                                          // his gem over the far half
  yield* go(c, 20);                                           // over the far half to the far bank
  yield* hopRight(c, 22.5);                                   // over the crate
  yield* pushUntilStuck(c, 'crate', IN_LEFT);                 // the keystone goes back onto the near half
  yield* go(c, 23);                                           // off the bridge again: the falsework holds it
  c.flag('earthClear');
  yield* waitFlag(c, 'fireOver');
  yield* go(c, 18);                                           // the far end of the far half
  c.flag('earthOnFar');
  yield* waitFlag(c, 'waterOver');
  yield* home(c, 33);                                         // and the bridge falls behind him
};

const fire = function* (c) {
  yield* waitFlag(c, 'earthOn');
  yield* go(c, 13);
  c.flag('fireOn');
  yield* waitFlag(c, 'earthClear');
  yield* hopRight(c, 16);                                     // over the crate onto the far half
  yield* go(c, 20);
  yield* jump(c, 0);                                          // his gem at the landing
  yield* home(c, 35);
  c.flag('fireOver');
};

const water = function* (c) {
  yield* waitFlag(c, 'fireOn');
  yield* go(c, 12);
  c.flag('waterOn');
  yield* waitFlag(c, 'airOn');
  yield* go(c, 13);
  yield* hopRight(c, 16);                                     // over the crate
  yield* hopRight(c, 20);                                     // over Earth
  c.flag('waterOver');
  yield* home(c, 30);
  yield* jump(c, 0);                                          // her gem beside Air's breeze
  yield* go(c, 34);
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
      air: 'Holds the falsework at the start, then is the last load on the near half: rides it down and flies home up the breeze.',
      earth: 'Crosses first, brings the crate back onto the near half, and holds the near half from the far half until the end.',
      fire: 'One of the two loads on the near half while Earth crosses.',
      water: 'The other load on the near half; Air takes her place before she crosses.',
    },
  },
};
