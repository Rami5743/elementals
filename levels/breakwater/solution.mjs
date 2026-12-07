// Breakwater: Earth's stone has to stop on the one-tile lake at the lip of the drop, because only
// from a stone floating there can Earth jump to the ledge; and the only place to stand in its way
// there is mid-air, in the timed updraft over the drop. Water floats in it; Earth falls straight
// through. The blower that runs that updraft is behind a gate that latches only when something
// heavy falls down the drop, so the first stone has to be let go; Water starts the conveyor that
// brings it back to Earth, switches the updraft on from the far ledge, and hangs in it while Earth
// sends the stone down again.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, holdAt, interact, leap, until, waitFlag } from '../../kit.mjs';

// Wait for the stone riding the belt towards her, and jump it (the tunnel is three tiles tall here).
function* overTheStone(c) {
  const sx = () => c.ent('stone').s.x / TILE + 0.5;
  if (sx() < c.tx) return; // already behind her
  yield* until(c, () => sx() - c.tx < 1.4, IN_RIGHT, 600, 'the stone to come close');
  for (let t = 0; t < 16; t++) yield IN_RIGHT | IN_JUMP;
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 120, 'the landing');
  if (sx() > c.tx) throw new Error(`${c.me.element} did not get over the stone`);
}

const stoneAtTop = (c) => { const s = c.ent('stone').s; return s.x >= 9 * TILE - 2 && s.x <= 9.4 * TILE && s.y <= 6 * TILE + 4; };
// floating at rest on the lake tile at the lip of the drop
const moored = (c) => { const s = c.ent('stone').s; return s.x >= 19.9 * TILE && s.x <= 20.9 * TILE && s.y >= 15 * TILE && s.y <= 15.3 * TILE && s.vx === 0; };

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // wait for the first stone to go down the drop, then go down after it (the updraft is off)
  yield* waitFlag(c, 'letGo');
  yield* until(c, () => c.ent('gt').s.open >= 60, 0, 600, 'the tripwire');
  // over the chimney onto the lake, then down the left column, where the updraft is off
  yield* until(c, () => c.me.grounded === 1 && c.tx < 21, IN_LEFT, 300, 'the lake');
  yield* until(c, () => c.me.grounded !== 1, IN_RIGHT, 60, 'the edge of the drop');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 18 * TILE - 1, IN_LEFT, 200, 'the bottom of the drop'); // hug the lake's side, clear of the chimney
  yield* interact(c); // the conveyor: the stone rides back to the lift
  // her gem is down the tunnel: the belt takes her there, and she walks back against it
  // the stone comes along the belt behind her: she rides ahead into the tall part of the tunnel and hops it
  yield* until(c, () => c.tx <= 15.5, IN_LEFT, 900, 'the tall part of the tunnel');
  yield* overTheStone(c);
  yield* until(c, () => c.tx >= 22.3, IN_RIGHT, 900, 'back against the belt');
  // the chimney (always on) lifts her to the ledge
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 15 * TILE + 2 && c.tx >= 23.3, IN_RIGHT, 400, 'the ledge');
  yield* go(c, 33);
  yield* waitFlag(c, 'stoneUp');
  yield* interact(c); // the updraft runs for six seconds
  yield* go(c, 23.5);
  yield* leap(c, 20); // down onto the lake
  yield* go(c, 21.5); // into the updraft
  c.flag('hover');
  yield* holdAt(c, 21.5, () => moored(c), 600, 'the stone to moor');
  // sideways into the chimney and up to the ledge again
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 15 * TILE + 2 && c.tx >= 23.3, IN_RIGHT, 400, 'the ledge');
  c.flag('ledge');
  // her gem hangs high in the hall on the way home
  yield* go(c, 27.6);
  for (let t = 0; t < 30; t++) yield IN_RIGHT | (t < 18 ? IN_JUMP : 0);
  yield* go(c, 36);
};

/** Up the stair from the pocket under the lift to the start room: one-way ledges every two rows. */
function* upTheStair(c) {
  yield* until(c, () => c.tx <= 6.9 && c.me.grounded === 1, IN_LEFT, 300, 'the foot of the stair');
  for (let n = 0; n < 12 && c.bottom > 7 * TILE + 1; n++) {
    const from = c.bottom;
    for (let t = 0; t < 22; t++) yield IN_JUMP;
    yield* until(c, () => c.me.grounded === 1, 0, 120, 'a stair landing');
    if (c.bottom >= from) throw new Error(`earth did not climb from row ${from / TILE}`);
  }
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // the stone goes down the shaft onto the lift, and comes up at the head of the slope
  yield* until(c, () => c.ent('stone').s.y > 7 * TILE, IN_RIGHT, 600, 'the stone into the shaft');
  yield* go(c, 7.5);
  yield* until(c, () => stoneAtTop(c), 0, 900, 'the stone to come up the lift');
  // the first one has to go: only something heavy falling down the drop unlocks the blower
  yield* until(c, () => c.ent('stone').s.x > 10.5 * TILE, IN_RIGHT, 300, 'the first push');
  c.flag('letGo');
  // after it, across the top of the shaft before the lift sinks, and down the slope
  yield* until(c, () => c.tx >= 11, IN_RIGHT, 300, 'the head of the slope');
  yield* go(c, 17);
  // his gem is in the tunnel: once the stone is riding the lift, down the drop and along the belt
  yield* until(c, () => c.ent('stone').s.x < 9.5 * TILE && c.ent('stone').s.y < 17 * TILE, 0, 1500, 'the stone on the lift');
  for (let t = 0; t < 60; t++) yield IN_RIGHT | (t > 8 && t < 26 ? IN_JUMP : 0);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE - 1, IN_RIGHT, 300, 'the bottom of the drop');
  yield* until(c, () => c.tx <= 16.5, IN_LEFT, 300, 'his gem in the tunnel');
  // the stone holds the lift up at the top: he goes into the pocket under it, and up the stair
  yield* until(c, () => c.tx <= 9.6 && c.bottom >= 21 * TILE - 1, IN_LEFT, 400, 'the pocket under the lift');
  c.flag('pocket');
  yield* upTheStair(c);
  yield* go(c, 7.5);
  yield* until(c, () => stoneAtTop(c), 0, 900, 'the stone at the top');
  c.flag('stoneUp');
  yield* waitFlag(c, 'hover');
  yield* until(c, () => c.ent('stone').s.x > 10.5 * TILE, IN_RIGHT, 300, 'the push');
  yield* until(c, () => moored(c), 0, 600, 'the mooring');
  // after it: into the shaft, up on the lift, down the slope
  yield* until(c, () => c.tx >= 12, IN_RIGHT, 900, 'the slope');
  yield* go(c, 19);
  yield* waitFlag(c, 'ledge');
  yield* go(c, 20); // onto the floating stone
  yield* leap(c, 24); // to the ledge
  yield* go(c, 26);
};

// ---- shortcuts that must fail ----

/** Earth sends the stone straight down and tries to cross on it wherever it ends up. */
const earthStraight = function* (c) {
  yield* until(c, () => c.ent('stone').s.y > 7 * TILE, IN_RIGHT, 600, 'the stone into the shaft');
  yield* go(c, 7.5);
  yield* until(c, () => stoneAtTop(c), 0, 900, 'the stone to come up the lift');
  yield* until(c, () => c.ent('stone').s.x > 10.5 * TILE, IN_RIGHT, 300, 'the push');
  yield* until(c, () => c.tx >= 12, IN_RIGHT, 900, 'the slope');
  yield* go(c, 19);
  yield* go(c, 20); // onto the stone, if it is there
  yield* leap(c, 24);
  yield* go(c, 26);
};
/** Water stands on the lake itself, in the stone's way. */
const waterOnTheLake = function* (c) {
  yield* until(c, () => c.me.grounded === 1 && c.tx < 21, IN_LEFT, 300, 'the lake');
  yield* holdAt(c, 20.5, () => false, 5000, 'nothing');
};
/** Water hangs in the always-on chimney instead of the timed updraft. */
const waterInTheChimney = function* (c) {
  yield* go(c, 23.5);
  yield* holdAt(c, 22.5, () => false, 5000, 'nothing');
};
/** Earth jumps the lake from the bank, with no stone. */
const earthJumpsTheLake = function* (c) {
  yield* until(c, () => c.ent('stone').s.y > 7 * TILE, IN_RIGHT, 600, 'the stone into the shaft');
  yield* go(c, 7.5);
  yield* until(c, () => stoneAtTop(c), 0, 900, 'the stone to come up the lift');
  yield* until(c, () => c.ent('stone').s.x > 10.5 * TILE, IN_RIGHT, 300, 'the push');
  yield* until(c, () => c.tx >= 12, IN_RIGHT, 900, 'the slope');
  yield* go(c, 17);
  for (let t = 0; t < 60; t++) yield IN_RIGHT | (t > 8 && t < 26 ? IN_JUMP : 0);
  yield* go(c, 26);
};
/** Earth lets the first stone go and waits at the top for it to come round. */
const earthLetsGo = function* (c) {
  yield* until(c, () => c.ent('stone').s.y > 7 * TILE, IN_RIGHT, 600, 'the stone into the shaft');
  yield* go(c, 7.5);
  yield* until(c, () => stoneAtTop(c), 0, 900, 'the stone to come up the lift');
  yield* until(c, () => c.ent('stone').s.x > 10.5 * TILE, IN_RIGHT, 300, 'the first push');
  yield* go(c, 7.5);
  c.flag('letGo');
  yield* until(c, () => stoneAtTop(c), 0, 3000, 'the stone to come round again');
  yield* until(c, () => c.ent('stone').s.x > 10.5 * TILE, IN_RIGHT, 300, 'the push');
  yield* until(c, () => c.tx >= 12, IN_RIGHT, 900, 'the slope');
  yield* go(c, 20);
  yield* leap(c, 24);
  yield* go(c, 26);
};
/** Water starts the conveyor and lets it carry her ahead of the stone, all the way to the lift. */
const waterRidesTheBelt = function* (c) {
  yield* waitFlag(c, 'letGo');
  yield* until(c, () => c.ent('gt').s.open >= 60, 0, 600, 'the tripwire');
  yield* until(c, () => c.me.grounded === 1 && c.tx < 21, IN_LEFT, 300, 'the lake');
  yield* until(c, () => c.me.grounded !== 1, IN_RIGHT, 60, 'the edge of the drop');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 18 * TILE - 1, IN_LEFT, 200, 'the bottom of the drop');
  yield* interact(c);
  yield* until(c, () => c.tx <= 9.5, IN_LEFT, 900, 'the lift');
  yield* until(c, () => c.bottom <= 7 * TILE + 2, 0, 900, 'the top of the lift');
  yield* go(c, 12);
  yield* until(c, () => false, 0, 3000, 'nothing');
};
const waterIdle = function* (c) { yield* until(c, () => false, 0, 6000, 'nothing'); };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['water', 'earth'],
    scripts: { water, earth },
    shortcuts: [
      { name: 'Water rides the conveyor ahead of the stone onto the lift', scripts: { water: waterRidesTheBelt, earth: earthLetsGo } },
      { name: 'Water stops the stone standing on the lake', scripts: { water: waterOnTheLake, earth: earthStraight } },
      { name: 'Water stops the stone from the always-on chimney', scripts: { water: waterInTheChimney, earth: earthStraight } },
      { name: 'Earth jumps the lake from the bank', scripts: { water: waterIdle, earth: earthJumpsTheLake } },
    ],
  }],
  roles: {
    'water,earth': {
      water: 'Starts the conveyor, switches the updraft on from the far ledge and hangs in it at the lip of the drop to stop the stone.',
      earth: 'Lets the first stone go to unlock the blower, sends it down again on cue, and jumps from it to the ledge.',
    },
  },
};
