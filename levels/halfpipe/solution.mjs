// Halfpipe: each player's steps (docs/SOLUTIONS.md, "Computer partners").
import { FOREVER, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, goHome, interact, until, wait } from '../../kit.mjs';

const T = TILE;
const stone = (c) => c.ent('stone').s;
const bridgeUp = (c) => c.ent('bridge').s.open === 0;
const beltOn = (c) => c.ent('sweep').s.on === 1;
// the stone stands on the grating over the lift shaft, up on the start floor
const stoneUp = (c) => stone(c).y < 10 * T && stone(c).x < 5.5 * T;
// the stone is in the halfpipe or on its way there (pushed over the edge)
const launched = (c) => stone(c).x > 9 * T && stone(c).y < 14.95 * T;
// the stone is resting on the far slope, held there by somebody below it
const caught = (c) => stone(c).x > 16 * T && stone(c).y < 14.95 * T && stone(c).vx === 0;
// the stone is in the lift at the bottom of the shaft, or on its way up
const stoneInShaft = (c) => stone(c).x < 5.4 * T && stone(c).y > 10 * T;
const home = (c, el) => c.player(el).inDoor === 1;
const across = (c, el) => c.player(el).x > 21 * T;

/** Climb from the start floor to the bridge level by the ledge at the left wall. */
function* climbUp(c) {
  yield* go(c, 2.3, { tol: 4 });
  yield* until(c, () => c.me.y < 8 * T && c.me.grounded === 1, IN_LEFT | IN_JUMP, 120, 'onto the ledge');
  yield* wait(c, 3);
  yield* until(c, () => c.me.y < 6 * T && c.me.grounded === 1, IN_RIGHT | IN_JUMP, 120, 'onto the top');
}

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Running the belt: the stone rides it into the lift',
    done: (c) => (stoneInShaft(c) || stoneUp(c) || launched(c) || caught(c)) && !beltOn(c),
    *run(c) {
      yield* go(c, 10.4, { tol: 4 }); // a step down the slope, to the lever
      if (!beltOn(c) && !stoneInShaft(c)) yield* interact(c);
      yield* until(c, () => stoneInShaft(c) && stone(c).y > 15.5 * T, 0, 900, 'the stone to fall into the shaft');
      if (beltOn(c)) yield* interact(c);
      yield* wait(c, 2);
    },
  },
  {
    say: 'Waiting in the canal mouth for the stone to fly over me',
    done: (c) => caught(c),
    *run(c) {
      if (c.me.y < 12 * T) {
        yield* until(c, () => c.me.y > 14 * T && c.me.grounded === 1, IN_RIGHT, 200, 'down into the halfpipe');
        yield* until(c, () => c.tx <= 12.3, IN_LEFT, 200, 'into the canal mouth');
      }
      yield* until(c, () => stone(c).x > 11.6 * T && stone(c).vx > 0, 0, FOREVER, 'the stone to come down the slope');
      // chase it: run in right behind it and let it come back onto me
      yield* until(c, () => c.tx >= 16.2 || (stone(c).vx < 0 && stone(c).x - c.me.x < 30), IN_RIGHT, 200, 'chase the stone');
      yield* until(c, () => stone(c).vx === 0, 0, 200, 'the stone to stop');
    },
  },
  {
    say: 'Holding the stone until everyone is across',
    done: (c) => home(c, 'earth') && home(c, 'water') && home(c, 'air'),
    *run(c) {
      yield* until(c, () => home(c, 'earth') && home(c, 'water') && home(c, 'air'), 0, FOREVER, 'the others home');
    },
  },
  {
    say: 'Out of the halfpipe',
    done: (c) => c.me.y < 10 * T,
    *run(c) {
      yield* go(c, 13.5, { tol: 4 });
      yield* wait(c, 2);
      // straight up first (the canal mouth is under the ledge), then left onto it
      for (let t = 0; t < 120 && !(c.me.y < 14 * T && c.me.grounded === 1); t++) {
        yield t < 9 ? IN_JUMP : IN_LEFT | IN_JUMP;
      }
      yield* until(c, () => c.me.y < 10 * T, IN_LEFT, 300, 'up the slope');
    },
  },
  goHome(8),
];

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Spinning the turbine to lift the stone',
    done: (c) => stoneUp(c) || launched(c) || caught(c) || c.ent('turbine').s.on === 1,
    *run(c) {
      yield* until(c, () => stoneInShaft(c) && stone(c).y > 15.5 * T, 0, FOREVER, 'the stone in the lift');
      yield* go(c, 5, { tol: 4 });
    },
  },
  {
    say: 'Up to the bridge, out of Earth’s way',
    done: (c) => c.me.y < 6 * T,
    *run(c) {
      yield* climbUp(c);
    },
  },
  {
    say: 'Across when the bridge is there',
    done: (c) => across(c, 'air'),
    *run(c) {
      yield* until(c, () => bridgeUp(c), 0, FOREVER, 'the bridge');
      yield* go(c, 22);
    },
  },
  goHome(30),
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Freezing the pool for Earth',
    done: (c) => launched(c) || caught(c),
    *run(c) {
      yield* go(c, 1);
      yield* until(c, () => launched(c) || caught(c), 0, FOREVER, 'the launch');
    },
  },
  {
    say: 'Up to the bridge',
    done: (c) => c.me.y < 6 * T,
    *run(c) {
      yield* climbUp(c);
    },
  },
  {
    say: 'Across when the bridge is there',
    done: (c) => across(c, 'water'),
    *run(c) {
      yield* until(c, () => bridgeUp(c), 0, FOREVER, 'the bridge');
      yield* go(c, 22);
    },
  },
  goHome(36),
];

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Pushing the stone off the lift and over the edge',
    done: (c) => launched(c) || caught(c),
    *run(c) {
      yield* until(c, () => stoneUp(c) && c.ent('pool').s.on === 1 && c.player('air').y < 8.5 * T, 0, FOREVER, 'stone up, pool frozen, Air clear');
      yield* go(c, 4, { tol: 4 });
      yield* until(c, () => stone(c).x > 9.3 * T || stone(c).vx > 0.5, IN_RIGHT, 300, 'push the stone over');
      yield* until(c, () => c.tx < 6, IN_LEFT, 100, 'step back');
    },
  },
  {
    say: 'Up to the bridge',
    done: (c) => c.me.y < 6 * T,
    *run(c) {
      yield* climbUp(c);
    },
  },
  {
    say: 'Across when the bridge is there',
    done: (c) => across(c, 'earth'),
    *run(c) {
      yield* until(c, () => bridgeUp(c), 0, FOREVER, 'the bridge');
      yield* go(c, 22);
    },
  },
  goHome(33),
];

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      companions: { fire, water, earth, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Runs the belt that takes the stone to the lift, then waits in the canal mouth, chases the stone into the halfpipe and holds it on the far slope.',
      water: 'Freezes the pool between the lift and the edge so Earth can push the stone over.',
      earth: 'The only one who can push the stone: off the lift and over the edge.',
      air: 'Spins the turbine that lifts the stone out of the shaft.',
    },
  },
};
