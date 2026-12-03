// Wick: Fire + Air. The torch hangs out over the sludge, too high for anyone to reach from the
// ground; Fire lights it only on Air's head, gliding down from the perch the gale leads to, and the
// gale only blows for a few seconds after Air spins the turbine back on the starting bank.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait, waitFlag } from '../../kit.mjs';

const onHead = (c) => {
  const a = c.player('air');
  return Math.abs(c.me.y + 30 - a.y) < 3 && Math.abs(c.me.x + 11 - (a.x + 10)) < 14;
};
const riderOn = (c) => {
  const f = c.player('fire');
  return Math.abs(f.y + 30 - c.me.y) < 3 && Math.abs(f.x + 11 - (c.me.x + 10)) < 14;
};

/** Fire climbs onto Air's head from the floor beside it. */
function* mount(c, max = 400) {
  let held = false;
  for (let t = 0; t < max; t++) {
    if (onHead(c) && c.me.grounded === 1) return;
    const a = c.player('air');
    const d = a.x + 10 - (c.me.x + 11);
    const dir = Math.abs(d) > 3 ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0;
    if (c.me.grounded === 1) {
      if (Math.abs(d) > 40) { held = false; yield dir; continue; } // walk up to Air first
      held = !held;
      yield held ? IN_JUMP : 0;
      continue;
    }
    // airborne: only steer over the head once above it
    yield IN_JUMP | (c.bottom < a.y - 2 ? dir : 0);
  }
  throw new Error('fire could not climb onto air');
}

/** Per-tick steering: yield f() until pred(). */
function* steer(c, pred, f, max, what) {
  for (let t = 0; t < max; t++) {
    if (pred()) return;
    yield f();
  }
  throw new Error(`${c.me.element} timed out waiting for ${what} (at ${c.tx.toFixed(2)}, ${(c.me.y / TILE).toFixed(2)})`);
}
const inGale = (c) => c.me.x + 22 > 23 * TILE && c.me.x < 25 * TILE && c.me.y < 16.5 * TILE && c.me.y > 5 * TILE;
const holdColumn = (c, extra = 0) => () => {
  const d = 24 * TILE - c.cx;
  return extra | (Math.abs(d) > 5 ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0);
};

/** Ride the gale to its top and step off onto the perch. */
function* climb(c, extra = 0) {
  yield* steer(c, () => c.me.y < 5.3 * TILE, holdColumn(c, extra), 600, 'the top of the gale');
  yield* steer(c, () => c.me.grounded === 1 && c.tx >= 25.6, () => IN_RIGHT, 300, 'the perch');
}

/** Air: spin the turbine, carry Fire over the sludge into the gale, and climb. */
function* crossAndClimb(c) {
  yield* go(c, 2); // the turbine: the gale starts blowing
  yield* until(c, () => c.ent('gale').s.on === 1, 0, 30, 'the gale');
  yield* until(c, () => c.tx >= 13.2, IN_RIGHT, 400, 'the lip of the start bank');
  // glide over the sludge into the gale's column
  yield* until(c, () => c.tx >= 23.4, IN_RIGHT | IN_JUMP, 400, 'the gale');
  yield* climb(c, IN_JUMP);
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // Fire climbs on in the cellar; out of it and over the sludge, away from the gale
  yield* until(c, () => riderOn(c) && c.player('fire').grounded === 1, 0, 600, 'fire on my head');
  yield* go(c, 22.5);
  yield* until(c, () => c.me.grounded === 0, IN_LEFT | IN_JUMP, 20, 'take-off');
  yield* until(c, () => c.me.grounded === 1, IN_LEFT | IN_JUMP, 400, 'the start bank');
  yield* go(c, 9);
  c.flag('landed');
  // Fire melts the ice in front of the turbine, then climbs back on
  yield* until(c, () => c.ent('ice').s.gone === 1, 0, 900, 'the ice to melt');
  yield* until(c, () => riderOn(c) && c.player('fire').grounded === 1, 0, 600, 'fire back on my head');
  yield* crossAndClimb(c);
  yield* go(c, 29);
  c.flag('perch');
  yield* until(c, () => riderOn(c) && c.player('fire').grounded === 1, 0, 600, 'fire on my head again');
  // the gale would tear Fire off my head: wait for it to die down
  yield* until(c, () => c.ent('gale').s.on === 0, 0, 600, 'the gale to stop');
  // off the lip at full speed: the line from the lip is the only one high enough
  yield* until(c, () => c.tx <= 25.5, IN_LEFT, 200, 'the lip of the perch');
  yield* until(c, () => c.me.grounded === 0, IN_LEFT | IN_JUMP, 20, 'take-off');
  yield* until(c, () => c.ent('torch').s.on === 1, IN_LEFT | IN_JUMP, 300, 'the torch to light');
  yield* steer(c, () => c.me.grounded === 1, () => IN_JUMP | (c.tx > 9 ? IN_LEFT : 0), 400, 'landing on the start bank');
  // a jump with Fire aboard: Fire's gem hangs where only the pair of them reach
  yield* go(c, 9);
  yield* wait(c, 2);
  yield* until(c, () => c.me.grounded === 0, IN_JUMP, 10, 'jump');
  yield* until(c, () => c.me.grounded === 1, IN_JUMP, 120, 'landing');
  yield* until(c, () => riderOn(c) && c.player('fire').grounded === 1, 0, 600, 'fire on my head, last time');
  yield* crossAndClimb(c);
  yield* until(c, () => c.ent('door').s.open >= 120, 0, 200, 'the door');
  yield* go(c, 37);
};

/** Fire: ride Air over the sludge, then climb the gale on its own. */
function* fireCross(c) {
  yield* until(c, () => inGale(c), 0, 900, 'the gale');
  yield* climb(c);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* wait(c, 10);
  yield* mount(c);
  yield* waitFlag(c, 'landed');
  yield* go(c, 5); // off Air's head, to the ice
  yield* until(c, () => c.ent('ice').s.gone === 1, IN_LEFT, 300, 'the ice to melt');
  yield* go(c, 7);
  yield* mount(c);
  yield* fireCross(c);
  yield* go(c, 27);
  yield* waitFlag(c, 'perch');
  yield* mount(c);
  // ride the lighting run and back over the sludge, never getting off
  yield* until(c, () => c.ent('torch').s.on === 1, 0, 900, 'the torch');
  yield* fireCross(c);
  yield* until(c, () => c.ent('door').s.open >= 120, 0, 300, 'the door');
  yield* until(c, () => c.player('air').x > 33 * TILE, 0, 300, 'air to go by');
  yield* go(c, 35);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'air'],
      scripts: { fire, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,air': {
      fire: 'The wick: rides on Air\'s head and lights the torch out over the sludge in mid-glide.',
      air: 'The carrier and the engine: spins the turbine for the gale, flies Fire over the sludge and up, and flies the lighting run.',
    },
  },
};
