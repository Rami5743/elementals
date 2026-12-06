// Shift Change: every gate is kept from the bottom of a pit three tiles deep, and a keeper climbs
// out only over whoever (or whatever) drops in to take their place.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, runJump, until, gone } from '../../kit.mjs';

const FLOOR = 17; // the hall's floor row

/** A hopping walk: jumps whenever grounded, so it clears steps, sludge, the stone and partners. */
function* bound(c, x, hold = 14, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 8 && c.me.grounded === 1) return;
    if (c.me.grounded === 1 && h < 0) h = hold;
    yield (d > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
    if (h < -2) h = 0;
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
}

/** Hop straight up beside a partner in the pit and come down on their head. */
function* upOnto(c, el) {
  const p = () => c.player(el);
  for (let t = 0; t < 120; t++) {
    const pcx = p().x + 10;
    if (c.me.grounded === 1 && Math.abs(c.bottom - p().y) < 3) return;
    const high = c.bottom < p().y - 4;
    const dir = !high ? 0 : pcx > c.cx + 2 ? IN_RIGHT : pcx < c.cx - 2 ? IN_LEFT : 0;
    yield dir | (t < 20 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not climb onto ${el}`);
}

/** Jump Water's two-tile pit eastwards, from the floor at 20-21 to the floor at 24+. */
function* overPit(c) {
  yield* go(c, 20, { tol: 4 });
  yield* runJump(c, 20, 21.3, 24.6);
  if (c.tx < 24 || c.bottom > FLOOR * TILE) throw new Error(`${c.me.element} fell short of the pit's far side (at ${c.tx.toFixed(2)})`);
}

/** Hop the sludge tile under a gate (at column g), towards dir. */
function* hopGate(c, g, dir = 1) {
  yield* go(c, g - dir, { tol: 4 });
  yield* jump(c, dir, { steerUntil: g + dir * 1.3 });
  if (Math.abs(c.tx - g) < 0.9) throw new Error(`${c.me.element} landed in the gate at ${g}`);
}

const gateOpen = (c, id) => c.ent(id).s.open >= 60;
const inPit = (c, el, x) => {
  const p = c.player(el);
  return p.y + 28 >= 20 * TILE - 3 && Math.abs((p.x + 10) / TILE - (x + 0.5)) < 0.7;
};
const past = (c, el, x) => c.player(el).x > x * TILE;

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 3); // walk off into the first pit: the first keeper
  c.flag('earthKeeps');
  yield* until(c, () => inPit(c, 'air', 4), 0, 3000, 'Air to drop in beside me');
  yield* upOnto(c, 'air');
  yield* jump(c, 1, { steerUntil: 5.5 }); // off Air's head and out over the rim
  if (c.bottom > FLOOR * TILE) throw new Error('earth did not get out of the pit');
  c.flag('swapped');
  yield* until(c, () => past(c, 'water', 16.5), 0, 3000, 'Water ahead of me');
  yield* hopGate(c, 14);
  yield* go(c, 15.5);
  yield* until(c, () => c.has('crateIn') && past(c, 'water', 32.5) && past(c, 'fire', 31.5), 0, 4000, 'the crate in Water\'s pit');
  yield* jump(c, 1, { steerUntil: 18.4 }); // over the step
  yield* overPit(c);
  yield* bound(c, 28);
  yield* until(c, () => c.tx >= 28.9, IN_RIGHT, 600, 'the stone onto the weighbridge');
  yield* until(c, () => gateOpen(c, 'gate_b') && past(c, 'fire', 36.5), 0, 900, 'the second gate');
  yield* bound(c, 33);
  yield* hopGate(c, 34);
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* until(c, () => c.has('earthKeeps') && gateOpen(c, 'gate_a'), 0, 3000, 'the first gate');
  yield* hopGate(c, 14);
  yield* bound(c, 16, 8);
  if (c.ent('flue').s.on !== 1) yield* jump(c, 0);
  if (c.ent('flue').s.on !== 1) throw new Error('air missed the turbine');
  yield* hopGate(c, 14, -1);
  yield* go(c, 5);
  yield* go(c, 4); // drop into the pit beside Earth
  yield* until(c, () => ['fire', 'water', 'earth'].every((e) => past(c, e, 15.2)), 0, 4000, 'everyone through the first gate');
  yield* jump(c, -1, { steerUntil: 2.6 }); // Air alone jumps out of a pit
  yield* until(c, () => c.me.y < 5 * TILE, IN_LEFT, 600, 'the flue to lift me');
  yield* until(c, () => c.tx >= 3, IN_RIGHT, 300, 'into the loft corridor');
  yield* go(c, 17); // along the loft, then down the shaft into room B
  yield* until(c, () => past(c, 'earth', 35.5) && past(c, 'fire', 36.5), 0, 4000, 'the way east to clear');
  yield* bound(c, 18);
  yield* overPit(c);
  yield* bound(c, 33);
  yield* hopGate(c, 34);
  yield* go(c, 35);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* until(c, () => c.has('swapped'), 0, 3000, 'Air to relieve Earth');
  yield* hopGate(c, 14);
  yield* go(c, 16, { tol: 4 });
  yield* jump(c, 1, { steerUntil: 18.4 }); // over the step
  yield* jump(c, 1, { steerUntil: 19.4, hold: 10 }); // up onto the crate
  yield* jump(c, 1, { steerUntil: 20.4, hold: 8 }); // and onto the shut pen door
  yield* until(c, () => gone(c, 'ice'), IN_RIGHT, 600, 'the ice to melt');
  yield* bound(c, 18); // back over the crate
  if (c.bottom < FLOOR * TILE || c.tx > 18.8) throw new Error('fire is not back behind the crate');
  c.flag('iceGone');
  yield* until(c, () => c.has('waterKeeps') && c.ent('pen').s.open >= 30, 0, 3000, 'Water in her pit, and the pen open');
  const crate = () => c.ent('crate').s;
  const y0 = crate().y;
  yield* until(c, () => crate().y > y0 + 8 || c.tx >= 21.85, IN_RIGHT, 900, 'the crate into Water\'s pit');
  yield* until(c, () => crate().y > 18 * TILE, 0, 120, 'the crate to fall into the pit');
  c.flag('crateIn');
  yield* until(c, () => c.player('water').y < 17 * TILE - 30 && past(c, 'water', 25), 0, 3000, 'Water out of her pit');
  yield* overPit(c);
  yield* bound(c, 32);
  yield* until(c, () => gateOpen(c, 'gate_b') && past(c, 'water', 37), 0, 3000, 'the second gate');
  yield* hopGate(c, 34);
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* until(c, () => c.has('swapped'), 0, 3000, 'Air to relieve Earth');
  yield* until(c, () => past(c, 'fire', 16.5), 0, 600, 'Fire ahead');
  yield* hopGate(c, 14);
  yield* go(c, 16);
  yield* until(c, () => c.has('iceGone'), 0, 3000, 'the ice to melt');
  yield* bound(c, 21);
  yield* jump(c, 1, { steerUntil: 23.7 }); // into the far, watery side of her pit: the second keeper
  if (c.tx < 23) throw new Error('water is over the sludge');
  c.flag('waterKeeps');
  yield* until(c, () => c.has('crateIn') && c.ent('crate').s.y > 18 * TILE, 0, 4000, 'the crate beside me');
  yield* jump(c, -1, { steerUntil: 22.5, hold: 12 }); // onto the crate
  yield* jump(c, 1, { steerUntil: 24.6 }); // and out
  if (c.bottom > FLOOR * TILE) throw new Error('water did not get out of her pit');
  yield* bound(c, 33);
  yield* until(c, () => gateOpen(c, 'gate_b'), 0, 3000, 'the second gate');
  yield* hopGate(c, 34);
  yield* go(c, 38);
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
      fire: 'Melts the ice that pens the crate and pushes the crate into Water\'s pit, the only thing that can take her place.',
      water: 'Keeps her own pit, the one nobody else can stand in, until the crate comes to take her place.',
      earth: 'Keeps the first pit until Air relieves him, then pens the stone on the weighbridge, the second key of the last gate.',
      air: 'Spins the turbine that starts her own way round the first gate, comes back to take over the first pit, and climbs out alone.',
    },
  },
};
