// Manhole: a lid over a pit is a bridge for whoever walks over it and a roof for whoever
// stands on the plate under it. See NOTES.md.
import { go, jump, leap, interact, until, runJump } from '../../kit.mjs';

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

/** Fire holds the first lid for the others, climbs back out, is fetched by lever A, and works lever B. */
const fire = function* (c) {
  yield* go(c, 11); // off the bank, the step, the floor (gem) and onto the plate: lid 1 shuts
  yield* until(c, () => past(c, 'earth', 13.05) && past(c, 'water', 13.05), 0, 2400, 'the others over lid 1');
  yield* climbOut(c, 9, 'lid1');
  c.flag('fire_out');
  yield* until(c, () => shut(c, 'lid1') && shut(c, 'lid2'), 0, 2400, 'lever A');
  yield* go(c, 22);
  yield* until(c, () => shut(c, 'lid3') && past(c, 'water', 31.05), 0, 2400, 'Earth under lid 3, Water over it');
  yield* go(c, 32);
  yield* until(c, () => c.has('earth_out2'), 0, 1200, 'Earth out of pit 3');
  yield* interact(c); // lever B: lid 3 shuts for Earth (the bar stays down)
  yield* until(c, () => past(c, 'earth', 31.05) && c.has('a_back'), 0, 1200, 'Earth over lid 3, lever A back');
  yield* interact(c); // and back: both levers off, the bar lifts
  yield* until(c, () => barUp(c) && past(c, 'water', 36.5), 0, 600, 'the bar, and Water ahead');
  yield* go(c, 36);
};

/** Earth is the only weight for both heavy lids: holds the middle one, climbs out, is fetched, holds the last one. */
const earth = function* (c) {
  yield* until(c, () => shut(c, 'lid1'), 0, 1800, 'Fire to shut lid 1');
  yield* go(c, 20); // over lid 1, down pit 2, onto the heavy plate: lid 2 shuts
  yield* until(c, () => past(c, 'water', 22.05), 0, 2400, 'Water over lid 2');
  yield* climbOut(c, 18, 'lid2');
  c.flag('earth_out');
  yield* until(c, () => shut(c, 'lid2'), 0, 2400, 'lever A');
  yield* until(c, () => c.has('water_out'), 0, 2400, 'Water out of the last pit');
  yield* go(c, 29); // over lid 2, past Water, down pit 3, onto its heavy plate
  yield* until(c, () => past(c, 'fire', 31.05) && past(c, 'water', 31.05), 0, 2400, 'the others over lid 3');
  yield* go(c, 28); // off the plate, to the lever: lid 3 opens over Earth
  yield* interact(c); // lever A back off on the way out
  c.flag('a_back');
  yield* until(c, () => opened(c, 'lid3'), 0, 300, 'lid3 to open');
  yield* leap(c, 27);
  yield* leap(c, 25);
  c.flag('earth_out2');
  yield* until(c, () => shut(c, 'lid3'), 0, 1200, 'lever B');
  yield* go(c, 31);
  yield* until(c, () => barUp(c) && past(c, 'fire', 35.5), 0, 1200, 'the bar, and Fire ahead');
  yield* go(c, 35);
};

/** Water is the runner: crosses on both piers and throws lever A to fetch them. */
const water = function* (c) {
  yield* until(c, () => shut(c, 'lid1') && past(c, 'earth', 14), 0, 1800, 'lid 1, and Earth ahead');
  yield* go(c, 16);
  yield* until(c, () => shut(c, 'lid2'), 0, 1800, 'Earth to shut lid 2');
  yield* go(c, 24); // gem on the way
  yield* until(c, () => c.has('fire_out') && c.has('earth_out'), 0, 2400, 'both piers out of their pits');
  yield* go(c, 28); // down the last manhole while it is still open
  yield* interact(c); // lever A: lids 1 and 2 shut for good, the bar drops
  yield* leap(c, 27); // and straight back out, before Earth puts the lid on
  yield* leap(c, 25);
  c.flag('water_out');
  yield* until(c, () => shut(c, 'lid3'), 0, 2400, 'Earth to shut lid 3');
  yield* go(c, 33);
  yield* until(c, () => barUp(c), 0, 2400, 'the bar');
  yield* go(c, 37);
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

/** Fire goes down the middle pit (its heavy plate ignores Fire) to be a ladder against the far wall. */
const fireLadder = function* (c) {
  yield* until(c, () => shut(c, 'lid1') && past(c, 'water', 13.05), 0, 1800, 'lid 1');
  yield* go(c, 21);
  c.flag('ladder');
  yield* until(c, () => false, 0, 6000, 'nothing');
};
/** Water climbs onto Fire's head in the pit and jumps for the far bank. */
const waterClimbsLadder = function* (c) {
  yield* until(c, () => shut(c, 'lid1'), 0, 1800, 'lid 1');
  yield* go(c, 16);
  yield* until(c, () => c.has('ladder') && c.player('fire').grounded === 1, 0, 1800, 'the ladder');
  yield* go(c, 19);
  yield* jump(c, 1, { steerUntil: 21 }); // onto Fire's head
  yield* jump(c, 1, { steerUntil: 24 }); // and for the far bank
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
        { name: 'Water climbs out of the middle pit off Fire\'s head', scripts: { fire: fireLadder, water: waterClimbsLadder, earth: earthPiersFirst } },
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
