// Handbrake: solution scripts. One generator per player, one yield per tick.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, interact, wait, waitFlag } from '../../kit.mjs';

const LOFT = 5, HALL = 12, CELLAR = 20, BHOME = HALL + 1;
const ropeB = (c) => c.ent('rope').s.y;                       // the riders' pan, px
const atLoft = (c) => ropeB(c) <= LOFT * TILE;
const atHall = (c) => ropeB(c) >= BHOME * TILE - 2;  // home in its alcove (it shudders 1 px on the brake)
const goodsY = (c) => c.ent('goods').s.y;
const stoneX = (c) => c.ent('stone').s.x;

// Fire: rides the empty rope down to light the goods lift, rides up with Air on the stone.
/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 25);                                   // the gem
  yield* go(c, 22);                                   // into the chute, and walk down its slope into the cellar
  yield* until(c, () => c.me.grounded === 1 && c.bottom > (HALL + 1) * TILE, 0, 120, 'the drop into the chute');
  yield* go(c, 15);                                   // light the torch: the goods lift starts running
  yield* go(c, 16);                                   // wait beside the goods lift (pan A goes home behind us)
  yield* until(c, () => goodsY(c) === CELLAR * TILE, 0, 900, 'the goods lift down at the cellar');
  yield* go(c, 18);
  yield* until(c, () => c.bottom === HALL * TILE && goodsY(c) === HALL * TILE, 0, 900, 'the goods lift up to the hall');
  yield* go(c, 21.5);
  yield* jump(c, 1, { steerUntil: 23.5 });           // over the chute
  yield* go(c, 27);                                   // into the alcove, onto pan B, right half
  c.flag('fireOn');
  yield* until(c, () => atLoft(c), 0, 1200, 'the pan to reach the loft');
  yield* go(c, 33);                                   // off the pan at once (it goes home when the stone leaves pan A)
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* until(c, () => c.has('fireOn'), 0, 2000, 'Fire to board');
  yield* go(c, 26);                                   // left half of pan B
  c.flag('airOn');
  yield* until(c, () => atLoft(c), 0, 1200, 'the pan to reach the loft');
  yield* go(c, 21);                                   // the gem (short of the drop at the loft's west end)
  yield* go(c, 31);                                   // wait beside the turbine, not on it
  yield* waitFlag(c, 'earthAboard');
  yield* go(c, 29);                                   // spin the turbine: the brake lets go
  yield* go(c, 37);                                   // home
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // Phase 1: the stone on the pit pan sends Fire and Air up (2 < 3).
  yield* until(c, () => c.has('fireOn') && c.has('airOn'), 0, 3000, 'both light players aboard');
  yield* go(c, 8);
  yield* until(c, () => stoneX(c) >= 12 * TILE, IN_RIGHT, 600, 'the stone onto the pit pan');
  // Phase 2: fetch the stone back from the cellar with the goods lift.
  yield* until(c, () => atLoft(c), 0, 1200, 'the riders to arrive');
  yield* go(c, 13);                                   // drop down the pit onto pan A, beside the stone
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= CELLAR * TILE, 0, 300, 'the landing in the cellar');
  yield* jump(c, -1, { steerUntil: 10.5 });          // back over the stone
  yield* go(c, 10);                                   // the gem
  yield* until(c, () => stoneX(c) >= 16 * TILE, IN_RIGHT, 600, 'the stone up to the goods lift');
  yield* until(c, () => goodsY(c) < CELLAR * TILE, 0, 900, 'the goods lift to leave');
  yield* until(c, () => goodsY(c) === CELLAR * TILE, 0, 900, 'the goods lift to come down');
  yield* until(c, () => stoneX(c) >= 19 * TILE, IN_RIGHT, 600, 'the stone onto the goods lift');
  yield* until(c, () => goodsY(c) < CELLAR * TILE && c.bottom < (CELLAR - 2) * TILE, 0, 900, 'the goods lift to pick us up');
  yield* until(c, () => goodsY(c) === HALL * TILE, 0, 600, 'the goods lift at the hall with the stone');
  yield* jump(c, 1, { steerUntil: 20.4 });           // over the stone (or onto it), short of the chute
  yield* go(c, 20.4);
  yield* until(c, () => stoneX(c) <= 16 * TILE, IN_LEFT, 300, 'the stone off the goods lift');
  // Phase 3: brake on, load the stone, board, and somebody upstairs lets go.
  yield* interact(c);                                 // brake on: Earth is standing on the lever
  yield* until(c, () => c.ent('brake').s.open === 0, 0, 120, 'the brake to close');
  yield* until(c, () => stoneX(c) <= 13 * TILE, IN_LEFT, 300, 'the stone onto the pit pan');
  yield* until(c, () => atHall(c), 0, 600, 'the riders pan home');
  yield* until(c, () => goodsY(c) === HALL * TILE, 0, 900, 'the goods lift at the hall to walk over');
  yield* go(c, 21.5);
  yield* jump(c, 1, { steerUntil: 23.5 });           // over the chute
  yield* go(c, 26);
  c.flag('earthAboard');
  yield* until(c, () => atLoft(c), 0, 900, 'the ride up');
  yield* go(c, 35);
};

// ---- Shortcuts that must fail -------------------------------------------------------------

/** Fire sets the brake from the hall at the start, so the others can cross the pit pan. */
function* fireBrakes(c) {
  yield* go(c, 23.45);
  yield* jump(c, -1, { steerUntil: 20.5 });          // over the chute (the goods lift is parked at the hall)
  yield* go(c, 17);
  yield* interact(c);                                 // brake on
  yield* until(c, () => c.ent('brake').s.open === 0, 0, 120, 'the brake to close');
  c.flag('braked');
}

// 1. Earth and Air share the stone's ride, Fire lets the brake go from the hall: on the rope
//    Earth 2 + Air 1/2 + the pan's own 1/2 is exactly the stone's 3, so nothing moves.
/** @type {import('../../kit.mjs').Script} */
const pairFire = function* (c) {
  yield* fireBrakes(c);
  yield* waitFlag(c, 'earthAboard');
  yield* interact(c);                                 // brake off, from the hall
  yield* wait(c, 900);
};
/** @type {import('../../kit.mjs').Script} */
const pairEarth = function* (c) {
  yield* waitFlag(c, 'braked');
  yield* go(c, 8);
  yield* until(c, () => stoneX(c) >= 12 * TILE, IN_RIGHT, 600, 'the stone onto the pit pan');
  yield* jump(c, 1, { steerUntil: 14.5 });           // over the stone
  yield* until(c, () => c.has('airOn'), 0, 900, 'Air aboard');
  yield* go(c, 21.5);
  yield* jump(c, 1, { steerUntil: 23.5 });           // over the chute
  yield* go(c, 27);
  c.flag('earthAboard');
  yield* until(c, () => atLoft(c), 0, 1200, 'Earth and Air to ride up together');
};
/** @type {import('../../kit.mjs').Script} */
const pairAir = function* (c) {
  yield* go(c, 26);
  c.flag('airOn');
  yield* until(c, () => atLoft(c), 0, 3000, 'Earth and Air to ride up together');
};

// 2. Earth loads the stone without setting the brake and runs for the pan: the rope goes the
//    moment the stone is on, and the pan leaves for the loft empty.
/** @type {import('../../kit.mjs').Script} */
const nobrakeEarth = function* (c) {
  yield* go(c, 8);
  yield* until(c, () => stoneX(c) >= 12 * TILE, IN_RIGHT, 600, 'the stone onto the pit pan');
  yield* wait(c, 30);
  yield* until(c, () => atHall(c), 0, 30, 'the pan still at home for Earth');
  yield* go(c, 26);
  yield* until(c, () => atLoft(c), 0, 900, 'the ride up');
};

// 3. Air climbs a tower of all three in pan B's alcove and jumps up the shaft for the loft.
function* climb(c, partner) {
  for (let t = 0; t < 4 || !c.me.grounded; t++) {
    const p = c.player(partner);
    const d = p.x + (partner === 'earth' ? 13 : 11) - c.cx;
    yield (t < 16 ? IN_JUMP : 0) | (Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT);
    if (t > 240) throw new Error(`${c.me.element} never came down onto ${partner}`);
  }
}
/** @type {import('../../kit.mjs').Script} */
const towerFire = function* (c) {
  yield* waitFlag(c, 'airAside');
  yield* fireBrakes(c);
  yield* waitFlag(c, 'base');
  yield* go(c, 21.5);
  yield* jump(c, 1, { steerUntil: 23.5 });           // over the chute
  yield* go(c, 24.3);
  yield* climb(c, 'earth');
  c.flag('middle');
  yield* wait(c, 900);
};
/** @type {import('../../kit.mjs').Script} */
const towerEarth = function* (c) {
  yield* waitFlag(c, 'braked');
  yield* go(c, 7.5);
  yield* jump(c, 1, { steerUntil: 10.5 });           // over the stone, onto the braked pan
  yield* go(c, 21.5);
  yield* jump(c, 1, { steerUntil: 23.5 });           // over the chute
  yield* go(c, 26);                                   // into the alcove, onto pan B
  c.flag('base');
  yield* wait(c, 1200);
};
/** @type {import('../../kit.mjs').Script} */
const towerAir = function* (c) {
  yield* go(c, 25);
  c.flag('airAside');
  yield* waitFlag(c, 'middle');
  yield* climb(c, 'fire');
  yield* jump(c, 0, { hold: 30 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= LOFT * TILE, IN_RIGHT, 120, 'Air to land on the loft');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'earth', 'air'],
      scripts: { fire, earth, air },
      shortcuts: [
        { name: 'Earth and Air share the stone\'s ride (Fire lets go from the hall)', scripts: { fire: pairFire, earth: pairEarth, air: pairAir }, maxTicks: 2400 },
        { name: 'Earth loads the stone without the brake and runs for the pan', scripts: { earth: nobrakeEarth }, maxTicks: 900 },
        { name: 'Air climbs a tower of all three in the alcove to reach the loft', scripts: { fire: towerFire, earth: towerEarth, air: towerAir }, maxTicks: 1500 },
      ],
    },
  ],
  roles: {
    'fire,earth,air': {
      fire: 'Rides the empty rope down to light the cellar torch that runs the goods lift, then rides up with Air on the stone.',
      earth: 'Loads the stone, fetches it back from the cellar on the goods lift, sets the brake, loads it again and rides.',
      air: 'Rides up with Fire, then spins the loft turbine that lets the brake go once Earth is aboard.',
    },
  },
};
