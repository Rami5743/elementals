// Brim: solution scripts. One generator per player, one yield per tick.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, interact, wait, waitFlag } from '../../kit.mjs';

const LOFT = 3, HALL = 11, CELLAR = 20, BHOME = HALL + 1;
const ropeB = (c) => c.ent('rope').s.y;                       // the riders' pan, px
const atLoft = (c) => ropeB(c) <= LOFT * TILE;
const atHome = (c) => ropeB(c) >= BHOME * TILE - 2;          // pan B home in its alcove
const goodsY = (c) => c.ent('goods').s.y;
const stoneX = (c) => c.ent('stone').s.x;

// Push the stone right until its x reaches `x` px: walk while far, then single taps.
function* nudge(c, x) {
  yield* until(c, () => stoneX(c) >= x - 6, IN_RIGHT, 600, 'the stone towards pan A');
  for (let t = 0; stoneX(c) < x; t++) {
    yield t % 4 === 0 ? IN_RIGHT : 0;
    if (t > 400) throw new Error('could not nudge the stone onto pan A');
  }
  yield* wait(c, 4);
}

// From beside the goods lift in the cellar (x13.6): wait for it to arrive afresh, board, ride up.
function* rideGoodsUp(c) {
  yield* until(c, () => goodsY(c) !== CELLAR * TILE, 0, 600, 'the goods lift to leave the cellar');
  yield* until(c, () => goodsY(c) === CELLAR * TILE, 0, 900, 'the goods lift down at the cellar');
  yield* go(c, 15.5);
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= HALL * TILE, 0, 900, 'the goods lift up to the hall');
}

// Air: rides up first on Earth's weight, then lets the brake go from the loft.
/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 28);                                   // under the gem
  yield* jump(c, 0, { hold: 20 });                    // up through it
  yield* go(c, 24);                                   // down into the alcove, onto pan B
  c.flag('airOn');
  yield* until(c, () => atLoft(c), 0, 1500, 'the pan to reach the loft');
  yield* go(c, 27);                                   // off at once
  c.flag('airUp');
  yield* waitFlag(c, 'earthAboard');
  yield* go(c, 29);                                   // spin the turbine: the brake lets go
  yield* go(c, 33);                                   // home
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // Phase 1: Earth is the counterweight. Air rides up, Earth sinks to the cellar.
  yield* waitFlag(c, 'airOn');
  yield* go(c, 3.5);
  yield* jump(c, 1, { steerUntil: 8.9 });            // over the stone, onto pan A
  yield* go(c, 8.5);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= CELLAR * TILE, 0, 900, 'the ride down to the cellar');
  yield* waitFlag(c, 'airUp');
  // Phase 2: back up on the goods lift.
  yield* go(c, 12);                                   // the gem
  yield* go(c, 13.6);
  yield* rideGoodsUp(c);
  yield* go(c, 11);
  // Phase 3: brake on first, then load, board, and Air lets go.
  yield* interact(c);                                 // brake on
  yield* until(c, () => c.ent('brake').s.open === 0, 0, 120, 'the brake to close');
  yield* go(c, 6.5);
  yield* jump(c, -1, { steerUntil: 3.5 });           // back over the stone
  yield* go(c, 3.5);
  yield* nudge(c, 8.3 * TILE);                        // the stone squarely onto pan A
  yield* jump(c, 1, { steerUntil: 11.5 });           // over the stone on the braked pan
  yield* go(c, 13.6);
  yield* until(c, () => goodsY(c) === HALL * TILE, 0, 900, 'the goods lift at the hall to walk over');
  yield* go(c, 15.8);                                 // onto the goods lift, parked at the hall
  yield* jump(c, 1, { steerUntil: 19 });           // over the bump the stone can never pass
  yield* go(c, 24);                                   // into the alcove, onto pan B
  c.flag('earthAboard');
  yield* until(c, () => atLoft(c), 0, 1200, 'the ride up');
  yield* go(c, 31);
};

// ---- Shortcuts that must fail -------------------------------------------------------------

// From the start, reach the brake lever: Earth cannot jump pan A's two tiles under the hall's low
// roof, so it rides pan A down (nobody on pan B) and comes back up on the goods lift.
function* toLever(c) {
  yield* go(c, 3.5);
  yield* jump(c, 1, { steerUntil: 8.9 });
  yield* go(c, 8.5);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= CELLAR * TILE, 0, 900, 'the ride down to the cellar');
  yield* go(c, 13.6);
  yield* rideGoodsUp(c);
  yield* until(c, () => atHome(c), 0, 900, 'pan B home again');
  yield* go(c, 11);
}

// 1. Earth loads the stone without setting the brake and runs for pan B: the rope goes the
//    moment the stone is on, and pan B leaves for the loft empty.
/** @type {import('../../kit.mjs').Script} */
const nobrakeEarth = function* (c) {
  yield* go(c, 3.5);
  yield* until(c, () => stoneX(c) >= 8.3 * TILE, IN_RIGHT, 600, 'the stone onto pan A');
  yield* jump(c, 1, { steerUntil: 11.5 });
  yield* go(c, 13.6);
  yield* until(c, () => goodsY(c) === HALL * TILE, 0, 900, 'the goods lift at the hall to walk over');
  yield* go(c, 15.8);                                 // onto the goods lift, parked at the hall
  yield* jump(c, 1, { steerUntil: 19 });
  yield* go(c, 23);
  yield* until(c, () => atHome(c), 0, 60, 'pan B still at home for Earth');
  yield* go(c, 24);
  yield* until(c, () => atLoft(c), 0, 900, 'the ride up');
};

// 2. Earth goes first: it brakes, loads and boards, and Air lets the brake go from the hall
//    lever. Earth rises, and Air is left downstairs with no way up: the stone is spent.
/** @type {import('../../kit.mjs').Script} */
const firstEarth = function* (c) {
  yield* toLever(c);
  yield* interact(c);                                 // brake on
  yield* until(c, () => c.ent('brake').s.open === 0, 0, 120, 'the brake to close');
  yield* go(c, 6.5);
  yield* jump(c, -1, { steerUntil: 3.5 });
  yield* go(c, 3.5);
  yield* nudge(c, 8.3 * TILE);
  yield* jump(c, 1, { steerUntil: 11.5 });
  yield* go(c, 13.6);
  yield* until(c, () => goodsY(c) === HALL * TILE, 0, 900, 'the goods lift at the hall to walk over');
  yield* go(c, 15.8);                                 // onto the goods lift, parked at the hall
  yield* jump(c, 1, { steerUntil: 19 });
  yield* go(c, 24);
  c.flag('earthAboard');
  yield* until(c, () => atLoft(c), 0, 1200, 'the ride up');
  yield* go(c, 31);
};
/** @type {import('../../kit.mjs').Script} */
const firstAir = function* (c) {
  yield* waitFlag(c, 'earthAboard');
  yield* go(c, 25.6);
  yield* jump(c, -1, { steerUntil: 22.4 });          // over the alcove with Earth in it
  yield* go(c, 18.5);
  yield* until(c, () => goodsY(c) === HALL * TILE, 0, 900, 'the goods lift at the hall to land on');
  yield* jump(c, -1, { steerUntil: 15.5 });          // back over the bump, onto the goods lift
  yield* go(c, 13.6);
  yield* until(c, () => goodsY(c) === HALL * TILE, 0, 900, 'the goods lift at the hall to walk over');
  yield* go(c, 11);
  yield* interact(c);                                 // brake off, from the hall: Earth rises
  yield* until(c, () => atLoft(c), 0, 900, 'Earth to arrive');
  yield* go(c, 15.8);                                 // onto the goods lift, parked at the hall
  yield* jump(c, 1, { steerUntil: 19 });
  yield* go(c, 24);                                   // the alcove, pan B gone: try the tube
  for (let i = 0; i < 6; i++) { yield* jump(c, 0, { hold: 30 }); yield* wait(c, 5); }
  yield* until(c, () => c.bottom <= LOFT * TILE, 0, 60, 'Air to reach the loft');
};

// 3. Air boosts off Earth's head up pan B's tube (best timing found by a sweep): its feet stop
//    about two tiles short of the loft floor.
/** @type {import('../../kit.mjs').Script} */
const boostEarth = function* (c) {
  yield* go(c, 13.6);
  yield* until(c, () => goodsY(c) === HALL * TILE, 0, 900, 'the goods lift at the hall to walk over');
  yield* go(c, 15.8);                                 // onto the goods lift, parked at the hall
  yield* jump(c, 1, { steerUntil: 19 });
  yield* go(c, 24);                                   // into the alcove, onto pan B
  c.flag('base');
  yield* waitFlag(c, 'onHead');
  yield* wait(c, 20);
  c.flag('go');
  yield* jump(c, 0, { hold: 30 });
  yield* wait(c, 600);
};
/** @type {import('../../kit.mjs').Script} */
const boostAir = function* (c) {
  yield* waitFlag(c, 'base');
  yield* go(c, 25.5);
  for (let t = 0; t < 200 && !(c.me.grounded && c.bottom <= c.player('earth').y + 1); t++) {
    const d = c.player('earth').x + 13 - c.cx;
    yield (t < 16 ? IN_JUMP : 0) | (Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT);
  }
  c.flag('onHead');
  yield* waitFlag(c, 'go');
  yield* wait(c, 13);
  yield* jump(c, 0, { hold: 30 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= LOFT * TILE, IN_RIGHT, 120, 'Air to land on the loft');
};

// 4. The stone pushed east, towards pan B's alcove (where it would be lost for good) or under
//    the tube: the bump in the hall floor stops it.
/** @type {import('../../kit.mjs').Script} */
const eastEarth = function* (c) {
  yield* toLever(c);
  yield* interact(c);                                 // brake on, so the stone crosses pan A
  yield* until(c, () => c.ent('brake').s.open === 0, 0, 120, 'the brake to close');
  yield* go(c, 6.5);
  yield* jump(c, -1, { steerUntil: 3.5 });
  yield* go(c, 3.5);
  yield* until(c, () => stoneX(c) >= 13.5 * TILE, IN_RIGHT, 900, 'the stone up to the goods lift');
  yield* until(c, () => goodsY(c) !== HALL * TILE, 0, 900, 'the goods lift to leave the hall');
  yield* until(c, () => goodsY(c) === HALL * TILE, 0, 900, 'the goods lift back at the hall');
  yield* until(c, () => stoneX(c) >= 20 * TILE, IN_RIGHT, 300, 'the stone past the bump');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['earth', 'air'],
      scripts: { earth, air },
      shortcuts: [
        { name: 'Earth loads the stone without the brake and runs for pan B', scripts: { earth: nobrakeEarth }, maxTicks: 1500 },
        { name: 'Earth goes first and Air lets the brake go from the hall lever', scripts: { earth: firstEarth, air: firstAir } },
        { name: 'Air boosts off Earth\'s head up pan B\'s tube', scripts: { earth: boostEarth, air: boostAir }, maxTicks: 1500 },
        { name: 'the stone is pushed east towards pan B\'s alcove', scripts: { earth: eastEarth } },
      ],
    },
  ],
  roles: {
    'earth,air': {
      earth: 'Is the counterweight that sends Air up, climbs back from the cellar, sets the brake, loads the stone and rides.',
      air: 'Rides up first on Earth\'s weight, then spins the loft turbine that lets the brake go once Earth is aboard.',
    },
  },
};
