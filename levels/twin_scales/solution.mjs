// Twin Scales: solution scripts (see docs/SOLUTIONS.md).
import { IN_LEFT, IN_RIGHT, TILE, go, jump, leap, until, wait, waitFlag, interact } from '../../kit.mjs';

const ropeUp = (c) => c.ent('rope').s.d >= 2 * TILE - 1;      // big pan down, Air's small pan up
const ropeDown = (c) => c.ent('rope').s.d <= 0;
const plankLeftDown = (c) => c.ent('plank').s.d >= 2 * TILE - 1;
const onSmallPan = (c) => { const a = c.player('air'); return Math.abs(a.x + 10 - (6 * TILE + 16)) < 6 && a.grounded === 1; };
const onPan = (c, el) => { const p = c.player(el); return Math.abs(p.x + (el === 'earth' ? 13 : 11) - (6 * TILE + 16)) < 8 && p.grounded === 1 && Math.abs(p.y + 30 - 15 * TILE) < 3; };
const crateDown = (c) => c.ent('crate').s.y >= 15 * TILE - 30;
const gateOpen = (c) => c.ent('gate').s.open >= TILE - 1;

/** Air: over the plank and down to the rope's small pan; rides it twice; home into the alcove. */
const air = function* (c) {
  yield* go(c, 21.5);
  yield* leap(c, 17.5);                                   // over the plank, onto the landing
  yield* until(c, () => c.player('water').x > 12 * TILE, 0, 1200, 'Water to pass');
  yield* go(c, 11.5);
  yield* leap(c, 8);                                      // over the big pan
  yield* go(c, 7.6, { noHop: true });
  yield* jump(c, -1, { hold: 4, steerUntil: 6.45 });     // a hop onto the small pan (it may stand a pixel proud)
  yield* until(c, () => onSmallPan(c), 0, 120, 'Air to settle on the small pan');
  // Fire lifts her, lets her down, and the crate lifts her again: she just stays aboard
  yield* waitFlag(c, 'earth-out');                        // keep the rope's key until Earth is through the gate
  yield* go(c, 4, { noHop: true });                       // through the alcove door, into her own
};

/** Fire: the rope's counterweight, then the crate's pusher, then the one who goes through. */
const fire = function* (c) {
  yield* go(c, 14);                                       // the gem
  yield* until(c, () => onSmallPan(c), 0, 3000, 'Air to be aboard');
  yield* go(c, 9.6);                                      // onto the big pan: Air goes up
  yield* until(c, () => crateDown(c), 0, 3000, 'both keys, and the crate to drop');
  yield* jump(c, 1, { steerUntil: 11 });                  // out of the pit: Air comes down again
  yield* until(c, () => ropeDown(c), 0, 900, 'Air to come down');
  yield* go(c, 13.6);
  yield* leap(c, 16.3);                                   // over the crate
  yield* until(c, () => c.ent('crate').s.x <= 10 * TILE - 2, IN_LEFT, 900, 'the crate onto the big pan');
  yield* until(c, () => ropeUp(c), 0, 900, 'the crate to lift Air');
  yield* until(c, () => gateOpen(c), 0, 600, 'the gate');
  yield* go(c, 16);
  yield* leap(c, 17);                                     // into the open gate, onto the door under it
  yield* until(c, () => c.bottom >= 16 * TILE - 1, 0, 300, 'Fire to land on the lower door');
  c.flag('in-shaft');
  yield* until(c, () => c.bottom >= 18 * TILE - 1, 0, 900, 'the plank to let go');
  yield* go(c, 38);
  yield* interact(c);                                     // the lever: the trapdoor opens
  c.flag('lever');
  yield* until(c, () => c.ent('gem_water').s.gone === 1, 0, 1200, 'Water to fetch her gem');
  yield* go(c, 19);                                       // all the way back, home
};

/** Earth: the plank's counterweight. */
const earth = function* (c) {
  yield* until(c, () => c.player('air').x < 17 * TILE, 0, 1200, 'Air to pass');
  yield* go(c, 19);                                       // onto the plank's left half: it sinks
  yield* waitFlag(c, 'lever');
  yield* until(c, () => c.player('water').x > 21 * TILE, 0, 600, 'Water off the plank');
  for (let i = 0; i < 4 && c.bottom > 13 * TILE + 1; i++) yield* jump(c, -1, { steerUntil: 18 });
  yield* until(c, () => gateOpen(c), 0, 600, 'the gate, held by the lever and the rope');
  yield* go(c, 18);
  yield* go(c, 17);
  yield* until(c, () => c.bottom >= 18 * TILE - 1, 0, 300, 'Earth to drop through the gate');
  c.flag('earth-out');
  yield* go(c, 18);                                       // home, in the cellar
};

/** Water: from the nook to the plank, and up over Earth's head. */
const water = function* (c) {
  yield* go(c, 8);
  yield* leap(c, 11.5);                                   // over the big pan (it sinks under anybody)
  yield* go(c, 13);
  yield* go(c, 16);
  yield* leap(c, 17);                                     // onto the landing
  yield* leap(c, 18.2);                                   // up into the plank room
  yield* until(c, () => plankLeftDown(c), 0, 3000, 'Earth on the plank');
  yield* jump(c, 1, { delay: 3, steerUntil: 20 });        // onto the raised half, over Earth's head
  yield* waitFlag(c, 'in-shaft');
  yield* leap(c, 21.5);                                   // let go of the plank: the lower door opens
  yield* waitFlag(c, 'lever');
  yield* go(c, 22.5);                                     // through the trapdoor
  yield* until(c, () => c.bottom >= 18 * TILE - 1, IN_RIGHT, 300, 'Water to drop');
  yield* go(c, 36);                                       // the gem, at the far end
  yield* go(c, 24);
};

// --- Shortcuts that must fail ---------------------------------------------------------------
// A: "Air is the lightest, so she rides the plank over Earth; Water rides the rope over Fire."
//    On the rope Water ties with Fire, and a tied rope stays where it is: no rope key, ever.
const aEarth = function* (c) { yield* go(c, 19); yield* wait(c, 3000); };
const aAir = function* (c) {
  yield* until(c, () => plankLeftDown(c), 0, 600, 'Earth on the plank');
  yield* go(c, 21.5);
  yield* jump(c, -1, { delay: 3, steerUntil: 20 });       // onto the raised half
  yield* wait(c, 3000);
};
const aWater = function* (c) {
  yield* go(c, 7.6, { noHop: true });
  yield* jump(c, 1, { hold: 4, steerUntil: 6.5 });        // onto the small pan from the nook side
  yield* go(c, 6, { noHop: true });
  yield* wait(c, 3000);
};
const aFire = function* (c) {
  yield* until(c, () => { const w = c.player('water'); return Math.abs(w.x + 11 - (6 * TILE + 16)) < 8 && w.grounded === 1 && Math.abs(w.y + 30 - 15 * TILE) < 3; }, 0, 900, 'Water aboard');
  yield* go(c, 9.6);                                      // onto the big pan: 1 against 1, nothing moves
  yield* wait(c, 3000);
};
/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Air rides the plank, Water rides the rope over Fire', scripts: { fire: aFire, water: aWater, earth: aEarth, air: aAir }, maxTicks: 2400 },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      air: 'Rides the rope: the only body Fire or the crate can lift there, because the rope weighs her at half.',
      fire: 'Holds the rope down until the hatch drops the crate, swaps the crate in for himself, and goes through the gate to the lever.',
      earth: 'Anchors the plank: nobody else outweighs a rider there.',
      water: 'Rides the plank up over Earth, and waits there for the trapdoor.',
    },
  },
};
