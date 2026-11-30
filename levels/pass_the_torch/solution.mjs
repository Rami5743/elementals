// Pass the Torch: four wells under one hall. Each well has two hatches: the upper one opens on
// its key, the lower one is shut by its veto. The lever at the bottom of each well is the next
// well's key and the veto of the one after, so every helper has to undo their help one step later.
//   Air's well:   key = Fire's lava pad (or Fire's lever),  veto = Water's lever
//   Earth's well: key = Air's lever,                         veto = Fire's lava pad / Fire's lever
//   Water's well: key = Earth's lever,                       veto = Air's lever
//   Fire's well:  key = Water's lever,                       veto = Earth's lever
import { TILE, go, until, interact, wait } from '../../kit.mjs';

const both = (c, a, b) => () => c.has(a) && c.has(b);
const ready = (c, ...fl) => until(c, () => fl.every((f) => c.has(f)), 0, 12000, fl.join(' + '));

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 1); // onto the lava pad: only Fire can stand here
  c.flag('pad');
  yield* ready(c, 'airIn');
  yield* go(c, 3); // step off again: the pad is also the veto on Earth's well
  c.flag('padOff');
  yield* ready(c, 'waterLever', 'earthOff');
  yield* go(c, 5); // down Fire's own well
  yield* go(c, 7);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* ready(c, 'pad');
  yield* go(c, 29); // both hatches open: drop in
  yield* until(c, () => c.me.y >= 15 * TILE, 0, 300, 'Air to land in its well');
  c.flag('airIn');
  yield* go(c, 30);
  yield* interact(c); // Earth's key (and Water's veto)
  c.flag('airLever');
  yield* ready(c, 'earthIn');
  yield* interact(c); // take it back: it would lock Water out
  c.flag('airOff');
  yield* go(c, 31);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* ready(c, 'airLever', 'padOff');
  yield* go(c, 21);
  yield* until(c, () => c.me.y >= 15 * TILE, 0, 300, 'Earth to land in its well');
  c.flag('earthIn');
  yield* go(c, 22);
  yield* interact(c); // Water's key (and Fire's veto)
  c.flag('earthLever');
  yield* ready(c, 'waterIn');
  yield* interact(c);
  c.flag('earthOff');
  yield* go(c, 23);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* ready(c, 'earthLever', 'airOff');
  yield* go(c, 13);
  yield* until(c, () => c.me.y >= 15 * TILE, 0, 300, 'Water to land in its well');
  c.flag('waterIn');
  yield* go(c, 14);
  yield* interact(c); // Fire's key (and Air's veto, harmless now)
  c.flag('waterLever');
  yield* go(c, 15);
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
      fire: 'Starts the relay from the lava pad, steps off it again, and goes down last.',
      water: 'Goes down third and throws the lever that is Fire\'s only key.',
      earth: 'Goes down second; its lever opens Water\'s well, then has to be thrown back for Fire.',
      air: 'Goes down first; its lever opens Earth\'s well, then has to be thrown back for Water.',
    },
  },
};
