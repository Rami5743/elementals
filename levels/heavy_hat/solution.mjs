import { IN_LEFT, IN_RIGHT, TILE, go, jump, leap, until, wait } from '../../kit.mjs';

const open = (c, id) => c.ent(id).s.open >= 1;

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 36);                                   // onto his platform: the plate under him opens Air's gate
  yield* until(c, () => c.bottom <= 9 * TILE + 1, 0, 3000, 'the rope to lift Fire');
  yield* until(c, () => c.bottom >= 12 * TILE - 1, IN_LEFT, 200, 'stepping off into the room'); // no way back on
  yield* go(c, 30);                                   // the torch: Air's door and her pocket open
  yield* go(c, 27);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 6);                                    // under the crate on its grating
  yield* jump(c, 0);                                  // up through the grating: she lands on it wearing the crate
  yield* until(c, () => c.me.grounded === 1, 0, 100, 'landing on the grating');
  yield* leap(c, 4.5);                               // out of the notch, hat and all
  for (let t = 0; t < 120 && c.bottom < 9 * TILE - 1; t++) yield c.tx > 4.4 ? IN_LEFT : 0; // down off the wall to the floor
  yield* go(c, 4.4);
  yield* until(c, () => open(c, 'gate'), 0, 2000, 'Fire aboard (the gate)');
  yield* wait(c, 40);                                 // let it clear the doorway
  yield* leap(c, 1.5);                                // over the sludge onto her platform
  yield* until(c, () => c.bottom >= 18 * TILE - 1, 0, 600, 'the ride down');
  yield* until(c, () => open(c, 'pocket'), 0, 2000, 'the torch (her pocket door)');
  yield* go(c, 15);                                   // into the crawl: its roof scrapes the hat off
  yield* go(c, 9.5);                                  // back out, pushing the crate ahead of her
  yield* until(c, () => c.bottom <= 9 * TILE - 4, 0, 300, 'the draught');
  yield* until(c, () => c.tx >= 11.4, IN_RIGHT, 200, 'the gallery');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
  yield* go(c, 13);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'air'],
      scripts: { fire, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,air': {
      fire: 'Rides the rope up to the torch, which opens Air\'s way home.',
      air: 'Wears the crate to outweigh Fire on the rope, then has it scraped off so the draught will lift her.',
    },
  },
};
