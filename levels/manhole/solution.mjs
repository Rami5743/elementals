// Manhole: a lid over a pit is a bridge for whoever walks over it and a roof for whoever
// stands on the plate under it. See NOTES.md.
import { go, leap, interact, until, runJump } from '../../kit.mjs';

const shut = (c, id) => c.ent(id).s.open === 0;
const opened = (c, id) => c.ent(id).s.open >= 120;
const past = (c, el, x) => c.player(el).x / 32 >= x; // left edge of that player beyond x
const barUp = (c) => c.ent('bar').s.open >= 128;

/** Climb out of the pit whose step is at column a: off the plate, wait for the lid, step, bank. */
function* climbOut(c, a, lid) {
  yield* go(c, a + 1);
  yield* until(c, () => opened(c, lid), 0, 300, `${lid} to open`);
  yield* leap(c, a);
  yield* leap(c, a - 2);
}

/** Fire holds the first lid for the others, climbs back out, and is fetched by lever A. */
const fire = function* (c) {
  yield* go(c, 11); // off the bank, the step, the floor (gem) and onto the plate: lid 1 shuts
  yield* until(c, () => past(c, 'earth', 13.05) && past(c, 'water', 13.05), 0, 2400, 'the others over lid 1');
  yield* climbOut(c, 9, 'lid1');
  c.flag('fire_out');
  yield* until(c, () => shut(c, 'lid1') && shut(c, 'lid2'), 0, 2400, 'lever A');
  yield* go(c, 25);
  yield* until(c, () => shut(c, 'lid3') && past(c, 'earth', 32.6), 0, 2400, 'Water under lid 3, Earth ahead');
  yield* go(c, 32);
  yield* until(c, () => c.has('water_out'), 0, 1200, 'Water out of pit 3');
  yield* interact(c); // lever B: lid 3 shuts for Water (and the bar drops)
  yield* until(c, () => past(c, 'water', 31.05), 0, 1200, 'Water over lid 3');
  yield* interact(c); // and back: the bar lifts
  yield* until(c, () => barUp(c) && past(c, 'earth', 36.5), 0, 600, 'the bar, and Earth ahead');
  yield* go(c, 36);
};

/** Earth crosses on Fire's lid, holds the heavy middle lid for Water, climbs out, and is fetched by lever A. */
const earth = function* (c) {
  yield* until(c, () => shut(c, 'lid1'), 0, 1800, 'Fire to shut lid 1');
  yield* go(c, 20); // over lid 1, down pit 2 (gem), onto the heavy plate: lid 2 shuts
  yield* until(c, () => past(c, 'water', 22.05), 0, 2400, 'Water over lid 2');
  yield* climbOut(c, 18, 'lid2');
  c.flag('earth_out');
  yield* until(c, () => shut(c, 'lid2'), 0, 2400, 'lever A');
  yield* go(c, 26);
  yield* until(c, () => shut(c, 'lid3'), 0, 1800, 'Water to shut lid 3');
  yield* go(c, 33);
  yield* until(c, () => barUp(c), 0, 2400, 'the bar to lift');
  yield* go(c, 37);
};

/** Water crosses both lids, throws lever A to fetch the two piers, then holds lid 3 itself. */
const water = function* (c) {
  yield* until(c, () => shut(c, 'lid1') && past(c, 'earth', 14), 0, 1800, 'lid 1, and Earth ahead');
  yield* go(c, 16);
  yield* until(c, () => shut(c, 'lid2'), 0, 1800, 'Earth to shut lid 2');
  yield* go(c, 24);
  yield* until(c, () => c.has('fire_out') && c.has('earth_out'), 0, 2400, 'both piers out of their pits');
  yield* interact(c); // lever A: lids 1 and 2 shut for good
  yield* go(c, 29); // down pit 3 (gem) and onto its plate: lid 3 shuts
  yield* until(c, () => past(c, 'fire', 31.05) && past(c, 'earth', 31.05), 0, 2400, 'the others over lid 3');
  yield* climbOut(c, 27, 'lid3');
  c.flag('water_out');
  yield* until(c, () => shut(c, 'lid3'), 0, 1200, 'lever B');
  yield* go(c, 31);
  yield* until(c, () => barUp(c) && past(c, 'fire', 35.5), 0, 1200, 'the bar, and Fire ahead');
  yield* go(c, 35);
};

// Shortcuts. In both, Earth is the pier of the first pit so the other two reach the middle pit.
const earthPiersFirst = function* (c) {
  yield* go(c, 11);
  yield* until(c, () => false, 0, 6000, 'nothing');
};
/** Water takes a running jump at the four-tile middle pit instead of waiting for a lid. */
const waterJumpsPit2 = function* (c) {
  yield* until(c, () => shut(c, 'lid1'), 0, 1800, 'lid 1');
  yield* runJump(c, 13, 17, 23);
  yield* go(c, 35);
};
const fireWaits = function* (c) {
  yield* until(c, () => shut(c, 'lid1') && past(c, 'water', 13.05), 0, 1800, 'lid 1');
  yield* go(c, 15);
  yield* until(c, () => shut(c, 'lid2'), 0, 6000, 'the middle lid');
  yield* go(c, 36);
};
/** Fire stands on the heavy middle plate in Earth's place, so Water can cross. */
const fireHoldsHeavy = function* (c) {
  yield* until(c, () => shut(c, 'lid1'), 0, 1800, 'lid 1');
  yield* go(c, 20);
  yield* until(c, () => false, 0, 6000, 'nothing');
};
const waterWaitsForLid2 = function* (c) {
  yield* until(c, () => shut(c, 'lid1') && past(c, 'fire', 18), 0, 1800, 'lid 1');
  yield* go(c, 16);
  yield* until(c, () => shut(c, 'lid2'), 0, 6000, 'the middle lid');
  yield* go(c, 35);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [
        { name: 'Water jumps the four-tile middle pit', scripts: { fire: fireWaits, water: waterJumpsPit2, earth: earthPiersFirst } },
        { name: 'Fire holds the heavy middle plate instead of Earth', scripts: { fire: fireHoldsHeavy, water: waterWaitsForLid2, earth: earthPiersFirst } },
      ],
    },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Holds the first lid from underneath, climbs back out, and is fetched by lever A; throws lever B for Water, and back.',
      water: 'Crosses on both piers, throws lever A to fetch them, then goes down the last pit to hold its lid.',
      earth: 'The only weight for the middle plate: holds the middle lid for Water, climbs back out and is fetched by lever A.',
    },
  },
};
