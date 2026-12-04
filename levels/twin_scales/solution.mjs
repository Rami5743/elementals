// Twin Scales: solution scripts (see docs/SOLUTIONS.md).
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, leap, until, wait, waitFlag, interact } from '../../kit.mjs';

const ropeUp = (c) => c.ent('rope').s.d >= 2 * TILE - 1;     // the big pan is down, Air's pan is up
const plankLeftDown = (c) => c.ent('plank').s.d >= 2 * TILE - 1;
const onAirsPan = (c) => { const a = c.player('air'); return Math.abs(a.x + 10 - (6 * TILE + 16)) < 6 && a.grounded === 1; };

/** Air: rides the rope's small pan up, holds the rope's key, and goes home into the alcove. */
const air = function* (c) {
  yield* go(c, 6, { noHop: true });                      // through the crawl onto the small pan
  yield* until(c, () => ropeUp(c), 0, 3000, 'the crate to lift Air');
  yield* waitFlag(c, 'lever');
  yield* until(c, () => c.has('fire-out') && c.has('earth-out'), 0, 3000, 'the plank pair to leave');
  yield* go(c, 4, { noHop: true });                      // through the alcove door, into her own
};

/** Fire: puts the crate on the rope's big pan, then rides the plank up. */
const fire = function* (c) {
  yield* go(c, 14);                                      // the gem
  yield* go(c, 12.6);
  yield* until(c, () => onAirsPan(c), 0, 3000, 'Air to be aboard');
  yield* until(c, () => c.ent('crate').s.x <= 10 * TILE - 2, IN_LEFT, 600, 'the crate onto the big pan');
  yield* until(c, () => ropeUp(c), 0, 600, 'the rope to lift Air');
  yield* go(c, 14);
  yield* leap(c, 16);                                    // up the step to the plank
  yield* go(c, 17);
  yield* until(c, () => plankLeftDown(c), 0, 3000, 'Earth on the plank');
  yield* jump(c, 1, { delay: 3, steerUntil: 19 });     // onto the raised half, over Earth's head
  yield* waitFlag(c, 'lever');
  yield* leap(c, 20.5);
  yield* go(c, 21.5);                                    // through the trapdoor
  yield* until(c, () => c.bottom >= 18 * TILE - 1, IN_RIGHT, 300, 'Fire to drop');
  c.flag('fire-out');
  yield* go(c, 26);
};

/** Earth: the plank's counterweight. */
const earth = function* (c) {
  yield* until(c, () => ropeUp(c), 0, 3000, 'the rope to lift Air');
  yield* go(c, 18);                                      // onto the plank's left half: it sinks
  yield* waitFlag(c, 'lever');
  yield* until(c, () => c.player('fire').x > 20 * TILE, 0, 600, 'Fire off the plank');
  // out of the pit to the left, and home
  for (let i = 0; i < 4 && c.bottom > 14 * TILE + 1; i++) yield* jump(c, -1, { steerUntil: 16.6 });
  c.flag('earth-out');
  yield* go(c, 16);
};

/** Water: the one left free, through the gate to the lever. */
const water = function* (c) {
  yield* until(c, () => c.ent('gate').s.open >= 4 * TILE - 2, 0, 4000, 'the gate to open');
  yield* go(c, 32);
  yield* interact(c);
  c.flag('lever');
  yield* go(c, 34.5);
  yield* until(c, () => c.bottom >= 18 * TILE - 1, IN_RIGHT, 300, 'Water to drop');
  yield* go(c, 37);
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
      air: 'Rides the rope: the only body the crate can lift, because the rope weighs her at half.',
      fire: 'Puts the crate on the rope, then rides the plank up over Earth.',
      earth: 'The plank\'s counterweight: nobody else outweighs a rider there.',
      water: 'The one left free: through the gate to the lever that opens the trapdoor.',
    },
  },
};
