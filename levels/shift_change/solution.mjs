// Shift Change: every gate is kept from the bottom of a pit three tiles deep, and a keeper climbs
// out only over whoever (or whatever) drops in to take their place.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, runJump, until, climbOnto, gone, steerTo } from '../../kit.mjs';

const FLOOR = 17; // the halls' floor row

/** A hopping walk: jumps whenever grounded, so it clears steps, the stone and partners. */
function* bound(c, x, hold = 14, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 8 && c.me.grounded === 1) return;
    if (c.me.grounded === 1 && h <= 0) h = hold;
    yield (d > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
    if (h < -2) h = 0;
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
}

/** Jump the two-tile water pit eastwards, from the floor tile at 24 to the floor at 27+. */
function* overPit(c) {
  yield* go(c, 23, { tol: 4 });
  yield* runJump(c, 23, 24.3, 27.6);
  if (c.tx < 27) throw new Error(`${c.me.element} fell short of the pit's far side (at ${c.tx.toFixed(2)})`);
}

/** Hop straight up beside a partner in the pit and come down on their head. */
function* upOnto(c, el) {
  const p = () => c.player(el);
  for (let t = 0; t < 120; t++) {
    const pcx = p().x + 10;
    const onHead = c.me.grounded === 1 && Math.abs(c.bottom - p().y) < 3;
    if (onHead) return;
    const high = c.bottom < p().y - 4;
    const dir = !high ? 0 : (pcx > c.cx + 2 ? IN_RIGHT : pcx < c.cx - 2 ? IN_LEFT : 0);
    yield dir | (t < 20 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not climb onto ${el}`);
}

const gateOpen = (c, id) => c.ent(id).s.open >= 30;
const inPit = (c, el, x) => {
  const p = c.player(el);
  return p.y + 30 >= 20 * TILE - 2 && Math.abs(p.x / TILE + 0.35 - x) < 0.8;
};

/** Through the first tunnel and across room B to the near side of Water's pit. */
function* westToEast(c, stopAt) {
  yield* until(c, () => gateOpen(c, 'gate_a'), 0, 3000, 'the first gate');
  yield* go(c, 16);
  yield* bound(c, stopAt);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 3); // walk off into the first pit: the first keeper
  c.flag('fireKeeps');
  yield* until(c, () => inPit(c, 'air', 4), 0, 3000, 'Air to drop in beside me');
  yield* upOnto(c, 'air');
  yield* jump(c, 1, { steerUntil: 5.5 }); // off Air's head and out over the rim
  if (c.bottom > FLOOR * TILE) throw new Error('fire did not get out of the pit');
  c.flag('fireOut');
  yield* go(c, 12);
  yield* until(c, () => c.has('waterKeeps'), 0, 3000, 'Water in her pit');
  yield* westToEast(c, 24);
  yield* overPit(c);
  yield* go(c, 28);
  yield* until(c, () => gateOpen(c, 'gate_b'), 0, 3000, 'the second gate');
  yield* go(c, 32);
  yield* until(c, () => gone(c, 'ice'), IN_RIGHT, 600, 'the ice to melt');
  yield* go(c, 33);
  yield* jump(c, 1, { steerUntil: 35.4 }); // over the crate
  yield* go(c, 35.5, { tol: 3 });
  // push the crate back through the tunnel and over the edge into Water's pit
  const crate = () => c.ent('crate').s;
  const y0 = crate().y;
  yield* until(c, () => crate().y > y0 + 8 || c.tx <= 27.4, IN_LEFT, 1200, 'the crate to drop into the pit');
  c.flag('crateIn');
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* until(c, () => c.has('fireOut'), 0, 3000, 'Fire out of the first pit');
  yield* westToEast(c, 24);
  yield* go(c, 25); // drop into her own pit: the second keeper
  c.flag('waterKeeps');
  yield* until(c, () => c.has('crateIn') && c.ent('crate').s.y > 19 * TILE - 4 && c.player('fire').x > 33 * TILE, 0, 4000, 'the crate beside me');
  yield* until(c, () => c.player('earth').x > 30 * TILE, 0, 3000, 'Earth past');
  yield* jump(c, 1, { steerUntil: 26.1, hold: 12 }); // onto the crate
  yield* jump(c, 1, { steerUntil: 27.6 }); // and out
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* until(c, () => c.has('waterKeeps'), 0, 4000, 'Water in her pit');
  yield* until(c, () => c.player('fire').x > 21 * TILE, 0, 3000, 'Fire past the stone');
  yield* westToEast(c, 18);
  yield* until(c, () => c.tx >= 19.9, IN_RIGHT, 600, 'the stone onto the weighbridge');
  yield* bound(c, 24);
  yield* until(c, () => c.has('crateIn'), 0, 4000, 'the crate in Water\'s pit');
  yield* overPit(c);
  yield* go(c, 38);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* until(c, () => c.has('fireKeeps') && gateOpen(c, 'gate_a'), 0, 3000, 'the first gate');
  yield* go(c, 16);
  yield* bound(c, 21, 6); // over the step and the stone
  yield* until(c, () => c.ent('flue').s.on === 1, 0, 120, 'the turbine to start the fan');
  c.flag('spun');
  yield* bound(c, 16);
  yield* go(c, 5);
  yield* go(c, 4); // drop into the pit beside Fire
  yield* until(c, () => ['fire', 'water', 'earth'].every((e) => c.player(e).x > 16.2 * TILE), 0, 3000, 'everyone through the tunnel');
  yield* jump(c, -1, { steerUntil: 2.6 }); // Air alone jumps out of a pit
  yield* until(c, () => c.me.y < 5 * TILE, IN_LEFT, 600, 'the draught to lift me');
  yield* until(c, () => c.tx >= 3, IN_RIGHT, 300, 'into the loft corridor');
  yield* go(c, 17); // the loft corridor, then down the shaft into room B
  yield* until(c, () => c.has('crateIn') && c.player('earth').x > 30 * TILE, 0, 4000, 'the way east to clear');
  yield* bound(c, 24);
  yield* overPit(c);
  yield* go(c, 35);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Keeps the first pit until Air relieves him, then melts the ice and pushes the crate back into Water\'s pit.',
      water: 'Keeps her own pit, the one nobody else can stand in, until the crate comes to take her place.',
      earth: 'Pushes the stone onto the weighbridge, the second key of the second gate.',
      air: 'Spins the turbine that starts her own way round the first gate, comes back to take over the first pit, and climbs out alone.',
    },
  },
};
