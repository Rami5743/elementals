import { IN_RIGHT, IN_JUMP, TILE, go, jump, leap, until, waitFlag, climbOnto } from '../../kit.mjs';

const d = (c, id) => c.ent(id).s.d;          // seesaw tip: 0 = level
const stoneX = (c) => c.ent('stone').s.x / TILE;
const px = (c, el) => c.player(el).x / TILE;

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 1);                                     // gem: a jump into the corner of the start room
  yield* jump(c, 0);
  // Gate A: the stone on the far pan weighs 3. Earth (2) needs Air (1) on the near pan with him.
  yield* go(c, 8);
  yield* leap(c, 9);                                   // up onto the raised near end of the pan
  c.flag('earthOnPan');
  yield* until(c, () => d(c, 'gateA') === 0, 0, 900, 'gate A to level with Air aboard');
  yield* go(c, 12, { noHop: true });                   // the roof scrapes Air off; she stays on the pan
  yield* go(c, 14.5, { noHop: true });
  // The toll has to come off, and it is wanted at gate B: push it down the slope.
  yield* until(c, () => stoneX(c) > 18.2, IN_RIGHT, 900, 'stone pushed onto the slope');
  yield* go(c, 17.5);                                  // off toll A: Air's gate is free now
  c.flag('tollAClear');
  // The breeze Air needs blows only while something heavy is on toll A: back onto it once she is past.
  yield* until(c, () => px(c, 'air') > 17.6, 0, 1200, 'Air through gate A and off toll A');
  yield* leap(c, 15);
  c.flag('breezeOn');
  yield* until(c, () => c.player('air').y < 3.6 * TILE && px(c, 'air') > 20.5, 0, 900, 'Air along the corridor');
  yield* go(c, 17.5);
  yield* until(c, () => stoneX(c) >= 20 && Math.abs(c.ent('stone').s.vx ?? 0) < 0.01, 0, 900, 'stone to settle on toll B');
  // Gate B: the stone is now its toll (and the key that opens its crawl). Earth needs Air at the far end.
  yield* go(c, 21);
  yield* leap(c, 23);                                  // up onto the step beside gate B
  yield* go(c, 24, { noHop: true });                   // onto the raised near end of gate B
  c.flag('earthAtB');
  yield* until(c, () => d(c, 'gateB') === 0, 0, 2400, 'gate B to level with Air on its far end');
  yield* go(c, 26, { noHop: true });
  c.flag('earthInCrawlB');
  yield* until(c, () => c.has('airLeftB'), 0, 600, 'Air off the far end');
  yield* go(c, 28, { noHop: true });
  // Gate C: two crates weigh what Earth weighs, so he walks into Air's cell first and holds the far end.
  yield* go(c, 29.4);
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 18 * TILE, 0, 200, 'Earth down in the hall');
  yield* leap(c, 30);
  yield* leap(c, 31);
  yield* go(c, 34);
  yield* until(c, () => d(c, 'gateC') === 0, 0, 300, 'gate C to level under Earth');
  yield* go(c, 36, { noHop: true });
  c.flag('earthAtFarC');
  yield* until(c, () => px(c, 'air') > 34.8, 0, 2400, 'Air into crawl C');
  yield* go(c, 38);                                    // step off into the corner of her cell
  yield* until(c, () => c.has('airHome'), 0, 900, 'Air in her door');
  yield* leap(c, 36);                                  // hop back over her onto the pan
  yield* until(c, () => d(c, 'gateC') === 0, 0, 300, 'gate C to level under Earth again');
  yield* go(c, 34, { noHop: true });
  yield* leap(c, 33);
  yield* go(c, 32);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 6);
  yield* waitFlag(c, 'earthOnPan');
  yield* climbOnto(c, 'earth');
  yield* until(c, () => px(c, 'earth') > 10.5, 0, 900, 'Earth into the crawl');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Air landing on the pan');
  yield* go(c, 3);                                     // gem: high over the start room, while Earth works
  yield* jump(c, 0);
  yield* waitFlag(c, 'tollAClear');
  yield* go(c, 18);
  yield* waitFlag(c, 'breezeOn');
  yield* until(c, () => c.ent('breezeM').s.on === 1, 0, 300, 'the breeze to start');
  yield* go(c, 19);
  yield* until(c, () => c.me.y < 3.6 * TILE, 0, 600, 'the breeze to lift Air to the corridor');
  yield* go(c, 22);
  // off the end of the corridor and glide over the gap to the column above gate B
  yield* until(c, () => c.me.grounded === 1 && c.tx > 23.5, IN_RIGHT | IN_JUMP, 600, 'the glide over the gap');
  yield* go(c, 27);
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 13 * TILE, 0, 600, 'Air landing on gate B');
  yield* waitFlag(c, 'earthInCrawlB');
  yield* go(c, 28.5);
  c.flag('airLeftB');
  yield* go(c, 33);
  yield* waitFlag(c, 'earthAtFarC');
  yield* go(c, 34);
  yield* go(c, 35, { noHop: true });
  yield* until(c, () => px(c, 'earth') > 37.5, 0, 600, 'Earth off the far end');
  yield* go(c, 37, { noHop: true });
  c.flag('airHome');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['earth', 'air'], scripts: { earth, air } }],
  roles: { 'earth,air': { earth: 'Moves the stone from the first toll pan to the second, and holds the far end of the last gate for Air.', air: 'Makes up the weight Earth lacks: on his head at the first gate, at the far end of the second, which only her breezes reach.' } },
};
