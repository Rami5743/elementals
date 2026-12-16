// Upswing: Earth + Fire. Plain scripts (docs/SOLUTIONS.md).
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, jump, drop, until, wait, waitFlag } from '../../kit.mjs';

const FOREVER = 1e9;
const ent = (c, id) => c.ent(id).s;
const stoneX = (c) => ent(c, 'stone').x / TILE; // left edge, in tiles
const stoneStill = (c) => Math.abs(ent(c, 'stone').vx) < 0.01 && Math.abs(ent(c, 'stone').vy) < 0.01;
const resting = (c) => ent(c, 'rest').on === 1 && stoneStill(c);
const left = (c) => c.me.x / TILE;

/** A hopping walk: jump whenever grounded, steer to tile x. */
function* bound(c, x, hold = 14, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 6 && c.me.grounded === 1) return;
    if (c.me.grounded === 1 && h <= 0) h = hold;
    yield (d > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(2)})`);
}
/** Jump up through the wooden ledge overhead and stand on it. */
function* upThrough(c, rowTop) {
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'ground');
  for (let t = 0; t < 16; t++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= rowTop * TILE + 1, 0, 120, 'landing on the ledge');
}
/** Drop through the wooden ledge underfoot. */
function* dropThrough(c) {
  const b = c.bottom;
  yield* until(c, () => c.bottom > b + 4, IN_DOWN, 30, 'dropping through');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // over the kerb into the shelf pocket, down the left bank, over the resting stone
  yield* go(c, 4);
  yield* jump(c, 1, { hold: 7, steerUntil: 6.4 });
  yield* go(c, 11.8);
  yield* bound(c, 14.7);
  // wind: push it back up the left bank into the pocket
  yield* until(c, () => stoneX(c) <= 7.5, IN_LEFT, 900, 'the stone up into the pocket');
  // over it by the ledge: up, left, down on its far side
  yield* upThrough(c, 14);
  yield* go(c, 6, { tol: 3 });
  yield* wait(c, 4);
  yield* drop(c);
  for (let t = 0; t < 120 && !(c.me.grounded === 1 && c.bottom >= 16 * TILE - 1); t++) yield 0;
  if (c.bottom < 16 * TILE - 1) throw new Error('pocket x=' + c.me.x + ' bottom=' + c.bottom + ' g=' + c.me.grounded + ' stone=' + JSON.stringify(c.ent('stone').def) + ' sx=' + ent(c, 'stone').x + ' sy=' + ent(c, 'stone').y);
  // let it go
  yield* until(c, () => stoneX(c) >= 9.1, IN_RIGHT, 300, 'the stone off the shelf');
  c.flag('released');
  // race the swing: up onto the walkway and through the fuse door to the key
  yield* upThrough(c, 14);
  // the gem hangs over the walkway: take it on the way, without losing the swing
  yield* go(c, 9, { tol: 5 });
  yield* jump(c, 1, { hold: 30, steerUntil: 10 });
  yield* go(c, 13, { tol: 4 });
  yield* until(c, () => ent(c, 'cell').open > 0, 0, 60, 'the cell to open');
  // wait for the stone to settle, then drop to the bottom on its left
  yield* until(c, () => resting(c), 0, 900, 'the stone to settle');
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 60, 'stepping off');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  // down on the right bank: hop back over the stone to its left
  yield* bound(c, 11.9);
  // hold it: push it a little way up the right bank and stand under it, so the doors stay open
  yield* until(c, () => stoneX(c) >= 14.5, IN_RIGHT, 300, 'the stone up the bank');
  c.flag('holding');
  yield* waitFlag(c, 'fire-through');
  // let it back down onto its plate: the gate opens
  yield* go(c, 11.6, { tol: 3 });
  yield* until(c, () => resting(c), 0, 600, 'the stone to settle on its plate');
  yield* waitFlag(c, 'fire-in-gate');
  // haul it up the right bank into Fire, who stands in the gateway
  yield* until(c, () => ent(c, 'stone').x + 30 >= c.player('fire').x - 1 && stoneX(c) > 17, IN_RIGHT, 1200, 'the stone up to Fire');
  c.flag('stone-at-fire');
  // keep pushing: the gate settles on the stone, then on Earth
  yield* until(c, () => stoneX(c) >= 24.95, IN_RIGHT, 900, 'the stone to the wall');
  c.flag('stone-at-wall');
  yield* until(c, () => c.has('fire-up'), 0, 600, 'Fire up');
  yield* jump(c, 1, { hold: 30, steerUntil: 25.4 });
  yield* jump(c, 1, { hold: 30, steerUntil: 27 });
  yield* go(c, 27);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* until(c, () => ent(c, 'cell').open >= 40, 0, FOREVER, 'the cell to open');
  // over the lava to the wicket, which is open only while the stone is off its plates
  yield* go(c, 27);
  yield* until(c, () => ent(c, 'wicket').open >= 40, 0, FOREVER, 'the wicket');
  yield* go(c, 25.5);
  c.flag('fire-through');
  yield* go(c, 20.6);
  yield* until(c, () => resting(c) && ent(c, 'gate').open >= 90, 0, 1500, 'the gate to open');
  yield* go(c, 19.75, { tol: 2 });
  c.flag('fire-in-gate');
  yield* waitFlag(c, 'stone-at-fire');
  // step out ahead of the stone: the gate drops onto it
  yield* go(c, 25, { tol: 4 }); // the gem by the wall
  yield* go(c, 21.5, { tol: 4 });
  // when it reaches him, hop up onto it and ride it to the wall
  yield* until(c, () => ent(c, 'stone').x + 30 >= c.me.x - 2, 0, 900, 'the stone to reach Fire');
  yield* jump(c, -1, { hold: 12, steerUntil: 21.2 });
  yield* waitFlag(c, 'stone-at-wall');
  yield* jump(c, 1, { hold: 30, steerUntil: 27 });
  c.flag('fire-up');
  yield* go(c, 28);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'earth'], scripts: { fire, earth } }],
  roles: {
    'earth,fire': {
      earth: 'Winds the stone, lets it go and races its swing through the walkway door to free Fire, then hauls the stone up through the gate Fire holds.',
      fire: 'Crosses the lava out of his cell, stands in the gateway so the gate drops onto him instead of shutting, and hands it over to the stone.',
    },
  },
};
