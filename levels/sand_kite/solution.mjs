// Sand Kite: plain scripts, one per player, sequenced with flags.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, leap, until, wait, waitFlag, climbOnto } from '../../kit.mjs';

const LIFT_TOP = 4 * TILE;
const WIDTH = { fire: 22, water: 22, earth: 26, air: 20 };
const atTop = (c, id) => c.ent(id).s.y <= LIFT_TOP + 0.5;
const atBottom = (c, id) => c.ent(id).s.y >= 19 * TILE - 0.5;
const deckUp = (c) => c.ent('deck').s.open <= 0;
const onHeadOf = (c, who) => {
  const p = c.player(who);
  return c.me.grounded === 1 && Math.abs(c.bottom - p.y) < 2 && Math.abs(c.cx - (p.x + WIDTH[who] / 2)) < 24;
};

/** A hopping walk: over the raised lift platforms in the hall. */
function* bound(c, x, hold = 12, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 6 && c.me.grounded === 1) return;
    if (c.me.grounded === 1) h = h > 0 ? h : hold;
    yield (d > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
    if (c.me.grounded === 1 && h <= 0) h = -3;
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
}

/** From beside a partner on the same floor: jump straight up, then steer onto their head. */
function* hopOnto(c, who) {
  const top = () => c.player(who).y;
  const px = () => c.player(who).x + WIDTH[who] / 2;
  let t = 0;
  const dir = px() > c.cx ? IN_RIGHT : IN_LEFT;
  for (let k = 0; k < 60 && Math.abs(px() - c.cx) > (WIDTH[who] + WIDTH[c.me.element]) / 2 + 1; k++) yield dir;
  for (; t < 20; t++) yield IN_JUMP | dir;
  for (; t < 120 && c.me.grounded !== 1; t++) {
    const d = px() - c.cx;
    yield IN_JUMP | (Math.abs(d) > 2 ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0);
  }
  if (!onHeadOf(c, who)) throw new Error(`${c.me.element} missed ${who}'s head (at ${c.tx.toFixed(2)}, ${(c.bottom / TILE).toFixed(2)}; ${who} at ${(c.player(who).x / TILE).toFixed(2)}, ${(c.player(who).y / TILE).toFixed(2)})`);
}

/** Stand centred on the partner's head (a stack that overhangs catches on the shaft wall). */
function* centreOn(c, who) {
  for (let t = 0; t < 120; t++) {
    const p = c.player(who);
    const d = (p.x + WIDTH[who] / 2) - c.cx;
    if (Math.abs(d) < 2) return;
    yield d > 0 ? IN_RIGHT : IN_LEFT;
  }
}

/** Air: walk off the launch ledge into the net column and hover down it (Jump held, no direction). */
function* kite(c, gemAfter = null) {
  yield* go(c, 13, { noHop: true });
  for (let t = 0; c.me.grounded === 1; t++) {
    if (t > 300) throw new Error('air could not walk off the launch ledge');
    yield IN_RIGHT;
  }
  for (let t = 0; t < 9; t++) yield c.cx < 15 * TILE ? IN_RIGHT : 0; // past the coyote ticks
  c.flag(c.has('kite1') ? 'kite2' : 'kite1');
  for (let t = 0; c.me.grounded !== 1; t++) {
    if (t > 900) throw new Error('air did not land under the net');
    if (gemAfter && c.has(gemAfter)) { yield IN_JUMP | (c.cx < 20.7 * TILE ? IN_RIGHT : 0); continue; }
    yield IN_JUMP | (c.cx < 15 * TILE - 1 ? IN_RIGHT : 0); // glide, and hover once over the column
  }
}

/** A rider: step off the kite's head onto the deck, run through the tunnel, drop into the far hall. */
function* dismount(c, flag) {
  yield* waitFlag(c, flag);
  yield* until(c, () => deckUp(c), 0, 300, 'the deck to stand');
  yield* until(c, () => c.tx >= 23.6, IN_RIGHT, 300, 'the end of the deck');
  c.flag(`${c.me.element}Clear`);
  yield* until(c, () => c.tx >= 28.5, IN_RIGHT, 400, 'the tunnel');
  yield* until(c, () => c.bottom >= 20 * TILE - 1 && c.me.grounded === 1, IN_RIGHT, 300, 'the drop into the far hall');
}

const air = function* (c) {
  // flight 1: on lift A with Water and Fire stacked on her head
  yield* leap(c, 2, 12);
  yield* go(c, 2, { tol: 1 });
  c.flag('airOnA');
  yield* waitFlag(c, 'stacked');
  yield* until(c, () => atTop(c, 'liftA'), 0, 900, 'lift A to the top');
  yield* kite(c);
  // back along the belt to the near hall, then lift B with Earth
  yield* until(c, () => c.tx <= 12.5, IN_LEFT, 600, 'the belt home');
  yield* until(c, () => atBottom(c, 'liftB'), 0, 600, 'lift B down');
  yield* leap(c, 8.3, 12);
  yield* go(c, 8.3, { tol: 1 });
  c.flag('airOnB');
  yield* waitFlag(c, 'earthOnAir');
  yield* until(c, () => atTop(c, 'liftB'), 0, 900, 'lift B to the top');
  yield* kite(c, 'earthClear');
  yield* until(c, () => c.tx <= 12.5, IN_LEFT, 600, 'the belt home');
  yield* bound(c, 1);
  yield* go(c, 1);
};

const water = function* (c) {
  yield* jump(c, 0); // the gem over her head
  yield* waitFlag(c, 'airOnA');
  yield* go(c, 5);
  yield* leap(c, 3.5, 12);
  yield* climbOnto(c, 'air', 1);
  yield* centreOn(c, 'air');
  c.flag('waterOnAir');
  yield* until(c, () => c.has('fireOnWater'), 0, 600, 'Fire');
  c.flag('stacked');
  yield* until(c, () => c.has('fireOff'), 0, 1500, 'Fire to step off');
  yield* wait(c, 6);
  yield* dismount(c, 'kite1');
  yield* go(c, 28);
  yield* waitFlag(c, 'earthOnAir');
  yield* go(c, 26);
  yield* waitFlag(c, 'earthAcross');
  yield* go(c, 30);
};

const fire = function* (c) {
  yield* waitFlag(c, 'waterOnAir');
  yield* bound(c, 5);
  yield* leap(c, 4, 12);
  yield* go(c, 4, { tol: 2 });
  yield* climbOnto(c, 'water', 1);
  yield* centreOn(c, 'water');
  c.flag('fireOnWater');
  yield* waitFlag(c, 'kite1');
  yield* until(c, () => deckUp(c), 0, 300, 'the deck to stand');
  c.flag('fireOff');
  yield* dismount(c, 'kite1');
  yield* go(c, 34);
  yield* waitFlag(c, 'earthOnAir');
  yield* go(c, 37);
  yield* waitFlag(c, 'earthAcross');
  yield* go(c, 32);
  yield* jump(c, 0); // the gem over the far hall
  yield* go(c, 33);
};

const earth = function* (c) {
  yield* waitFlag(c, 'stacked');
  yield* go(c, 12);
  yield* until(c, () => c.has('kite1'), 0, 1200, 'Air to launch');
  // lift A goes back down when Earth steps off; hop up from lift B for the gem, wait for Air beside it
  yield* go(c, 10);
  yield* leap(c, 8, 12);
  yield* jump(c, 0);
  yield* bound(c, 6);
  yield* waitFlag(c, 'airOnB');
  yield* leap(c, 7, 12);
  yield* go(c, 7, { tol: 2 });
  yield* hopOnto(c, 'air');
  yield* centreOn(c, 'air');
  c.flag('earthOnAir');
  yield* dismount(c, 'kite2');
  c.flag('earthAcross');
  yield* go(c, 31);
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
      air: 'The kite: carries the riders up and hovers down the net, which is what keeps the landing there.',
      earth: 'Holds the scale that sends lift A up; crosses last, on lift B.',
      fire: 'Rides the first flight, then sits in his lava seat to send lift B.',
      water: 'Rides the first flight, then sits in her water seat to send lift B.',
    },
  },
};
