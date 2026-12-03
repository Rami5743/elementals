// Slipway: Fire is the brake that holds the stone on the slope while Earth climbs aboard, and his
// jump clear is what fires the ferry across the sludge.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, drop, until, wait, waitFlag, interact } from '../../kit.mjs';

const stone = (c) => c.ent('stone').s;

// Fire's release: straight up the shaft past the lid, then right onto the ledge
function* escape(c, ledgeRow = 10, ledgeX = 13.6) {
  for (let t = 0; t < 150; t++) {
    if (t > 4 && c.me.grounded === 1) return;
    const high = c.bottom < ledgeRow * TILE;
    yield (t < 30 ? IN_JUMP : 0) | (high && c.tx < ledgeX ? IN_RIGHT : 0);
  }
  throw new Error('fire never landed after the escape');
}

// hop onto the held stone: full jump, steering until over its middle
function* board(c) {
  const mid = () => (stone(c).x + 15) / TILE;
  for (let t = 0; t < 120; t++) {
    const air = c.me.grounded !== 1;
    if (t > 4 && !air) break;
    yield (c.tx < mid() - 0.3 ? IN_RIGHT : 0) | (t < 20 ? IN_JUMP : 0);
  }
  if (Math.abs(c.bottom - stone(c).y) > 4) throw new Error(`earth missed the stone (bottom ${c.bottom}, stone top ${stone(c).y})`);
  // settle on the uphill half, clear of the brake's head
  for (let t = 0; t < 30 && c.tx > mid() - 0.12; t++) yield (t % 3 === 0 ? IN_LEFT : 0);
  yield* wait(c, 10);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // up the draught (it lifts Fire, not Earth), along the top tunnel past the gem, down into the gallery
  yield* wait(c, 12, IN_JUMP);
  yield* until(c, () => c.bottom <= 4 * TILE + 1, 0, 400, 'the draught to lift fire');
  yield* until(c, () => c.tx > 23.9, IN_RIGHT, 600, 'the top tunnel');
  yield* until(c, () => c.tx > 24.45 || c.me.grounded !== 1, IN_RIGHT, 60, 'the drop');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 10 * TILE, 0, 200, 'landing in the gallery');
  // back along the gallery to the one-way ledge, down through it, then up the slope onto the brake
  yield* go(c, 13.5);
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
  yield* go(c, 23);
  // wait for Earth on the scale, then home through the gallery door
  yield* until(c, () => c.ent('gallery').s.open >= 96, 0, 3000, 'the gallery door');
  // on along the gallery and down the shaft onto the second slope: the second brake
  yield* go(c, 26);
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 16 * TILE, 0, 200, 'landing on slope 2');
  yield* go(c, 26.4, { noHop: true, tol: 2 });
  c.flag('brake2');
  yield* waitFlag(c, 'aboard2');
  yield* wait(c, 20);
  yield* escape(c, 15, 28.4);
  if (c.bottom > 15 * TILE + 1) throw new Error(`fire missed ledge 2 (bottom ${c.bottom / TILE})`);
  yield* go(c, 29);
  yield* interact(c);
  yield* until(c, () => c.ent('porch').s.open >= 96, 0, 3000, 'the porch door');
  yield* go(c, 33);
  c.flag('fireIn');
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'braking');
  // haul the stone up the ramp; the crest door is open only while somebody stands at the brake
  yield* until(c, () => stone(c).x > 8.2 * TILE, IN_RIGHT, 900, 'hauling the stone over the crest');
  yield* until(c, () => Math.abs(stone(c).vx) < 0.01 && stone(c).x > 9 * TILE, 0, 400, 'the stone to stop at Fire');
  yield* wait(c, 20);
  yield* go(c, 10.1, { noHop: true });
  yield* board(c);
  c.flag('aboard');
  // ride: wait until the stone has stopped on the far bank
  yield* until(c, () => stone(c).x > 19 * TILE && Math.abs(stone(c).vx) < 0.01, 0, 900, 'the ferry to land');
  yield* go(c, 20);
  yield* go(c, 21);
  yield* waitFlag(c, 'brake2');
  // back over the stone, then push it off the far bank onto the second slope
  yield* go(c, 20.9, { noHop: true });
  yield* jump(c, -1, { steerUntil: 18.7 });
  yield* until(c, () => c.tx < 18.8, IN_LEFT, 200, 'getting behind the stone');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 16 * TILE - 1, 0, 100, 'standing behind the stone');
  yield* until(c, () => stone(c).x > 25.2 * TILE, IN_RIGHT, 900, 'pushing the stone onto slope 2');
  yield* until(c, () => Math.abs(stone(c).vx) < 0.01, 0, 400, 'the stone to stop at Fire again');
  yield* go(c, 24.6, { noHop: true });
  yield* board(c);
  c.flag('aboard2');
  yield* until(c, () => stone(c).x > 32 * TILE && Math.abs(stone(c).vx) < 0.01, 0, 900, 'the second ferry to land');
  yield* go(c, 34);
  yield* waitFlag(c, 'fireIn');
  yield* until(c, () => c.ent('wicket').s.open >= 96, 0, 3000, 'the wicket');
  yield* go(c, 37);
};

// ---- shortcuts that must fail ----

/** @type {import('../../kit.mjs').Script} */
const fireStaysHome = function* (c) {
  yield* wait(c, 3000);
};
/** @type {import('../../kit.mjs').Script} */
const earthHaulsAlone = function* (c) {
  // nobody at the brake: the crest door stays shut and the stone cannot leave the ramp
  yield* until(c, () => stone(c).x > 8.2 * TILE, IN_RIGHT, 1500, 'hauling the stone over the crest alone');
};

/** @type {import('../../kit.mjs').Script} */
const fireCarriesEarth = function* (c) {
  // as the solution up to the brake, then carry Earth on his head and jump the first lake
  yield* wait(c, 12, IN_JUMP);
  yield* until(c, () => c.bottom <= 4 * TILE + 1, 0, 400, 'the draught');
  yield* until(c, () => c.tx > 23.9, IN_RIGHT, 600, 'the top tunnel');
  yield* until(c, () => c.tx > 24.45 || c.me.grounded !== 1, IN_RIGHT, 60, 'the drop');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 10 * TILE, 0, 200, 'the gallery');
  yield* go(c, 13.5);
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'slope');
  yield* go(c, 12.4, { noHop: true, tol: 2 });
  c.flag('braking');
  yield* waitFlag(c, 'onHead');
  let held = 0;
  for (let t = 0; t < 240; t++) {
    if (c.tx > 13.6 || held > 0) held++;
    yield IN_RIGHT | (held > 0 && held < 30 ? IN_JUMP : 0);
  }
  yield* wait(c, 600);
};
/** @type {import('../../kit.mjs').Script} */
const earthRidesFire = function* (c) {
  yield* waitFlag(c, 'braking');
  yield* until(c, () => stone(c).x > 8.2 * TILE, IN_RIGHT, 900, 'hauling');
  yield* until(c, () => Math.abs(stone(c).vx) < 0.01 && stone(c).x > 9 * TILE, 0, 400, 'the stone to stop');
  yield* go(c, 10.1, { noHop: true });
  yield* board(c);
  // step off the stone onto Fire's head
  const fire = () => c.player('fire');
  yield* until(c, () => c.tx > fire().x / TILE + 0.5 && c.me.grounded === 1, IN_RIGHT, 200, 'onto Fire\'s head');
  c.flag('onHead');
  for (let t = 0; t < 200; t++) yield c.tx < fire().x / TILE + 0.3 ? IN_RIGHT : c.tx > fire().x / TILE + 0.5 ? IN_LEFT : 0;
  yield* wait(c, 600);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'earth'],
      scripts: { fire, earth },
      shortcuts: [
        { name: 'Earth hauls the stone over the crest with nobody at the brake', scripts: { fire: fireStaysHome, earth: earthHaulsAlone } },
        { name: 'Fire jumps the first lake with Earth on his head', scripts: { fire: fireCarriesEarth, earth: earthRidesFire } },
      ],
    },
  ],
  roles: {
    'fire,earth': {
      fire: 'Stands in the stone\'s path as its brake, then jumps clear to send Earth across.',
      earth: 'Pushes the stone over the crest, rides it over the sludge and holds the scale for Fire.',
    },
  },
};
