// Slipway: Fire is the brake that holds the stone on the slope while Earth climbs aboard, and his
// jump clear is what fires the ferry across the sludge.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, drop, until, wait, waitFlag } from '../../kit.mjs';

const stone = (c) => c.ent('stone').s;

// Fire's release: straight up the shaft past the lid, then right onto the ledge
function* escape(c) {
  for (let t = 0; t < 150; t++) {
    if (t > 4 && c.me.grounded === 1) return;
    const high = c.bottom < 10 * TILE;
    yield (t < 30 ? IN_JUMP : 0) | (high && c.tx < 13.6 ? IN_RIGHT : 0);
  }
  throw new Error('fire never landed after the escape');
}

// hop onto the held stone: full jump, steering until over its middle
function* board(c) {
  const mid = () => (stone(c).x + 15) / TILE;
  for (let t = 0; t < 120; t++) {
    const air = c.me.grounded !== 1;
    if (t > 4 && !air) break;
    yield (c.tx < mid() - 0.2 ? IN_RIGHT : 0) | (t < 20 ? IN_JUMP : 0);
  }
  if (Math.abs(c.bottom - stone(c).y) > 4) throw new Error(`earth missed the stone (bottom ${c.bottom}, stone top ${stone(c).y})`);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // down from the gallery through the one-way ledge, then up onto the brake at the slope's foot
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing on slope B');
  yield* go(c, +(process.env.FX ?? 12.4), { noHop: true, tol: 2 });
  c.flag('braking');
  // hold: the stone rolls down and stops against Fire; wait until Earth is aboard and the lid lifts
  yield* waitFlag(c, 'aboard');
  yield* wait(c, 20);
  // the release: a full jump up and right through the lid's doorway onto the ledge
  yield* escape(c);
  if (c.bottom > 10 * TILE + 1) throw new Error(`fire missed the ledge (bottom ${c.bottom / TILE})`);
  yield* go(c, 16);
  // wait for Earth on the scale, then home through the gallery door
  yield* until(c, () => c.ent('gallery').s.open >= 96, 0, 3000, 'the gallery door');
  yield* go(c, 21);
  c.flag('fireHome');
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'braking');
  yield* until(c, () => c.ent('crest').s.open >= 32, 0, 600, 'the crest door');
  yield* go(c, 2);
  // push the stone through the crawl until it tips onto the slope
  yield* until(c, () => stone(c).x > 8.2 * TILE, IN_RIGHT, 600, 'pushing the stone over the crest');
  yield* until(c, () => Math.abs(stone(c).vx) < 0.01 && stone(c).x > 9 * TILE, 0, 400, 'the stone to stop at Fire');
  yield* wait(c, 20);
  yield* go(c, 10.1, { noHop: true });
  yield* board(c);
  c.flag('aboard');
  // ride: wait until the stone has stopped on the far bank
  yield* until(c, () => stone(c).x > 19 * TILE && Math.abs(stone(c).vx) < 0.01, 0, 900, 'the ferry to land');
  yield* go(c, 20);
  yield* go(c, 22);
  yield* waitFlag(c, 'fireHome');
  yield* go(c, 24);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'earth'],
      scripts: { fire, earth },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,earth': {
      fire: 'Stands in the stone\'s path as its brake, then jumps clear to send Earth across.',
      earth: 'Pushes the stone over the crest, rides it over the sludge and holds the scale for Fire.',
    },
  },
};
