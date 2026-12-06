// Underpin: Earth holds Fire's door from the top of an ice pillar; Fire fells the pillar from its foot.
import { TILE, go, until, leap, interact, drop, IN_LEFT, IN_RIGHT } from '../../kit.mjs';
import { hopAlong } from '../_lib.mjs';

const open = (c, id, px = 64) => c.ent(id).s.open >= px;
const gone = (c, id) => c.ent(id).s.gone === 1;

/** @type {import('../../kit.mjs').Script} */
function* earth(c) {
  yield* go(c, 19); // through the mud crawl onto the post on top of the pillar
  yield* until(c, () => gone(c, 'pillar'), 0, 3000, 'Fire to fell the pillar');
  yield* until(c, () => c.bottom === 13 * TILE, 0, 300, 'the landing');
  yield* until(c, () => c.player('fire').x >= 23 * TILE, 0, 1200, 'Fire to hop past');
  yield* go(c, 21); // onto the scale: d2 opens for Fire
  yield* until(c, () => c.has('fire-out'), 0, 3000, 'Fire to come out of the pocket');
  yield* go(c, 22);
  yield* drop(c); // through the hatch into the lower crawl
  yield* go(c, 35); // dash through d3 before the bell runs out
}

/** @type {import('../../kit.mjs').Script} */
function* fire(c) {
  yield* until(c, () => open(c, 'd1', 90), 0, 3000, 'd1 to open');
  yield* go(c, 5);
  yield* leap(c, 3);
  yield* go(c, 1); // down the shaft into the hall
  yield* until(c, () => c.bottom === 13 * TILE, IN_LEFT, 300, 'the hall floor');
  yield* until(c, () => gone(c, 'pillar'), IN_RIGHT, 1200, 'the pillar to melt');
  yield* until(c, () => c.player('earth').y + 30 === 13 * TILE, 0, 300, 'Earth to land');
  yield* leap(c, 21);
  yield* go(c, 26);
  yield* until(c, () => open(c, 'd2', 100), 0, 1200, 'Earth on the scale');
  yield* go(c, 29);
  yield* interact(c);
  yield* go(c, 26);
  c.flag('fire-out');
  yield* go(c, 25);
  yield* until(c, () => false, 0, 3000, 'home');
}

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'earth'],
      scripts: { fire, earth },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,earth': {
      fire: 'Fells the ice pillar from its foot, and rings the bell that opens Earth\'s way home.',
      earth: 'Holds both doors from heavy plates, rides the pillar down, and dashes home before the bell runs out.',
    },
  },
};
