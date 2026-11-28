// Porter: Fire + Air. Nobody can push the stone; it rolls downhill, and Air carries it.
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_INTERACT, TILE, go, jump, until, wait, waitFlag, interact } from '../../kit.mjs';

const stone = (c) => c.ent('stone').s;
const onAir = (c) => {
  const s = stone(c), a = c.player('air');
  return s.y + 32 <= a.y + 6 && s.y + 32 >= a.y - 8 && Math.abs(s.x + 16 - (a.x + 10)) < 30;
};

// Drop into the mist pocket at the foot of the slope and wait there for the stone.
function* intoPocket(c) {
  yield* go(c, 14.4);
  yield* until(c, () => c.me.grounded === 0, IN_LEFT, 60, 'step off the hall');
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 120, 'fall into the pocket');
  if (c.tx < 12.9) throw new Error(`air missed the pocket (at ${c.tx.toFixed(2)})`);
  yield* wait(c, 4);
}
// Air is in the pocket and the stone is resting against it: jump straight up and out with it.
function* jumpOutRight(c) {
  yield* wait(c, 6);
  for (let t = 0; t < 22; t++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 200, 'land on the hall');
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* intoPocket(c);
  yield* until(c, () => stone(c).x > 11.5 * TILE && Math.abs(stone(c).vx) < 0.1 && Math.abs(stone(c).vy) < 0.1, 0, 300, 'the stone to come');
  yield* jumpOutRight(c);
  yield* wait(c, 30);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* wait(c, 10);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    { elements: ['fire', 'air'], scripts: { fire, air }, shortcuts: [] },
  ],
  roles: {
    'fire,air': {
      fire: 'The brake: stands on the slope so the stone stops on the fan\'s plate, and steps out of its way when Air is ready.',
      air: 'The porter: catches the stone at the foot of the slope, carries it up, and rides the fan to the stair gate.',
    },
  },
};
