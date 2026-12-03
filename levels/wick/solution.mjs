// Wick: Fire + Air. The torch hangs out over the sludge, too high for anyone to reach from the
// ground; Fire lights it only on Air's head, gliding down from the perch the gale leads to. The gale
// blows for a few seconds after Air spins the turbine on the far bank, in a niche whose door is held
// open only by somebody standing on the mat in the cellar under the perch: Fire, every time.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait, waitFlag } from '../../kit.mjs';

const onHead = (c) => {
  const a = c.player('air');
  return Math.abs(c.me.y + 30 - a.y) < 3 && Math.abs(c.me.x + 11 - (a.x + 10)) < 14;
};
const riderOn = (c) => {
  const f = c.player('fire');
  return Math.abs(f.y + 30 - c.me.y) < 3 && Math.abs(f.x + 11 - (c.me.x + 10)) < 14;
};
const fireAboard = (c) => riderOn(c) && c.player('fire').grounded === 1;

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

/** Air, from the far floor: glide over to the start bank, spin the turbine (the niche door is held
 *  open by Fire on the mat), glide back into the gale and ride it up. */
function* fetchGale(c) {
  yield* go(c, 22.5);
  yield* until(c, () => c.me.grounded === 0, IN_LEFT | IN_JUMP, 20, 'take-off');
  yield* until(c, () => c.me.grounded === 1, IN_LEFT | IN_JUMP, 400, 'the start bank');
  yield* go(c, 2); // the turbine: the gale starts blowing
  yield* until(c, () => c.ent('gale').s.on === 1, 0, 30, 'the gale');
  yield* until(c, () => c.tx >= 13.2, IN_RIGHT, 400, 'the lip of the start bank');
  yield* until(c, () => c.tx >= 23.4, IN_RIGHT | IN_JUMP, 400, 'the gale');
  yield* climb(c, IN_JUMP);
}

/** Fire, the doorman: hold the mat until Air is out of the niche, then run for the gale. */
function* holdTheMat(c) {
  yield* go(c, 32);
  yield* until(c, () => c.ent('gale').s.on === 1 && c.player('air').x > 6 * TILE, 0, 1500, 'air out of the niche');
  yield* go(c, 24);
  yield* climb(c);
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // 1. Fire on the mat, Air fetches the gale; both ride it up
  yield* until(c, () => c.ent('niche').s.open >= 90, 0, 300, 'the niche door');
  yield* fetchGale(c);
  yield* go(c, 29);
  c.flag('perch');
  yield* until(c, () => fireAboard(c), 0, 600, 'fire on my head');
  // 2. the gale would tear Fire off my head: wait for it to die down
  yield* until(c, () => c.ent('gale').s.on === 0, 0, 600, 'the gale to stop');
  // 3. off the lip at full speed: the line from the lip is the only one high enough
  yield* until(c, () => c.tx <= 25.5, IN_LEFT, 200, 'the lip of the perch');
  yield* until(c, () => c.me.grounded === 0, IN_LEFT | IN_JUMP, 20, 'take-off');
  yield* until(c, () => c.ent('torch').s.on === 1, IN_LEFT | IN_JUMP, 300, 'the torch to light');
  yield* steer(c, () => c.me.grounded === 1, () => IN_JUMP | (c.tx > 9 ? IN_LEFT : 0), 400, 'landing on the start bank');
  // 4. a jump with Fire aboard: Fire's gem hangs where only the pair of them reach
  yield* go(c, 9);
  yield* wait(c, 2);
  yield* until(c, () => c.me.grounded === 0, IN_JUMP, 10, 'jump');
  yield* until(c, () => c.me.grounded === 1, IN_JUMP, 120, 'landing');
  // 5. the niche is shut and its doorman is on my head: take him back over to his mat
  yield* until(c, () => fireAboard(c), 0, 300, 'fire aboard');
  yield* until(c, () => c.tx >= 13.2, IN_RIGHT, 400, 'the lip of the start bank');
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT | IN_JUMP, 20, 'take-off');
  yield* steer(c, () => c.me.grounded === 1, () => IN_JUMP | (c.tx < 23.5 ? IN_RIGHT : 0), 400, 'the far floor');
  yield* go(c, 29);
  c.flag('dropped');
  yield* until(c, () => c.ent('niche').s.open >= 90, 0, 300, 'the niche door');
  // 6. fetch the gale again, and up to the open door
  yield* fetchGale(c);
  yield* until(c, () => c.ent('door').s.open >= 120, 0, 200, 'the door');
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* holdTheMat(c);
  yield* go(c, 27);
  yield* waitFlag(c, 'perch');
  yield* mount(c);
  // ride the lighting run and the flight back over, never getting off
  yield* waitFlag(c, 'dropped');
  yield* holdTheMat(c);
  yield* until(c, () => c.ent('door').s.open >= 120, 0, 300, 'the door');
  yield* until(c, () => c.player('air').x > 33 * TILE, 0, 300, 'air to go by');
  yield* go(c, 35);
};

// ---- Shortcuts that must fail ----

/** Nobody on the mat: Fire waits at the foot of the gale while Air goes for the turbine. */
const airNoDoorman = function* (c) {
  yield* fetchGale(c);
};
const fireNoDoorman = function* (c) {
  yield* go(c, 24);
  yield* until(c, () => c.ent('gale').s.on === 1, 0, 3000, 'the gale');
  yield* climb(c);
};

/** The stack flies its highest line from the start bank (the full-speed jump off its lip) and
 *  climbs to the door, hoping the torch was lit on the way. */
const airLowLine = function* (c) {
  // carry Fire over to the start bank first
  yield* until(c, () => fireAboard(c), 0, 600, 'fire on my head');
  yield* go(c, 22.5);
  yield* until(c, () => c.me.grounded === 0, IN_LEFT | IN_JUMP, 20, 'take-off');
  yield* steer(c, () => c.me.grounded === 1, () => IN_JUMP | (c.tx > 9 ? IN_LEFT : 0), 400, 'the start bank');
  yield* go(c, 8);
  c.flag('low');
  // the highest line from this side: a running jump off the very lip
  yield* until(c, () => c.tx >= 13.3, IN_RIGHT, 400, 'the lip of the start bank');
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT | IN_JUMP, 20, 'take-off');
  yield* steer(c, () => c.me.grounded === 1, () => IN_JUMP | (c.tx < 23.5 ? IN_RIGHT : 0), 400, 'the far floor');
  yield* go(c, 29);
  c.flag('dropped');
  yield* until(c, () => c.ent('niche').s.open >= 90, 0, 300, 'the niche door');
  yield* fetchGale(c);
  yield* until(c, () => c.ent('door').s.open >= 120, 0, 900, 'the door (the torch is unlit)');
  yield* go(c, 37);
};
const fireLowLine = function* (c) {
  yield* wait(c, 10);
  yield* mount(c);
  yield* waitFlag(c, 'dropped');
  yield* holdTheMat(c);
  yield* until(c, () => c.ent('door').s.open >= 120, 0, 900, 'the door (the torch is unlit)');
  yield* go(c, 35);
};

/** On that low crossing, Fire leaps off Air's head for the torch at the top of the glide. */
const fireLeapsFromLowLine = function* (c) {
  yield* wait(c, 10);
  yield* mount(c);
  yield* waitFlag(c, 'low');
  yield* until(c, () => c.player('air').grounded === 0 && c.tx > 14.5, 0, 900, 'the stack over the sludge');
  yield* until(c, () => c.me.grounded === 0, IN_JUMP | IN_RIGHT, 20, 'leap');
  yield* steer(c, () => c.ent('torch').s.on === 1, () => IN_JUMP | (c.tx > 16.6 ? IN_LEFT : c.tx < 16.4 ? IN_RIGHT : 0), 200, 'the torch');
  yield* holdTheMat(c);
  yield* go(c, 35);
};

/** On the perch, Fire stands on Air's head at the lip and leaps for the torch on its own. */
const airLadderAtLip = function* (c) {
  yield* until(c, () => c.ent('niche').s.open >= 90, 0, 300, 'the niche door');
  yield* fetchGale(c);
  yield* go(c, 25.7);
  c.flag('perch');
  yield* until(c, () => c.ent('torch').s.on === 1, 0, 1500, 'the torch');
  yield* until(c, () => c.ent('door').s.open >= 120, 0, 900, 'the door');
  yield* go(c, 37);
};
const fireLeapsFromHead = function* (c) {
  yield* holdTheMat(c);
  yield* go(c, 27.5);
  yield* waitFlag(c, 'perch');
  yield* until(c, () => c.ent('gale').s.on === 0, 0, 900, 'the gale to stop');
  yield* mount(c);
  yield* wait(c, 2);
  yield* until(c, () => c.me.grounded === 0, IN_JUMP | IN_LEFT, 20, 'leap');
  yield* steer(c, () => c.ent('torch').s.on === 1, () => IN_JUMP | (c.tx > 16.6 ? IN_LEFT : c.tx < 16.4 ? IN_RIGHT : 0), 200, 'the torch');
  yield* go(c, 35);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'air'],
      scripts: { fire, air },
      shortcuts: [
        { name: 'Air goes for the turbine with nobody on the mat', scripts: { fire: fireNoDoorman, air: airNoDoorman } },
        { name: 'light the torch from the start bank', scripts: { fire: fireLowLine, air: airLowLine } },
        { name: 'Fire leaps off Air for the torch on the low crossing', scripts: { fire: fireLeapsFromLowLine, air: airLowLine } },
        { name: 'Fire leaps for the torch from Air\'s head at the perch lip', scripts: { fire: fireLeapsFromHead, air: airLadderAtLip } },
      ],
    },
  ],
  roles: {
    'fire,air': {
      fire: 'The doorman and the wick: holds the mat that opens the turbine niche every time the gale is fetched, and rides Air\'s head to light the torch in mid-glide.',
      air: 'The carrier and the engine: spins the turbine for the gale, flies the lighting run, and ferries Fire back to his mat.',
    },
  },
};
