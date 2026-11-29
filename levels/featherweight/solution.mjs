// Featherweight: two rope trapdoors, there and back. Each holds while the platform at the other end
// of its rope weighs at least as much as the walker plus the trapdoor (½); the platform has a
// ballast of 1, and on a rope Air weighs ½, Water 1, Earth 2. Every crossing is an exact balance.
//   rope 1 out  (platform behind you):   Earth, Water, Air
//   rope 2 out  (platform ahead of you): Air, Water, Earth   -> Earth latches the exit door
//   rope 2 back (platform behind you):   Earth, Water, Air
//   rope 1 back (platform ahead of you): Air, Water, Earth
import { TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const cx = (c, el) => {
  const p = c.player(el);
  return (p.x + (el === 'earth' ? 13 : el === 'air' ? 10 : 11)) / TILE;
};
const doorOpen = (c) => c.ent('exitDoor').s.open >= 3 * TILE;

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // Rope 1 out: on the platform with Water, so the two of them and the ballast hold Earth.
  yield* go(c, 5);
  yield* jump(c, 0); // the gem over the start
  yield* go(c, 6);
  c.flag('airBehind');
  yield* until(c, () => cx(c, 'water') > 19, 0, 3000, 'Water across rope 1');
  // Rope 2 out: Air first and alone, half a body and half a trapdoor against the ballast.
  yield* go(c, 25); // hops over Water and Earth waiting in the middle room
  yield* go(c, 36);
  c.flag('airOn2');
  // Rope 2 back: Air last, held by the ballast alone.
  yield* waitFlag(c, 'waterBack2');
  yield* go(c, 19); // hops over Water and Earth again
  // Rope 1 back: Air first, the ballast on the home side holds it.
  yield* go(c, 6);
  c.flag('airHome');
  yield* until(c, () => cx(c, 'earth') < 12.6, 0, 3000, 'Earth home');
  yield* go(c, 1);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 8);
  c.flag('waterBehind');
  yield* waitFlag(c, 'earthAcross1');
  // Rope 1 out: Air and the ballast (1.5) hold Water and the trapdoor (1.5).
  yield* go(c, 20);
  yield* jump(c, 0); // the gem in the middle room
  yield* waitFlag(c, 'airOn2');
  // Rope 2 out: Air and the ballast again, from the far side.
  yield* go(c, 35);
  c.flag('waterOn2');
  // Rope 2 back: stay on the platform for Earth, then cross second.
  yield* waitFlag(c, 'earthBack2');
  yield* go(c, 24);
  c.flag('waterBack2');
  // Rope 1 back: Air on the home platform holds Water.
  yield* waitFlag(c, 'airHome');
  yield* go(c, 8);
  c.flag('waterHome');
  yield* until(c, () => cx(c, 'earth') < 12.6, 0, 3000, 'Earth home');
  yield* until(c, () => cx(c, 'air') < 3, 0, 600, 'Air into the nook');
  yield* go(c, 2);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'airBehind');
  yield* waitFlag(c, 'waterBehind');
  // Rope 1 out: Water, Air and the ballast (2.5) hold Earth and the trapdoor (2.5).
  yield* go(c, 24);
  c.flag('earthAcross1');
  yield* waitFlag(c, 'waterOn2');
  // Rope 2 out: Air, Water and the ballast (2.5), now on the far side.
  yield* go(c, 33);
  yield* jump(c, 0); // its gem, and down onto the scale: the exit door latches open
  yield* until(c, () => doorOpen(c), 0, 600, 'the exit door');
  // Rope 2 back: the same two and the ballast are now behind Earth.
  yield* go(c, 20);
  c.flag('earthBack2');
  // Rope 1 back: Air and Water on the home platform.
  yield* waitFlag(c, 'waterHome');
  yield* go(c, 12);
  yield* until(c, () => cx(c, 'water') < 4, 0, 900, 'Water into the nook');
  yield* go(c, 3);
};

// ---------------------------------------------------------------- shortcuts that must fail

/** Rope 1 out the natural way round: Earth holds the platform while the light ones scout ahead. */
const airScoutsAhead = function* (c) {
  yield* waitFlag(c, 'earthHolds');
  yield* go(c, 24);
  c.flag('airAhead');
};
const waterFollows = function* (c) {
  yield* waitFlag(c, 'airAhead');
  yield* go(c, 20);
  c.flag('waterAhead');
};
const earthHoldsThenComesLast = function* (c) {
  yield* go(c, 7); // on the home platform: plenty to hold Air and then Water
  c.flag('earthHolds');
  yield* waitFlag(c, 'waterAhead');
  yield* go(c, 22); // only the ballast (1) left behind: the trapdoor drops
};

/** Rope 2 out in rope 1's order: heaviest first. */
const airBehindThenWaits = function* (c) {
  yield* go(c, 6);
  c.flag('airBehind');
  yield* until(c, () => cx(c, 'water') > 19, 0, 3000, 'Water across rope 1');
  yield* go(c, 19);
  c.flag('airIn2');
  yield* waitFlag(c, 'earthOver2');
  yield* go(c, 36);
};
const waterBehindThenWaits = function* (c) {
  yield* go(c, 8);
  c.flag('waterBehind');
  yield* waitFlag(c, 'earthAcross1');
  yield* go(c, 21);
  yield* waitFlag(c, 'earthOver2');
  yield* go(c, 35);
};
const earthFirstOver2 = function* (c) {
  yield* waitFlag(c, 'airBehind');
  yield* waitFlag(c, 'waterBehind');
  yield* go(c, 24);
  c.flag('earthAcross1');
  yield* waitFlag(c, 'airIn2');
  c.flag('earthOver2');
  yield* go(c, 33); // only the ballast (1) on the far side: the trapdoor drops
};

/** Rope 2 out with Air and the ballast for Earth: on a plank Air would be worth Water. */
const airOverFirst = function* (c) {
  yield* go(c, 6);
  c.flag('airBehind');
  yield* until(c, () => cx(c, 'water') > 19, 0, 3000, 'Water across rope 1');
  yield* go(c, 25);
  yield* go(c, 36);
  c.flag('airOn2');
};
const waterStaysInTheMiddle = function* (c) {
  yield* go(c, 8);
  c.flag('waterBehind');
  yield* waitFlag(c, 'earthAcross1');
  yield* go(c, 20);
  yield* waitFlag(c, 'earthOver2');
  yield* wait(c, 400);
  yield* go(c, 35);
};
const earthAfterAir = function* (c) {
  yield* waitFlag(c, 'airBehind');
  yield* waitFlag(c, 'waterBehind');
  yield* go(c, 24);
  c.flag('earthAcross1');
  yield* waitFlag(c, 'airOn2');
  c.flag('earthOver2');
  yield* go(c, 33); // Air (½) + ballast (1) = 1.5 against 2.5: the trapdoor drops
};

/** Nobody needs Earth: Water and Air cross both ropes and walk home without the scale. */
const airWithoutEarth = function* (c) {
  yield* go(c, 6);
  c.flag('airBehind');
  yield* until(c, () => cx(c, 'water') > 19, 0, 3000, 'Water across rope 1');
  yield* go(c, 25);
  yield* go(c, 36);
  c.flag('airOn2');
  yield* waitFlag(c, 'waterOn2');
  yield* wait(c, 60);
  yield* go(c, 1); // the exit door is shut
};
const waterWithoutEarth = function* (c) {
  yield* waitFlag(c, 'airBehind');
  yield* go(c, 20);
  yield* waitFlag(c, 'airOn2');
  yield* go(c, 35);
  c.flag('waterOn2');
};
const earthStays = function* (c) {
  yield* wait(c, 3000);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['water', 'earth', 'air'],
      scripts: { water, earth, air },
      shortcuts: [
        { name: 'Earth holds rope 1 while Air and Water scout ahead, then comes last', scripts: { air: airScoutsAhead, water: waterFollows, earth: earthHoldsThenComesLast }, maxTicks: 3000 },
        { name: 'heaviest first over rope 2 as well', scripts: { air: airBehindThenWaits, water: waterBehindThenWaits, earth: earthFirstOver2 }, maxTicks: 3000 },
        { name: 'Air and the ballast hold rope 2 for Earth', scripts: { air: airOverFirst, water: waterStaysInTheMiddle, earth: earthAfterAir }, maxTicks: 3000 },
        { name: 'Water and Air go round without Earth', scripts: { air: airWithoutEarth, water: waterWithoutEarth, earth: earthStays }, maxTicks: 4000 },
      ],
    },
  ],
  roles: {
    'water,earth,air': {
      water: 'The whole counterweight: always crosses second, and its weight is the difference between Air alone and enough.',
      earth: 'The load: first over a rope whose platform is behind, last over one whose platform is ahead, and the only weight the exit scale reads.',
      air: 'Half a counterweight on a rope: last over a rope whose platform is behind, first over one whose platform is ahead, the only one the ballast alone can hold.',
    },
  },
};
