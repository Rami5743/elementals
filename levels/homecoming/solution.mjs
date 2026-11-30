// Homecoming: every exit stands on a plate that fills its bay, so being home is a switch.
//   Fire's door:  open only while Air hovers on the plate under the roof.
//   Water's door: shut while Fire is home.
//   Earth's door: open only while Fire and Air are both home.
//   Air's door:   shut while Water and Earth are both home.
// Water and Earth start at home. The intended order (fourteen moves):
// Water out; Air up the draught; Fire in; Air down; Air home; Earth out; Air out; Air up the
// draught again; Fire out; Water in; Fire in; Air down; Air home; Earth home.
import { IN_RIGHT, go, jump, until, holdAt, waitFlag } from '../../kit.mjs';

const open = (c, id) => c.ent(id).s.open >= 60;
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
      fire: "Can only pass his door while Air is up the draught. Goes home to open Earth's door, comes out to let Water in, and goes home again.",
      water: "Starts at home and must come out, or Air's door stays shut; can only get back in while Fire is out.",
      earth: 'Starts at home and can only come out while Fire and Air are both home; must be out before Water comes back, then goes home last.',
      air: "The doorman: hovering on the plate under the roof is the only thing that opens Fire's door. Goes home, comes out again, and holds the door a second time.",
    },
  },
};
