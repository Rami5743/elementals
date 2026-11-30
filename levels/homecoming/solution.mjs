// Homecoming: every exit stands on a plate, so going home is a switch.
//   Fire's door  opens while Water is home, or while Air hovers on the plate under the roof.
//   Water's door opens while Fire is home.
//   Earth's door shuts while Water is home.
//   Air's door   shuts while Fire or Earth is home.
// Earth starts at home and has to come out first. The intended order (eleven moves):
// Earth out; Air hovers; Fire home; Water home; Fire comes out again;
// Air leaves the draught and goes home; Fire home for good; Water comes out again; Earth home;
// Water home for good.
import { IN_RIGHT, go, jump, until, holdAt, waitFlag } from '../../kit.mjs';

const open = (c, id) => c.ent(id).s.open >= 60;
const shut = (c, id) => c.ent(id).s.open <= 0;
const home = (c, el) => c.player(el).inDoor === 1;

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* until(c, () => open(c, 'doorFire'), 0, 2000, "Fire's door (Air in the draught)");
  yield* go(c, 4); // through the lava, past the gem, home
  yield* until(c, () => home(c, 'water'), 0, 1500, 'Water to get home');
  yield* go(c, 13); // out again: Water's plate holds Fire's door
  c.flag('fireOut');
  yield* until(c, () => home(c, 'air'), 0, 2500, 'Air to get home');
  yield* go(c, 4); // and home for good
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 26); // out of the draught's way
  yield* until(c, () => open(c, 'doorWater'), 0, 2000, "Water's door (Fire home)");
  yield* go(c, 35);
  yield* until(c, () => home(c, 'fire') && c.has('fireOut'), 0, 3000, 'Fire home the second time');
  yield* go(c, 26); // out again, so that Earth's door opens
  c.flag('waterOut');
  yield* until(c, () => home(c, 'earth'), 0, 2000, 'Earth to get home');
  yield* go(c, 35);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 13); // out of the bay onto the shelf: at home, Earth keeps Air shut in
  c.flag('earthOut');
  yield* waitFlag(c, 'waterOut');
  yield* until(c, () => open(c, 'doorEarth'), 0, 600, "Earth's door");
  yield* go(c, 4);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 20); // into the draught
  yield* holdAt(c, 20, () => c.has('fireOut')); // up to the plate under the roof
  yield* until(c, () => c.tx >= 21.6, IN_RIGHT, 300, 'out of the draught');
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
  yield* until(c, () => open(c, 'doorAir'), 0, 600, "Air's door");
  yield* go(c, 22.4);
  yield* jump(c, 1, { steerUntil: 23.8 });
  yield* go(c, 24, { noHop: true });
  yield* jump(c, 1, { delay: 12, steerUntil: 26 });
  yield* go(c, 35);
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
      fire: "Goes home to open Water's door, comes out again so that Air's door opens, and goes home last but one.",
      water: "Goes home to keep Fire's door open, then comes out again so that Earth's door opens.",
      earth: 'Must not go home until Air is in: being home shuts Air out. Goes home while Water is out.',
      air: "Stands in for Water: hovering on the plate under the roof opens Fire's door before anyone is home.",
    },
  },
};
