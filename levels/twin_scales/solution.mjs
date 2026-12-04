// Twin Scales: solution scripts (see docs/SOLUTIONS.md).
import { IN_LEFT, IN_RIGHT, TILE, go, jump, leap, until, wait, waitFlag, interact } from '../../kit.mjs';

const ropeUp = (c) => c.ent('rope').s.d >= 2 * TILE - 1;      // big pan down, Air's small pan up
const ropeDown = (c) => c.ent('rope').s.d <= 0;
const plankLeftDown = (c) => c.ent('plank').s.d >= 2 * TILE - 1;
const onSmallPan = (c) => { const a = c.player('air'); return Math.abs(a.x + 10 - (6 * TILE + 16)) < 6 && a.grounded === 1; };
const crateDown = (c) => c.ent('crate').s.y >= 15 * TILE - 30;

/** Air: rides the rope's small pan, twice, and goes home into the alcove. */
const air = function* (c) {
  yield* go(c, 6, { noHop: true });                       // through the crawl onto the small pan
  yield* until(c, () => ropeUp(c), 0, 3000, 'Fire to lift Air');
  yield* until(c, () => ropeDown(c), 0, 3000, 'Fire to let Air down again');
  yield* until(c, () => ropeUp(c), 0, 3000, 'the crate to lift Air');
  yield* waitFlag(c, 'lever');
  yield* until(c, () => c.has('fire-out') && c.has('earth-out'), 0, 3000, 'the plank pair to leave');
  yield* go(c, 4, { noHop: true });                       // through the alcove door, into her own
};

/** Fire: the rope's first counterweight, then the crate's pusher, then the plank's rider. */
const fire = function* (c) {
  yield* go(c, 15);                                       // the gem
  yield* until(c, () => onSmallPan(c), 0, 3000, 'Air to be aboard');
  yield* go(c, 9.6);                                      // onto the big pan: Air goes up, the hatch opens
  yield* until(c, () => crateDown(c), 0, 600, 'the crate to drop');
  yield* jump(c, 1, { steerUntil: 11 });                  // out of the pit: Air comes down again
  yield* until(c, () => ropeDown(c), 0, 600, 'Air to come down');
  yield* leap(c, 13.5);                                   // over the crate
  yield* until(c, () => c.ent('crate').s.x <= 10 * TILE - 2, IN_LEFT, 900, 'the crate onto the big pan');
  yield* until(c, () => ropeUp(c), 0, 600, 'the crate to lift Air');
  c.flag('crate-on');
  yield* go(c, 16);
  yield* leap(c, 17);                                     // up onto the landing
  yield* leap(c, 18.2);                                   // up into the plank room
  yield* until(c, () => plankLeftDown(c), 0, 3000, 'Earth on the plank');
  yield* jump(c, 1, { delay: 3, steerUntil: 20 });        // onto the raised half, over Earth's head
  yield* waitFlag(c, 'lever');
  yield* leap(c, 21.5);
  yield* go(c, 22.5);                                     // through the trapdoor
  yield* until(c, () => c.bottom >= 18 * TILE - 1, IN_RIGHT, 300, 'Fire to drop');
  c.flag('fire-out');
  yield* go(c, 27);
};

/** Earth: the plank's counterweight. */
const earth = function* (c) {
  yield* waitFlag(c, 'crate-on');
  yield* go(c, 19);                                       // onto the plank's left half: it sinks
  yield* waitFlag(c, 'lever');
  yield* until(c, () => c.player('fire').x > 21 * TILE, 0, 600, 'Fire off the plank');
  for (let i = 0; i < 4 && c.bottom > 13 * TILE + 1; i++) yield* jump(c, -1, { steerUntil: 18 });
  c.flag('earth-out');
  yield* go(c, 17);                                       // down onto the landing, home
};

/** Water: the one left free, through the gate to the lever. */
const water = function* (c) {
  yield* until(c, () => c.ent('gate').s.open >= 4 * TILE - 2, 0, 6000, 'the gate to open');
  yield* go(c, 33);
  yield* interact(c);
  c.flag('lever');
  yield* go(c, 35.5);
  yield* until(c, () => c.bottom >= 18 * TILE - 1, IN_RIGHT, 300, 'Water to drop');
  yield* go(c, 38);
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
      air: 'Rides the rope: the only body Fire or the crate can lift there, because the rope weighs her at half.',
      fire: 'Holds the rope down once so the hatch drops the crate, pushes the crate onto the rope, then rides the plank up over Earth.',
      earth: 'Anchors the plank: nobody else outweighs a rider there.',
      water: 'The one left free: through the gate to the lever that opens the trapdoor.',
    },
  },
};
