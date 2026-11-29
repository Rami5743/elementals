// Featherweight: two rope trapdoors. The first is held by whoever is still behind, the second by
// whoever is already across, and on a rope Air weighs half: Earth, Water, Air over the first;
// Air, Water, Earth over the second. Every crossing is an exact balance.
import { TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const across = (c, el, x) => c.player(el).x / TILE >= x; // left edge past tile x
const doorOpen = (c) => c.ent('exitDoor').s.open >= 3 * TILE;

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // Rope 1: stand on the ballast platform with Water so Earth can cross; Air crosses last.
  yield* go(c, 2);
  yield* jump(c, 0); // the gem over the start
  yield* go(c, 3);
  c.flag('airBehind');
  yield* until(c, () => across(c, 'water', 16), 0, 3000, 'Water across rope 1');
  // Rope 2: Air first, alone: half a body and half a trapdoor against the ballast's one.
  yield* go(c, 22); // hops over Water and Earth waiting in the middle room
  yield* go(c, 33);
  c.flag('airOn2');
  yield* until(c, () => doorOpen(c), 0, 3000, 'the exit door');
  yield* go(c, 38);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 4);
  c.flag('waterBehind');
  yield* waitFlag(c, 'earthAcross1');
  // Air and the ballast (1.5) hold Water and the trapdoor (1.5).
  yield* go(c, 17);
  yield* jump(c, 0); // the gem in the middle room
  c.flag('waterAcross1');
  yield* waitFlag(c, 'airOn2');
  // Air and the ballast (1.5) again, from the far side this time.
  yield* go(c, 32);
  c.flag('waterOn2');
  yield* until(c, () => doorOpen(c), 0, 3000, 'the exit door');
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'airBehind');
  yield* waitFlag(c, 'waterBehind');
  // Rope 1: Water, Air and the ballast (2.5) hold Earth and the trapdoor (2.5).
  yield* go(c, 21);
  c.flag('earthAcross1');
  yield* waitFlag(c, 'waterOn2');
  // Rope 2: Air, Water and the ballast (2.5), now on the far side.
  yield* go(c, 30); // through its gem and onto the scale: the exit door latches open
  yield* until(c, () => doorOpen(c), 0, 600, 'the exit door');
  yield* until(c, () => c.player('water').x / TILE > 35, 0, 900, 'Water past the door');
  yield* go(c, 36);
};

// ---------------------------------------------------------------- shortcuts that must fail

/** Air scouts ahead over rope 1, Water follows, Earth comes last: nothing is left to hold it. */
const airScoutsAhead = function* (c) {
  yield* go(c, 22);
  c.flag('airAhead');
  yield* wait(c, 3000);
};
const waterFollows = function* (c) {
  yield* waitFlag(c, 'airAhead');
  yield* go(c, 18);
  c.flag('waterAhead');
  yield* wait(c, 3000);
};
const earthLast = function* (c) {
  yield* waitFlag(c, 'waterAhead');
  yield* go(c, 21); // only the ballast (1) behind: the trapdoor drops
};

/** Rope 2 crossed in rope 1's order: heaviest first. */
const airBehindThenFirst = function* (c) {
  yield* go(c, 3);
  c.flag('airBehind');
  yield* until(c, () => across(c, 'water', 16), 0, 3000, 'Water across rope 1');
  yield* go(c, 18);
  c.flag('airIn2');
  yield* waitFlag(c, 'earthOver2');
  yield* go(c, 33);
};
const waterBehindThenSecond = function* (c) {
  yield* go(c, 4);
  c.flag('waterBehind');
  yield* waitFlag(c, 'earthAcross1');
  yield* go(c, 17);
  c.flag('waterAcross1');
  yield* waitFlag(c, 'earthOver2');
  yield* go(c, 32);
};
const earthFirstOver2 = function* (c) {
  yield* waitFlag(c, 'airBehind');
  yield* waitFlag(c, 'waterBehind');
  yield* go(c, 21);
  c.flag('earthAcross1');
  yield* waitFlag(c, 'airIn2');
  c.flag('earthOver2');
  yield* go(c, 30); // only the ballast (1) on the far side: the trapdoor drops
};

/** Rope 2 with Air and the ballast for Earth, the pair that would have held it on a plank. */
const airOverFirst = function* (c) {
  yield* go(c, 3);
  c.flag('airBehind');
  yield* until(c, () => across(c, 'water', 16), 0, 3000, 'Water across rope 1');
  yield* go(c, 22);
  yield* go(c, 33);
  c.flag('airOn2');
};
const waterStaysInTheMiddle = function* (c) {
  yield* go(c, 4);
  c.flag('waterBehind');
  yield* waitFlag(c, 'earthAcross1');
  yield* go(c, 17);
  yield* waitFlag(c, 'earthOver2');
  yield* waitFlag(c, 'airOn2');
  yield* go(c, 32);
};
const earthAfterAir = function* (c) {
  yield* waitFlag(c, 'airBehind');
  yield* waitFlag(c, 'waterBehind');
  yield* go(c, 21);
  c.flag('earthAcross1');
  yield* waitFlag(c, 'airOn2');
  c.flag('earthOver2');
  yield* go(c, 30); // Air (0.5) + ballast (1) = 1.5 < 2.5: the trapdoor drops
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['water', 'earth', 'air'],
      scripts: { water, earth, air },
      shortcuts: [
        { name: 'Air scouts ahead over the first rope, Earth comes last', scripts: { air: airScoutsAhead, water: waterFollows, earth: earthLast }, maxTicks: 3000 },
        { name: 'heaviest first over the second rope too', scripts: { air: airBehindThenFirst, water: waterBehindThenSecond, earth: earthFirstOver2 }, maxTicks: 3000 },
        { name: 'Air and the ballast hold the second rope for Earth', scripts: { air: airOverFirst, water: waterStaysInTheMiddle, earth: earthAfterAir }, maxTicks: 3000 },
      ],
    },
  ],
  roles: {
    'water,earth,air': {
      water: 'Counterweight on both ropes: stays behind for Earth on the first, goes over second on both.',
      earth: 'The heaviest: crosses first on the first rope and last on the second, and its weight latches the exit door.',
      air: 'Half a counterweight on a rope: crosses last on the first and first on the second, the only one light enough.',
    },
  },
};
