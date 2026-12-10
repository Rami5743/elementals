// Held Aloft: each player's steps (see docs/SOLUTIONS.md). The same steps record the replay and
// play as computer partners.
import { FOREVER, IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, goHome, leap, until, wait } from '../../kit.mjs';

const on = (c, id) => c.ent(id).s.on === 1;
const ptx = (c, el) => (c.player(el).x + 11) / TILE;
const pty = (c, el) => c.player(el).y / TILE;
const stoneX = (c) => c.ent('stone').s.x / TILE; // left edge, in tiles
const gemsOf = (c, el) => c.state.gems?.[el] ?? 0;
const stoneHome = (c) => stoneX(c) >= 28.8;
const upTop = (c, el) => pty(c, el) < 4; // in the loft (or riding into it)

// Into the updraft: stand in its column (it starts two rows up) and jump.
function* rideUp(c) {
  yield* go(c, 38);
  yield* until(c, () => c.me.y < 14 * TILE, IN_JUMP, 120, 'the updraft');
}

// On the loft's near bank: wait there until Water has frozen the moat.
const waitMoat = (x) => ({
  say: 'Waiting for Water to freeze the moat',
  done: (c) => c.tx < 29.5,
  *run(c) {
    yield* go(c, x);
    yield* until(c, () => on(c, 'moat'), 0, FOREVER, 'the moat to freeze');
    yield* until(c, () => c.tx < 29.5, IN_LEFT, 300, 'the far side of the moat');
  },
});
const othersOver = (c) => ['fire', 'earth', 'air'].every((el) => ptx(c, el) < 29.5 && pty(c, el) < 4);

// The gems: one each, a short detour off the route.

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Spinning the turbine for the wind',
    done: (c) => c.tx > 15,
    *run(c) {
      yield* go(c, 3);
      // keep the wind up until the lake is frozen and the others are through the gate
      yield* until(c, () => on(c, 'lake') && ptx(c, 'fire') > 16 && ptx(c, 'earth') > 16, 0, FOREVER, 'the others to get through');
      // then run for the gate before the turbine runs down
      yield* until(c, () => c.tx > 15, IN_RIGHT, 400, 'the gate');
    },
  },
  {
    say: 'Crossing the ice',
    done: (c) => c.tx > 24.5,
    *run(c) {
      yield* until(c, () => c.tx > 24.5, IN_RIGHT, 400, 'the far bank');
    },
  },
  {
    say: 'Waiting for Fire to light the way up',
    done: (c) => upTop(c, 'fire'),
    *run(c) {
      yield* go(c, 32);
      yield* until(c, () => upTop(c, 'fire'), 0, FOREVER, 'Fire to go up');
    },
  },
  {
    say: 'Carrying Earth up the updraft',
    done: (c) => c.bottom <= 4 * TILE && c.tx < 37.6,
    *run(c) {
      yield* go(c, 38);
      const earth = c.player('earth');
      yield* until(c, () => Math.abs(earth.y + 30 - c.me.y) < 3 && Math.abs(earth.x + 13 - c.cx) < 10, 0, FOREVER, 'Earth to climb on');
      yield* wait(c, 10);
      yield* until(c, () => c.me.y < 10 * TILE, IN_JUMP, 120, 'the updraft to take us');
      yield* until(c, () => ptx(c, 'earth') < 35.6 && pty(c, 'earth') < 4, 0, 600, 'Earth to step off');
      yield* until(c, () => c.tx < 37.6, IN_LEFT, 200, 'the loft');
      yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
    },
  },
  waitMoat(36),
  goHome(26),
];

/** @type {import('../../kit.mjs').Companion} */
const water = [
  {
    say: 'Riding the wind up to the freeze pad',
    done: (c) => ptx(c, 'air') > 15 && !on(c, 'gale'),
    *run(c) {
      yield* until(c, () => on(c, 'gale'), 0, FOREVER, 'the wind');
      yield* until(c, () => c.tx < 1.6, IN_LEFT, 300, 'the shaft');
      yield* until(c, () => ptx(c, 'air') > 15 && !on(c, 'gale'), 0, FOREVER, 'Air to get through and the wind to drop');
    },
  },
  {
    say: 'Following by my canal',
    done: (c) => c.tx > 24,
    *run(c) {
      yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
      yield* go(c, 8);
      yield* leap(c, 9.5);
      yield* leap(c, 12.5, 14);
      yield* until(c, () => c.tx > 24, IN_RIGHT, 400, 'the end of the canal');
    },
  },
  {
    say: 'Going up last, to the second pad',
    done: (c) => othersOver(c),
    *run(c) {
      yield* go(c, 30);
      yield* until(c, () => upTop(c, 'fire') && upTop(c, 'earth') && upTop(c, 'air') && c.player('air').grounded === 1, 0, FOREVER, 'the others to go up');
      yield* rideUp(c);
      yield* until(c, () => othersOver(c), 0, FOREVER, 'the others to cross the moat');
    },
  },
  {
    say: 'Following over my own water',
    done: (c) => c.tx < 29.5 && c.bottom <= 4 * TILE,
    *run(c) {
      yield* until(c, () => c.tx < 37.6, IN_LEFT, 200, 'the loft');
      yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
      yield* until(c, () => c.tx < 29.5, IN_LEFT, 300, 'the crawl');
    },
  },
  goHome(27),
];

/** @type {import('../../kit.mjs').Companion} */
const fire = [
  {
    say: 'Crossing the ice',
    done: (c) => c.tx > 25,
    *run(c) {
      yield* until(c, () => on(c, 'lake') && c.ent('gate').s.open >= 30, 0, FOREVER, 'the lake to freeze');
      yield* until(c, () => c.tx > 25, IN_RIGHT, 400, 'the far bank');
    },
  },
  {
    say: 'Waiting for the stone on the plate',
    done: (c) => on(c, 'updraft'),
    *run(c) {
      yield* go(c, 36);
      yield* until(c, () => on(c, 'updraft'), 0, FOREVER, 'the updraft');
    },
  },
  {
    say: 'Riding up past the torch',
    done: (c) => c.bottom <= 4 * TILE && c.tx < 37.6,
    *run(c) {
      yield* rideUp(c);
      yield* until(c, () => c.me.y < 2 * TILE, 0, 600, 'the top');
      yield* until(c, () => c.tx < 37.6, IN_LEFT, 200, 'the loft');
      yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
    },
  },
  waitMoat(34),
  goHome(24),
];

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Pushing the stone over the ice to the plate',
    done: (c) => stoneHome(c),
    *run(c) {
      yield* until(c, () => on(c, 'lake') && c.ent('gate').s.open >= 30 && ptx(c, 'fire') > 16, 0, FOREVER, 'the lake to freeze');
      yield* until(c, () => stoneHome(c), IN_RIGHT, 900, 'the stone to reach the plate');
    },
  },
  {
    say: 'Waiting for Air',
    done: (c) => upTop(c, 'fire'),
    *run(c) {
      yield* until(c, () => c.tx < 28.6, IN_LEFT, 100, 'stepping back');
      yield* until(c, () => upTop(c, 'fire'), 0, FOREVER, 'Fire to go up');
    },
  },
  {
    say: 'Riding up on Air',
    done: (c) => c.bottom <= 4 * TILE && c.tx < 37.6,
    *run(c) {
      yield* until(c, () => Math.abs(c.player('air').x + 10 - 38.5 * TILE) < 6 && c.player('air').grounded === 1, 0, FOREVER, 'Air at the updraft');
      yield* go(c, 37.2);
      yield* leap(c, 38.45);
      yield* until(c, () => c.me.y < 2 * TILE, 0, 600, 'the top');
      yield* until(c, () => c.tx < 37.4, IN_LEFT, 200, 'the loft');
      yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
    },
  },
  waitMoat(35),
  goHome(25),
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
      fire: 'Rides the updraft first and lights the torch in its shaft, which opens the hatch onto the loft.',
      water: 'Rides the wind to the freeze pad under the roof and holds the lake frozen, then follows by her own canal.',
      earth: 'Pushes the stone over the ice onto the plate that powers the updraft, then rides up on Air.',
      air: 'Spins the turbine that makes the wind, leaves it last and beats its run-down to the gate; then carries Earth up the updraft.',
    },
  },
};
