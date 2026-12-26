import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, wait } from '../../kit.mjs';
const fire = function* (c) { yield* wait(c, 3000); };
const earth = function* (c) {
  yield* until(c, () => c.tx >= 14, IN_RIGHT, 900, 'push east');   // push 3 tiles then stop
  yield* wait(c, 60);
  yield* until(c, () => c.tx >= 29.2, IN_RIGHT, 900, 'push to end');
  yield* wait(c, 5);
  yield* until(c, () => c.tx <= 26, IN_LEFT, 900, 'back off');
  yield* wait(c, 120);
};
export const solutions = { sets: [{ elements: ['fire', 'earth'], scripts: { fire, earth } }] };
