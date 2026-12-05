// Return Fare: Air ferries one passenger at a time over the chasm and has to be sent home.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait, waitFlag, climbOnto, drop, jump, leap } from '../../kit.mjs';


/** Air: walk off the lip with whoever is on its head and glide into the landing box. */
function* ferry(c) {
  yield* until(c, () => c.me.grounded !== 1, IN_RIGHT, 400, 'air to leave the lip');
  yield* until(c, () => c.me.grounded === 1 || c.tx > 26.2, IN_RIGHT | IN_JUMP, 600, 'air to reach the far wall');
  // against the wall: stop gliding and drop straight onto the ice
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 300, 'air to land in the box');
}

/** Ride along on Air's head without pressing anything until Air has landed. */
function* ride(c) {
  yield* until(c, () => c.player('air').grounded !== 1, 0, 1200, 'the take-off');
  yield* until(c, () => c.player('air').grounded === 1 && c.me.grounded === 1, 0, 600, 'the landing');
}

const fire = function* (c) {
  // first, bring Air home: the breeze blows while Fire stands in a lava trench, this one included
  yield* go(c, 3);
  yield* waitFlag(c, 'air-home');
  yield* waitFlag(c, 'water-on-pad');
  yield* climbOnto(c, 'air');
  c.flag('fire-aboard');
  yield* ride(c);
  // Air backs away from the wall; Fire steps off its head, through the tunnel, into the lava trench
  yield* waitFlag(c, 'air-backed');
  yield* go(c, 33.5, { noHop: true });
  c.flag('fire-waits-for-ladder');
  // the ferry is a ladder too, but only until it goes home: up off Air's head for the gem
  yield* waitFlag(c, 'air-ladder');
  yield* leap(c, c.player('air').x / TILE + 10 / TILE - 0.5);
  yield* until(c, () => c.me.grounded === 1, 0, 30, 'fire on air');
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'fire to land');
  yield* go(c, 37, { noHop: true });
  c.flag('fire-in-trench');
  yield* until(c, () => c.player('air').y < 3 * TILE && c.player('air').grounded === 1, 0, 1200, 'air on the walkway');
  yield* go(c, 34, { noHop: true });
  c.flag('fire-home');
};

const water = function* (c) {
  yield* go(c, 1);
  c.flag('water-on-pad');
  // once Fire and Air are off the ice she is free: down her stair into the lake for the gem
  yield* waitFlag(c, 'fire-in-trench');
  yield* go(c, 2);
  for (let i = 0; i < 6; i++) yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE, 0, 120, 'water in the lake');
  yield* go(c, 17);
  yield* go(c, 2);
  for (let i = 0; i < 6; i++) {
    yield* jump(c, 0, { hold: 14 });
    yield* until(c, () => c.me.grounded === 1, 0, 60, 'water on the ledge');
  }
  // back on the pad: the ice has thawed and has to be made again before the last flight
  yield* go(c, 1);
  yield* waitFlag(c, 'air-home-again');
  // the last flight: the ice lasts six seconds after she steps off; hop the empty lava trench on the way
  yield* go(c, 2.2);
  yield* leap(c, 4.3);
  yield* climbOnto(c, 'air');
  c.flag('water-aboard');
  yield* ride(c);
  // Air ducks into the tunnel and leaves her on the pool, which is her own water whether it thaws or not
  yield* until(c, () => c.player('air').inDoor === 1, 0, 600, 'air home');
  yield* go(c, 29);
};

/** Air: up the breeze (Fire has to be in a trench), along the mist walkway, down onto the plateau. */
function* homeward(c, gem = false) {
  yield* until(c, () => c.ent('breeze').s.on === 1, 0, 1200, 'the breeze');
  yield* go(c, 35.5, { noHop: true });
  yield* until(c, () => c.bottom <= 2 * TILE - 2, 0, 600, 'the breeze to lift air');
  if (gem) {
    // out of the top of the breeze into the corner for the gem, and glide back into the column
    yield* until(c, () => c.ent('gem_air').s.gone === 1, IN_RIGHT | IN_JUMP, 120, 'the air gem');
    yield* until(c, () => c.tx < 36, IN_LEFT | IN_JUMP, 120, 'air back into the breeze');
    yield* until(c, () => c.bottom <= 2 * TILE - 2, 0, 600, 'the breeze to lift air again');
  }
  yield* until(c, () => c.tx < 33.5 && c.me.grounded === 1, IN_LEFT, 600, 'air onto the walkway');
  c.flag('air-on-walkway');
  yield* until(c, () => c.tx < 7.6, IN_LEFT, 900, 'air back over the plateau');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 9 * TILE, 0, 300, 'air to drop to the plateau');
  yield* go(c, 6);
}

const air = function* (c) {
  yield* homeward(c, true);
  c.flag('air-home');
  yield* waitFlag(c, 'fire-aboard');
  yield* ferry(c);
  yield* go(c, 24, { noHop: true });
  c.flag('air-backed');
  yield* waitFlag(c, 'fire-waits-for-ladder');
  yield* go(c, 32.3, { noHop: true });
  c.flag('air-ladder');
  yield* waitFlag(c, 'fire-in-trench');
  yield* homeward(c);
  c.flag('air-home-again');
  yield* waitFlag(c, 'water-aboard');
  yield* ferry(c);
  // straight off the ice before it thaws: the tunnel scrapes Water off onto the pool
  yield* go(c, 32, { noHop: true });
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'air'],
      scripts: { fire, water, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,air': {
      fire: 'Crosses first, then stands in the lava trench so the breeze can send Air home.',
      water: 'Holds the ice on the landing from the near cliff, then makes the last flight before it thaws.',
      air: 'The only ferry: glides each passenger over, rides the breeze back for the next.',
    },
  },
};
