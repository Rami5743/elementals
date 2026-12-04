// Piggyback: Air keeps the clock, Fire carries Earth over the road while it lasts, and Earth's
// scale on the far side opens the hatch that brings Air down to the landing.
import { IN_LEFT, IN_RIGHT, IN_JUMP, go, jump, leap, run, until, wait, waitFlag, holdAt } from '../../kit.mjs';

const roadUp = (c) => c.ent('up9').s.open === 0 && c.ent('lo35').s.open === 0;
const clockUp = (c) => c.ent('tick').s.on === 1;

/** Air: up the updraft, fetch its gem, then stand at the turbine until Earth is on the scale. */
const air = function* (c) {
  yield* go(c, 1);
  yield* until(c, () => c.me.y < 3 * 32 + 4, IN_JUMP, 120, 'air rising in the updraft');
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 120, 'air onto the loft floor');
  yield* go(c, 3);
  yield* leap(c, 6);                                 // over the drop hole
  yield* go(c, 30);                                  // gem
  yield* go(c, 6);
  yield* leap(c, 3);                                 // back over the hole
  yield* go(c, 3);
  c.flag('clock-kept');
  yield* holdAt(c, 3, () => c.has('scale'), 6000, 'air keeping the turbine');
  yield* go(c, 4.5);                                 // drop into the start room
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 5 * 32, 0, 120, 'air down');
  yield* go(c, 1);                                   // onto the hatch, which is open
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 10 * 32, 0, 200, 'air through the hatch');
  yield* go(c, 1);
  yield* wait(c, 99999);
};

/** Fire: the carrier. Waits at the edge with Earth aboard, runs the road out and back. */
const fire = function* (c) {
  yield* waitFlag(c, 'earth-back');
  yield* go(c, 4.2);
  c.flag('fire-ready');
  yield* waitFlag(c, 'aboard');
  yield* go(c, 7.5, { noHop: true });
  yield* waitFlag(c, 'clock-kept');
  // wait for the next rise of the clock: down first, then up
  yield* until(c, () => !clockUp(c), 0, 3000, 'clock down');
  yield* until(c, () => roadUp(c), 0, 3000, 'road up');
  c.flag('go');
  yield* run(c, 35.9, 900);
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 11 * 32, IN_RIGHT, 200, 'fire down the drop');
  yield* until(c, () => c.tx <= 2.6, IN_LEFT, 900, 'fire back along the lower road');
  yield* go(c, 2, { noHop: true });
  c.flag('home');
  yield* wait(c, 99999);
};

/** Earth: climbs aboard Fire, rides the whole road, steps off onto the scale. */
const earth = function* (c) {
  yield* wait(c, 30);
  yield* go(c, 2.3, { noHop: false });
  c.flag('earth-back');
  yield* waitFlag(c, 'fire-ready');
  yield* leap(c, c.player('fire').x / 32 + 0.35);
  if (c.bottom > 8 * 32 - 20) throw new Error('earth did not land on fire');
  c.flag('aboard');
  yield* waitFlag(c, 'home');
  yield* jump(c, 1, { hold: 8, steerUntil: 3 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'earth off');
  yield* go(c, 3);
  c.flag('scale');
  yield* wait(c, 99999);
};

/** Shortcut: Earth walks the road on its own feet from the first moment of a window. */
const earthWalks = function* (c) {
  yield* wait(c, 30);
  yield* go(c, 7.5, { noHop: false });
  yield* waitFlag(c, 'clock-kept');
  yield* until(c, () => !clockUp(c), 0, 3000, 'clock down');
  yield* until(c, () => roadUp(c), 0, 3000, 'road up');
  yield* run(c, 35.9, 900);
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 11 * 32, IN_RIGHT, 200, 'earth down the drop');
  yield* until(c, () => c.tx <= 3, IN_LEFT, 900, 'earth back along the lower road');
  c.flag('scale');
  yield* wait(c, 99999);
};
const fireStays = function* (c) {
  yield* go(c, 3.4);
  yield* waitFlag(c, 'scale');
  yield* until(c, () => c.tx <= 2.5, IN_LEFT, 600, 'fire to the hatch');
  yield* wait(c, 99999);
};

export const solutions = {
  sets: [
    {
      elements: ['fire', 'earth', 'air'],
      scripts: { fire, earth, air },
      shortcuts: [
        { name: 'Earth walks the road on its own feet', scripts: { fire: fireStays, earth: earthWalks, air } },
      ],
    },
  ],
  roles: {
    air: 'Keeps the clock at the turbine, so it can never cross the road; comes down through the hatch at the end.',
    fire: 'The carrier: runs the road out and back with Earth on its head inside one window.',
    earth: 'Too slow to walk the road; rides Fire over and holds the scale that opens the hatch for Air.',
  },
};
