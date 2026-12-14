// Catch Basin: solution scripts. `node kit.mjs check catch_basin` plays them.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const ent = (c, id) => c.ent(id);
const sx = (c, id) => c.ent(id).s.x / TILE;           // a stone's left edge, in tiles
const sy = (c, id) => c.ent(id).s.y / TILE;
export const P = (c, el) => c.player(el);
export const gateOpen = (c, id) => c.ent(id).s.open >= 90;
const floating = (c, id) => sy(c, id) > 12.5 && sy(c, id) < 13.5;   // resting on a pool
const parked = (c, id) => {                          // on a pool and no longer moving
  const s = c.ent(id).s;
  return floating(c, id) && Math.abs(s.vx || 0) < 0.01;
};

// hop-walk: walk to tile x, jumping whenever grounded (gets over a stone or a partner)
export function* bound(c, x, hold = 14, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 8 && c.me.grounded === 1) return;
    if (c.me.grounded === 1) h = hold;
    yield (d > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
}

// push a stone by walking into it until it is past tile edge x (guarding on the stone, which leaves)
function* shove(c, id, dir, max = 600) {
  yield* until(c, () => sy(c, id) > 7.4, dir < 0 ? IN_LEFT : IN_RIGHT, max, `${id} over the edge`);
}

// The pools: left one x=6 (post) .. x=9, lip x=10; right one mirrored (post x=33, lip x=29).
// dir -1 = left pool, outward is left; dir 1 = right pool, outward is right.
const lip = (dir) => (dir < 0 ? 10 : 29), post = (dir) => (dir < 0 ? 6 : 33);
// from the lip, over the gap onto the two stones, then over the post onto the outer floor
export function* crossOut(c, dir) {
  yield* go(c, lip(dir));
  yield* jump(c, dir, { hold: 12, steerUntil: lip(dir) + dir * 2 });
  yield* go(c, post(dir) - dir);
  yield* jump(c, dir, { hold: 16, steerUntil: post(dir) + dir * 1.6 });
}
// from the post, up onto the stones, then over the gap up to the lip
export function* crossIn(c, dir) {
  yield* jump(c, -dir, { hold: 12, steerUntil: post(dir) - dir * 1.4 });
  yield* go(c, lip(dir) + dir * 2);
  yield* jump(c, -dir, { hold: 16, steerUntil: lip(dir) });
}

// --- Air: works the turbine that opens both gates
function* touchTurbine(c) {
  yield* go(c, 19);
  yield* jump(c, 0);
}
function* holdGates(c, until_) {
  yield* go(c, 19);
  for (let t = 0; t < 6000 && !until_(); t++) {
    if (c.me.grounded === 1) yield* jump(c, 0);
    else yield 0;
  }
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // left side: wait for Fire on his post, then open the gates for Earth
  yield* until(c, () => c.has('fireReady') && c.has('earthL'), 0, 3000, 'Fire and Earth ready');
  yield* holdGates(c, () => c.has('leftDone'));
  yield* until(c, () => c.has('waterReady') && c.has('earthR'), 0, 3000, 'Water and Earth ready');
  yield* holdGates(c, () => c.has('rightDone'));
  // the crossing: hold the gates while the others go through them
  yield* holdGates(c, () => c.has('fireOut') && c.has('waterOut') && c.has('earthOut'));
  yield* jump(c, 0);
  yield* go(c, 29);                                   // through gate R and down the flank to the lip
  yield* crossOut(c, 1);
  yield* go(c, 38);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  c.flag('earthL');
  yield* until(c, () => gateOpen(c, 'gateL'), 0, 3000, 'gate L');
  yield* shove(c, 'stoneA', -1);
  yield* bound(c, 19);
  yield* shove(c, 'stoneB', -1);
  yield* until(c, () => parked(c, 'stoneA') && parked(c, 'stoneB'), 0, 600, 'both stones in pool L');
  c.flag('leftDone');
  yield* bound(c, 22);
  c.flag('earthR');
  yield* until(c, () => gateOpen(c, 'gateR'), 0, 3000, 'gate R');
  yield* shove(c, 'stoneD', 1);
  yield* bound(c, 20);
  yield* shove(c, 'stoneC', 1);
  yield* until(c, () => parked(c, 'stoneC') && parked(c, 'stoneD'), 0, 600, 'both stones in pool W');
  c.flag('rightDone');
  // home: down the left flank, over island L
  yield* until(c, () => gateOpen(c, 'gateL'), 0, 3000, 'gate L for Earth');
  yield* go(c, 13);
  c.flag('earthOut');
  yield* go(c, 10);
  yield* crossOut(c, -1);
  yield* go(c, 1);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 6);                                    // drop onto the lava post
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Fire lands');
  c.flag('fireReady');
  yield* waitFlag(c, 'leftDone');
  yield* crossIn(c, -1);                              // over island L up to the lip
  yield* until(c, () => gateOpen(c, 'gateL') && c.has('rightDone'), 0, 3000, 'gate L for Fire');
  yield* go(c, 16);
  c.flag('fireOut');
  yield* bound(c, 25);
  yield* go(c, 29);
  yield* crossOut(c, 1);                              // over island W to the outer floor
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 33);                                   // drop onto the water post
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Water lands');
  c.flag('waterReady');
  yield* waitFlag(c, 'rightDone');
  yield* crossIn(c, 1);                               // over island W up to the lip
  yield* until(c, () => gateOpen(c, 'gateR'), 0, 3000, 'gate R for Water');
  yield* go(c, 23);
  c.flag('waterOut');
  yield* bound(c, 14);
  yield* go(c, 10);
  yield* crossOut(c, -1);                             // over island L to the outer floor
  yield* go(c, 2);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'water', 'earth', 'air'], scripts: { fire, water, earth, air } }],
  roles: {
    'fire,water,earth,air': {
      fire: 'Stands in his lava so the left stones stop as islands for Water; crosses on her islands.',
      water: 'Stands in her water so the right stones stop as islands for Fire; crosses on his islands.',
      earth: 'The only one who can push the stones off the hill, two per gate window.',
      air: 'Opens both gates with the turbine on the hilltop.',
    },
  },
};
