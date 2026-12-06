// Underpin: Earth holds Fire's way open from the top of an ice pillar; Fire fells it from its foot.
import { TILE, go, until, leap, interact, drop, IN_LEFT, IN_RIGHT } from '../../kit.mjs';

const open = (c, id, px = 64) => c.ent(id).s.open >= px;
const gone = (c, id) => c.ent(id).s.gone === 1;
const landed = (c, row) => c.bottom === row * TILE;
const partnerLanded = (c, who, row) => c.player(who).y + 30 === row * TILE;

/** @type {import('../../kit.mjs').Script} */
function* earth(c) {
  yield* until(c, () => gone(c, 'lesson') && landed(c, 7), 0, 1200, 'Fire to melt my little pillar');
  yield* go(c, 19); // through the mud crawl onto post A, on top of pillar A
  yield* until(c, () => gone(c, 'pillarA') && landed(c, 11), 0, 3000, 'to ride pillar A down onto post B');
  yield* until(c, () => gone(c, 'pillarB') && landed(c, 14), 0, 3000, 'to ride pillar B down onto post C');
  yield* until(c, () => gone(c, 'pillarC') && landed(c, 18), 0, 3000, 'to ride pillar C down to the hall');
  yield* until(c, () => c.player('fire').x >= 23 * TILE, 0, 1200, 'Fire to hop past');
  yield* go(c, 21); // onto the scale: d4 opens for Fire
  yield* until(c, () => c.has('fire-out'), 0, 3000, 'Fire to come out of the pocket');
  yield* go(c, 22);
  yield* drop(c); // through the hatch into the lower crawl
  yield* go(c, 36); // dash through d5 before the bell runs out
}

/** Stand on the plug, ride it open into the storey below, then lean on the pillar until it goes. */
function* storey(c, plug, row, pillar) {
  yield* go(c, 6);
  yield* until(c, () => open(c, plug, 60) && landed(c, row), 0, 3000, `${plug} to open`);
  yield* until(c, () => gone(c, pillar), IN_RIGHT, 1200, `${pillar} to melt`);
}

/** @type {import('../../kit.mjs').Script} */
function* fire(c) {
  yield* until(c, () => gone(c, 'lesson'), IN_RIGHT, 600, 'the little pillar to melt');
  yield* go(c, 1); // out of Earth's way
  yield* until(c, () => c.player('earth').x > 9 * TILE, 0, 600, 'Earth to pass the plug');
  yield* storey(c, 'd1', 10, 'pillarA');
  yield* storey(c, 'd2', 13, 'pillarB');
  yield* storey(c, 'd3', 18, 'pillarC');
  yield* until(c, () => partnerLanded(c, 'earth', 18), 0, 300, 'Earth to land');
  yield* leap(c, 21);
  yield* go(c, 26);
  yield* until(c, () => open(c, 'd4', 90), 0, 1200, 'Earth on the scale');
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
      fire: 'Fells each ice pillar from its foot, and rings the bell that opens Earth\'s way home.',
      earth: 'Holds every way open from heavy plates, rides the pillars down, and dashes home before the bell runs out.',
    },
  },
};
