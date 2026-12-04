// Well Buckets: four one-tile lifts on one lever. The stone's lifts (A from the bottom floor to the
// middle, C from the middle to the top) go up when the lever is on; Earth's lifts (B and D, hanging
// a tile above a raised floor so the stone can never be put on them) are wired inverted and go up
// when it is off. So the stone and Earth climb on alternate throws, and the grate at the head of
// each of the stone's lifts keeps the stone upstairs when its lift goes back down to fetch Earth's
// stroke. Water works the lever from a gallery that only lets her in while something heavy stands on
// lift A at the bottom, and lets her out only when the stone is on the scale at the top.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, interact, jump, until, wait, waitFlag } from '../../kit.mjs';
import { pushUntilStuck } from '../_lib.mjs';

/** Climb onto a hanging lift from the raised floor beside it and stand centred on it. */
function* board(c, lift, x, feet) {
  yield* go(c, x + 1.6);
  yield* until(c, () => c.ent(lift).s.d === 0, 0, 1500, `${lift} to be down`);
  let h = 0, rest = 2;
  for (let t = 0; ; t++) {
    if (t > 400) throw new Error(`${c.me.element} never got onto ${lift} (at ${c.tx.toFixed(2)})`);
    const d = (x + 0.5) * TILE - c.cx;
    const aboard = c.me.grounded && c.bottom === feet;
    if (aboard && Math.abs(d) < 2 && Math.abs(c.me.vx) < 0.5) return;
    if (c.me.grounded && !aboard && h <= 0) { if (rest > 0) rest--; else { h = 14; rest = 2; } }
    yield (h-- > 0 ? IN_JUMP : 0) | (Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT);
  }
}

/** Out of the gallery: jump straight up through the hatch, and only step right once clear of it. */
function* climbOut(c) {
  yield* go(c, 3.5);
  for (let t = 0; ; t++) {
    if (t > 200) throw new Error(`${c.me.element} never climbed out of the gallery`);
    if (c.me.grounded && c.bottom === 18 * TILE && t > 2) return;
    yield (t < 30 ? IN_JUMP : 0) | (c.bottom < 18 * TILE - 1 || c.bottom === 18 * TILE ? IN_RIGHT : 0);
  }
}

/** Earth: wait to be carried up until standing on the top stop at feet height `feet`. */
function* rideTo(c, feet) {
  yield* until(c, () => c.bottom === feet && c.me.grounded === 1, 0, 1500, `the ride up to row ${feet / TILE}`);
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // 1. Off the raised floor and behind the stone; push it along the bottom tunnel onto lift A.
  //    Its weight on A's plate opens Water's hatch.
  yield* go(c, 7.3);
  yield* pushUntilStuck(c, 'stone', IN_RIGHT);
  yield* go(c, 13);                                  // out from under the guard
  c.flag('stone_loaded');
  // 2. First throw (on): the stone goes up A, Earth's lift B comes down. Aboard B.
  yield* until(c, () => c.ent('stone').s.y < 15 * TILE, 0, 1500, 'the stone to go up');
  yield* go(c, 7.5);
  yield* jump(c, -1, { steerUntil: 5.5 });
  yield* board(c, 'liftB', 2, 17 * TILE);
  c.flag('earth_on_B');
  // 3. Second throw (off): Earth up B, A down without the stone (its grate keeps it on the middle floor).
  yield* rideTo(c, 11 * TILE);
  yield* go(c, 15);
  yield* pushUntilStuck(c, 'stone', IN_RIGHT);       // along the middle tunnel onto lift C
  yield* go(c, 23);
  c.flag('stone_on_C');
  // 4. Third throw (on): the stone goes up C, Earth's lift D comes down. Back to it, aboard.
  yield* until(c, () => c.ent('stone').s.y < 8 * TILE, 0, 1500, 'the stone to go up again');
  yield* go(c, 7.5);
  yield* jump(c, -1, { steerUntil: 6.2 });
  yield* board(c, 'liftD', 5, 10 * TILE);
  c.flag('earth_on_D');
  // 5. Fourth throw (off): Earth up D, C down; the stone stays on the top floor. Onto the scale.
  yield* rideTo(c, 5 * TILE);
  yield* go(c, 12);                                  // Earth's gem
  yield* go(c, 25);
  yield* until(c, () => c.ent('scale').s.on === 1, IN_RIGHT, 1500, 'the stone onto the scale');
  // 6. Second half: Earth goes back down the stone's own wells (a grate is a floor until you press
  //    Down, and the last throw left A and C down), takes over the lever, and sends Water up them.
  yield* go(c, 26);
  yield* until(c, () => c.bottom === 12 * TILE && c.me.grounded === 1, IN_DOWN, 300, 'the drop through C\'s grate');
  yield* go(c, 16);
  yield* until(c, () => c.bottom === 19 * TILE && c.me.grounded === 1, IN_DOWN, 400, 'the drop down A\'s shaft');
  c.flag('earth_down');
  yield* go(c, 8);                                   // over Water, who waits in the lower hall
  yield* jump(c, -1, { steerUntil: 5.5 });
  yield* go(c, 3.5);                                 // into the gallery through the open hatch
  yield* until(c, () => c.bottom === 20 * TILE && c.me.grounded === 1, 0, 120, 'Earth to land in the gallery');
  yield* go(c, 1.5);
  c.flag('earth_at_lever');
  yield* waitFlag(c, 'water_on_A');
  yield* interact(c);                                // on: Water up A
  yield* waitFlag(c, 'water_up1');
  yield* interact(c);                                // off: A down without her, C down for her
  yield* waitFlag(c, 'water_on_C');
  yield* interact(c);                                // on: Water up C
  yield* climbOut(c);
  yield* go(c, 10);
  yield* jump(c, 1, { delay: 12, steerUntil: 12 });   // up onto the ledge, through the open gate
  yield* go(c, 12);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* until(c, () => c.ent('hatch').s.open >= 32, 0, 2000, 'the hatch to open');
  yield* go(c, 3.5);
  yield* until(c, () => c.bottom === 20 * TILE && c.me.grounded, 0, 120, 'Water to land in the gallery');
  yield* go(c, 2);                                   // her gem
  yield* go(c, 1.5);
  yield* waitFlag(c, 'stone_loaded');
  yield* interact(c);                                // on: stone up A, B down
  yield* waitFlag(c, 'earth_on_B');
  yield* interact(c);                                // off: Earth up B, A down
  yield* waitFlag(c, 'stone_on_C');
  yield* interact(c);                                // on: stone up C, D down
  yield* waitFlag(c, 'earth_on_D');
  yield* interact(c);                                // off: Earth up D, C down
  yield* until(c, () => c.ent('scale').s.on === 1 && c.ent('hatch').s.open >= 32, 0, 3000, 'the stone to free the hatch');
  yield* climbOut(c);
  yield* go(c, 10);                                  // wait up on Earth's ledge, out of the road
  yield* jump(c, 1, { delay: 12, steerUntil: 12 });
  yield* until(c, () => c.player('earth').x < 8 * TILE && c.has('earth_down'), 0, 3000, 'Earth to pass');
  yield* go(c, 9.5);
  yield* go(c, 16);                                  // onto lift A, through the open guard
  c.flag('water_on_A');
  yield* until(c, () => c.bottom === 12 * TILE && c.me.grounded === 1, 0, 600, 'the ride up A');
  c.flag('water_up1');
  yield* until(c, () => c.ent('liftC').s.d === 0 && c.ent('guard1').s.open >= 32, 0, 900, 'C to come down');
  yield* go(c, 26);
  c.flag('water_on_C');
  yield* until(c, () => c.bottom === 5 * TILE && c.me.grounded === 1, 0, 900, 'the ride up C');
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['earth', 'water'],
      scripts: { earth, water },
      shortcuts: [],
    },
  ],
  roles: {
    'earth,water': {
      earth: 'Pushes the stone onto the lifts that go up when the lever is on, and rides the hanging lifts that go up when it is off, a floor behind the stone each time.',
      water: 'Shut in the gallery with the lever from the moment the stone first rises, she throws it four times: stone up, Earth up, stone up, Earth up.',
    },
  },
};
