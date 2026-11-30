// Homecoming: every exit stands on a plate that fills its bay, so being home is a switch.
//   Fire's door:  open only while Air hovers on the plate under the roof.
//   Water's door: shut while Fire is home.
//   Earth's door: open only while Fire and Air are both home.
//   Air's door:   shut while Water and Earth are both home.
// Water and Earth start at home. The intended order (fourteen moves):
// Water out; Air up the draught; Fire in; Air down; Air home; Earth out; Air out; Air up the
// draught again; Fire out; Water in; Fire in; Air down; Air home; Earth home.
import { IN_RIGHT, go, jump, until, holdAt, waitFlag } from '../../kit.mjs';

const open = (c, id) => c.ent(id).s.open >= c.ent(id).def.h - 2;
const home = (c, el) => c.player(el).inDoor === 1;

// Air: from the draught to its bay (upper right), over the ledge and the shelf
function* airHomeFromDraught(c) {
  yield* until(c, () => c.tx >= 21.6, IN_RIGHT, 300, 'out of the draught');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
  yield* until(c, () => open(c, 'doorAir'), 0, 900, "Air's door");
  yield* go(c, 22.4);
  yield* jump(c, 1, { steerUntil: 23.8 });
  yield* go(c, 24, { noHop: true });
  yield* jump(c, 1, { delay: 12, steerUntil: 26 });
  yield* go(c, 35);
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'waterOut');
  yield* go(c, 20);
  yield* holdAt(c, 20, () => home(c, 'fire')); // the doorman: Fire's door is open while Air is up here
  yield* airHomeFromDraught(c); // Air home: with Fire and Air home, Earth's door opens
  yield* waitFlag(c, 'earthOut');
  yield* go(c, 20); // out again (Water and Earth are both out, so the door is open), back to the draught
  c.flag('airUp2');
  yield* holdAt(c, 20, () => c.has('fireHome2'));
  yield* airHomeFromDraught(c);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* until(c, () => open(c, 'doorFire'), 0, 2000, "Fire's door (Air up the draught)");
  yield* go(c, 4); // through the lava, past the gem, home: Water's door shuts behind Water
  yield* waitFlag(c, 'airUp2');
  yield* until(c, () => open(c, 'doorFire'), 0, 900, "Fire's door again");
  yield* go(c, 14); // out, so that Water's door opens
  c.flag('fireOut');
  yield* until(c, () => home(c, 'water'), 0, 1500, 'Water to get home');
  yield* go(c, 4);
  c.flag('fireHome2');
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 26); // out first: with Water and Earth both home, Air's door is shut
  c.flag('waterOut');
  yield* waitFlag(c, 'fireOut');
  yield* until(c, () => open(c, 'doorWater'), 0, 900, "Water's door (Fire out)");
  yield* go(c, 35);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* until(c, () => open(c, 'doorEarth'), 0, 3000, "Earth's door (Fire and Air home)");
  yield* go(c, 13); // out onto the shelf, so that Air's door stays open once Water is back
  c.flag('earthOut');
  yield* until(c, () => c.has('fireHome2') && home(c, 'air') && open(c, 'doorEarth'), 0, 3000, 'Fire and Air home again');
  yield* go(c, 4);
};

// ---- Shortcuts that must fail ----
/** @type {import('../../kit.mjs').Script} */
const idle = function* (c) {
  for (;;) yield 0;
};

// 1. No doorman: Water stands under the roof plate and Fire jumps from Water's head at it.
//    The plate is nine tiles up; Fire's door never opens.
const towerWater = function* (c) {
  yield* go(c, 26);
  yield* go(c, 20);
  c.flag('waterUnder');
  for (;;) yield 0;
};
const towerFire = function* (c) {
  yield* waitFlag(c, 'waterUnder');
  yield* go(c, 18.4);
  yield* jump(c, 1, { steerUntil: 19.9 }); // onto Water's head
  yield* jump(c, 0); // and as high as Fire goes
  yield* go(c, 4);
};
const airStaysDown = function* (c) {
  yield* go(c, 14);
  for (;;) yield 0;
};

// 2. Fire props his own door: he stands in it while Air is up, so the door rests on him and he
//    can step in or out without the doorman. But the door is over his lava and his plate runs a
//    tile past it, so propping it is being home: Water's door stays shut.
const propAir = function* (c) {
  yield* waitFlag(c, 'waterOut');
  yield* go(c, 20);
  yield* holdAt(c, 20, () => c.has('propped'));
  yield* until(c, () => c.tx >= 21.6, IN_RIGHT, 300, 'out of the draught');
  for (;;) yield 0;
};
const propFire = function* (c) {
  yield* until(c, () => open(c, 'doorFire'), 0, 2000, "Fire's door");
  yield* go(c, 8.4); // under the door, half in the tunnel
  c.flag('propped');
  for (;;) yield 0;
};
const propWater = function* (c) {
  yield* go(c, 26);
  c.flag('waterOut');
  yield* waitFlag(c, 'propped');
  yield* go(c, 35); // Water's door is shut while Fire's plate is held
};

// 3. Air stands in for Water on Water's plate: Water's bay is behind water.
const airIntoWaterBay = function* (c) {
  yield* waitFlag(c, 'waterOut');
  yield* go(c, 35);
};
const waterJustOut = function* (c) {
  yield* go(c, 26);
  c.flag('waterOut');
  for (;;) yield 0;
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'no doorman: Fire jumps at the roof plate from Water\'s head', scripts: { fire: towerFire, water: towerWater, earth: idle, air: airStaysDown }, maxTicks: 2400 },
        { name: 'Fire props his own door open and lets Water in', scripts: { fire: propFire, water: propWater, earth: idle, air: propAir }, maxTicks: 2400 },
        { name: "Air stands in on Water's plate", scripts: { fire: idle, water: waterJustOut, earth: idle, air: airIntoWaterBay }, maxTicks: 2400 },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: "Can only pass his door while Air is up the draught. Goes home to open Earth's door, comes out to let Water in, and goes home again.",
      water: "Starts at home and must come out, or Air's door stays shut; can only get back in while Fire is out.",
      earth: 'Starts at home and can only come out while Fire and Air are both home; must be out before Water comes back, then goes home last.',
      air: "The doorman: hovering on the plate under the roof is the only thing that opens Fire's door. Goes home, comes out again, and holds the door a second time.",
    },
  },
};
