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
function* board(c, lift, x, feet, side = 1) {
  yield* go(c, x + 1.6 * side);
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

// ---- cheats that must not work ------------------------------------------------------------------
// 1. Earth stands on the scale himself. He can get upstairs without the stone (he stands on lift A
//    to let Water in, then rides B and D on her throws), and while he stands on the scale every lock
//    is open; but Water's way up is the lever she has to stay at, and the moment Earth steps off to
//    go home the scale lets go of the gate on his ledge and the door on her landing.
const earthIsTheWeight = function* (c) {
  yield* go(c, 7.5);
  yield* jump(c, 1, { steerUntil: 11 });            // over the stone in the tall lower hall
  yield* go(c, 16);                                  // stand on lift A: the hatch opens
  c.flag('hatch_held');
  yield* waitFlag(c, 'water_in');
  yield* go(c, 12.5);
  yield* jump(c, -1, { steerUntil: 7.5 });          // back over the stone
  c.flag('earth_off_A');
  yield* until(c, () => c.ent('liftB').s.d === 0, 0, 900, 'B to come down');
  yield* go(c, 7.5);
  yield* jump(c, -1, { steerUntil: 5.5 });
  yield* board(c, 'liftB', 2, 17 * TILE);
  c.flag('earth_on_B');
  yield* rideTo(c, 11 * TILE);
  c.flag('earth_mid');
  yield* until(c, () => c.ent('liftD').s.d === 0, 0, 900, 'D to come down');
  yield* board(c, 'liftD', 5, 10 * TILE, -1);
  c.flag('earth_on_D');
  yield* rideTo(c, 5 * TILE);
  yield* go(c, 30);                                  // on the scale: hatch, gate and landing door open
  c.flag('earth_on_scale');
  yield* until(c, () => c.player('water').inDoor === 1, 0, 1800, 'Water to get home while Earth holds the scale');
};
const waterThrowsForEarth = function* (c) {
  yield* waitFlag(c, 'hatch_held');
  yield* go(c, 3.5);
  yield* until(c, () => c.bottom === 20 * TILE && c.me.grounded, 0, 120, 'Water to land in the gallery');
  yield* go(c, 1.5);
  c.flag('water_in');
  yield* waitFlag(c, 'earth_off_A');
  yield* interact(c);                                // on: B down
  yield* waitFlag(c, 'earth_on_B');
  yield* interact(c);                                // off: Earth up B
  yield* waitFlag(c, 'earth_mid');
  yield* interact(c);                                // on: D down
  yield* waitFlag(c, 'earth_on_D');
  yield* interact(c);                                // off: Earth up D
  yield* waitFlag(c, 'earth_on_scale');
  yield* climbOut(c);                                // the hatch is open while Earth holds the scale
  yield* go(c, 8);
  yield* jump(c, 1, { steerUntil: 11 });            // over the stone, which never left the hall
  yield* go(c, 16);                                  // lift A is down, but nobody is at the lever
  yield* until(c, () => c.bottom <= 12 * TILE, 0, 1800, 'lift A to carry Water up with nobody at the lever');
};

// 2. Put the stone on one of Earth's lifts instead. They hang a tile above a raised floor, so the
//    stone stops against the step and never gets aboard.
const stoneOntoB = function* (c) {
  yield* go(c, 7.5);
  yield* jump(c, 1, { steerUntil: 11 });            // round behind the stone
  yield* until(c, () => c.ent('stone').s.x <= 3 * TILE, IN_LEFT, 900, 'the stone to reach lift B');
};
const waterWaits = function* (c) { yield* wait(c, 1000); };

// 3. Ride up on top of the loaded stone. The bottom tunnel is one tile high, so nobody can jump
//    there: Earth stays behind the stone, and the lift leaves without him.
const earthRidesTheStone = function* (c) {
  yield* go(c, 7.3);
  yield* pushUntilStuck(c, 'stone', IN_RIGHT);
  c.flag('stone_loaded');
  for (let t = 0; t < 400; t++) yield IN_RIGHT | (t % 20 < 12 ? IN_JUMP : 0);
  yield* until(c, () => c.bottom < 15 * TILE, IN_RIGHT, 600, 'Earth to ride up with the stone');
};
const waterThrowsOnce = function* (c) {
  yield* until(c, () => c.ent('hatch').s.open >= 32, 0, 2000, 'the hatch to open');
  yield* go(c, 3.5);
  yield* until(c, () => c.bottom === 20 * TILE && c.me.grounded, 0, 120, 'Water to land in the gallery');
  yield* go(c, 1.5);
  yield* waitFlag(c, 'stone_loaded');
  yield* wait(c, 300);
  yield* interact(c);
  yield* wait(c, 900);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['earth', 'water'],
      scripts: { earth, water },
      shortcuts: [
        { name: 'Earth stands on the scale instead of the stone', scripts: { earth: earthIsTheWeight, water: waterThrowsForEarth } },
        { name: "the stone is pushed onto Earth's hanging lift", scripts: { earth: stoneOntoB, water: waterWaits }, maxTicks: 1500 },
        { name: 'Earth rides up on top of the loaded stone', scripts: { earth: earthRidesTheStone, water: waterThrowsOnce }, maxTicks: 3000 },
      ],
    },
  ],
  roles: {
    'earth,water': {
      earth: 'Pushes the stone onto the lifts that go up when the lever is on, and rides the hanging lifts that go up when it is off, a floor behind the stone each time.',
      water: 'Shut in the gallery with the lever from the moment the stone first rises, she throws it four times: stone up, Earth up, stone up, Earth up.',
    },
  },
};
