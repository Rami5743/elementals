import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, leap, until, wait, waitFlag, climbOnto } from '../../kit.mjs';

const d = (c, id) => c.ent(id).s.d;          // seesaw tip: 0 level, <0 left half up
const stoneX = (c) => c.ent('stone').s.x / TILE;

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // Gate A: the stone on the far pan weighs 3. Earth (2) needs Air (1) on the near pan with him.
  yield* go(c, 8);
  yield* leap(c, 9);                                   // up onto the raised near end of the pan
  c.flag('earthOnPan');
  yield* until(c, () => d(c, 'gateA') === 0, 0, 900, 'gate A to level with Air aboard');
  yield* go(c, 12, { noHop: true });                   // the roof scrapes Air off; she stays on the pan
  yield* go(c, 14.5, { noHop: true });
  // the toll: push the stone off the far end of its pan
  yield* until(c, () => stoneX(c) > 18.2, IN_RIGHT, 900, 'stone pushed onto the slope');
  yield* go(c, 17.5);                                  // off toll A: Air's gate is free now
  c.flag('tollAClear');
  yield* until(c, () => stoneX(c) >= 20 && Math.abs(c.ent('stone').s.vx ?? 0) < 0.01, 0, 900, 'stone to settle on toll B');
  yield* go(c, 21);
  yield* leap(c, 23);                                  // up onto the step beside gate B
  yield* go(c, 24, { noHop: true });                   // onto the raised near end of gate B
  c.flag('earthAtB');
  yield* until(c, () => d(c, 'gateB') === 0, 0, 2400, 'gate B to level with Air on its far end');
  yield* go(c, 26, { noHop: true });
  c.flag('earthInCrawlB');
  yield* until(c, () => c.has('airLeftB'), 0, 600, 'Air off the far end');
  yield* go(c, 30);
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 6);
  yield* waitFlag(c, 'earthOnPan');
  yield* climbOnto(c, 'earth');
  yield* until(c, () => c.player('earth').x / TILE > 10.5, 0, 900, 'Earth into the crawl');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Air landing on the pan');
  yield* waitFlag(c, 'tollAClear');
  yield* go(c, 18);
  yield* go(c, 19);
  yield* until(c, () => c.me.y < 5.6 * TILE, 0, 600, 'the breeze to lift Air to the corridor');
  yield* go(c, 27);
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 13 * TILE, 0, 600, 'Air landing on gate B');
  yield* waitFlag(c, 'earthInCrawlB');
  yield* go(c, 28.5);
  c.flag('airLeftB');
  yield* go(c, 34);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['earth', 'air'], scripts: { earth, air } }],
  roles: { 'earth,air': { earth: 'Moves the stone from the first toll pan to the second.', air: 'Makes up the weight Earth lacks: on his head at the first gate, at the far end of the second.' } },
};
