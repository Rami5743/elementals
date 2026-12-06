// Leg Up — Water + Air. Plain scripts, sequenced with flags.
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_INTERACT, TILE, go, jump, drop, until, waitFlag } from '../../kit.mjs';

const FLOOR = 17 * TILE;
// LEGUP_PROOF=west|gate1|step replaces the recorded run with one that first pushes the crate
// backwards into a corner, recovers it as a hat from the grating there, and then finishes.
const PROOF = typeof process !== 'undefined' ? process.env.LEGUP_PROOF : undefined; // the hall's floor (feet of anyone standing in it)
const LEDGE = 14 * TILE; // the top of both lofts' wooden ledges
const open = (c, id) => c.ent(id).s.open;
const boxX = (c) => c.ent('box').s.x / TILE; // left edge of the crate, in tiles
const boxY = (c) => c.ent('box').s.y / TILE;
const airX = (c) => (c.player('air').x + 10) / TILE;

/** A short jump steered to land centred on tile x. */
function* hop(c, x, hold = 16) {
  for (let i = 0; i < 4; i++) yield 0;
  let h = hold;
  for (let t = 0; t < 120; t++) {
    const d = x - c.tx;
    const dir = d > 0.08 ? IN_RIGHT : d < -0.08 ? IN_LEFT : 0;
    yield dir | (h-- > 0 ? IN_JUMP : 0);
    if (t > 6 && c.me.grounded === 1) return;
  }
  throw new Error(`${c.me.element} could not hop to ${x} (at ${c.tx.toFixed(2)})`);
}

/** Air hops onto the crate standing in a doorway and settles on it over the door column. */
function* mount(c, doorX) {
  yield* hop(c, doorX + 0.5, 14);
  if (c.bottom > FLOOR - 12) throw new Error(`air did not get onto the crate (at ${c.tx.toFixed(2)})`);
}

/** Water climbs into a loft (ledge at x=l) from a step under the ledge, and holds its button. */
function* holdButton(c, l, stepX, upX, flagDone) {
  yield* until(c, () => c.has('step' + l), 0, 3000, 'a step under the ledge');
  const sx = stepX();
  yield* go(c, c.tx < sx ? sx - 1.3 : sx + 1.3);
  yield* until(c, () => c.me.vx === 0 && c.me.grounded === 1, 0, 60, 'settle');
  yield* hop(c, sx, 22);
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'stand on the step');
  if (c.bottom > FLOOR - 12) throw new Error(`water missed the step at ${sx.toFixed(2)} (at ${c.tx.toFixed(2)})`);
  yield* hop(c, upX ?? sx, 30);
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= LEDGE, 0, 120, 'land on the ledge');
  c.flag('up' + l);
  yield* go(c, l + 3.5); // onto the rim
  yield* go(c, l + 5.5); // onto the water, under the low roof, at the button
  yield* until(c, () => c.has(flagDone), IN_INTERACT, 3000, flagDone);
}

/** Water climbs back down from the loft at ledge x=l. */
function* climbDown(c, l) {
  yield* go(c, l + 3.3);
  yield* go(c, l + 1.5); // off the rim onto the ledge
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'land on ledge');
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= FLOOR, 0, 120, 'reach the floor');
}

/** Air: drop through the grating, walk under the crate standing on it, and come up wearing it. */
function* putOnHat(c, inPocket = false) {
  if (!inPocket) {
    yield* drop(c);
    yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE, 0, 120, 'land in the pocket');
  }
  const cx = () => boxX(c) + 0.45;
  yield* until(c, () => Math.abs(c.tx - cx()) < 0.1, c.tx < cx() ? IN_RIGHT : IN_LEFT, 120, 'get under the crate');
  yield* until(c, () => c.me.vx === 0, 0, 30, 'stop');
  yield* hop(c, cx(), 30);
  if (boxY(c) > c.me.y / TILE) throw new Error(`the crate did not go on as a hat (crate y ${boxY(c).toFixed(2)})`);
}

function* water(c) {
  // the gem over the crate: only from a leg up (the crate, or Air)
  yield* go(c, 9.4, { tol: 2 });
  yield* hop(c, 10.45, 14);
  yield* hop(c, 10.45, 30);
  if (!c.state.gems.water) throw new Error('water missed her gem');
  yield* go(c, 8.0);
  c.flag('wgem');
  yield* go(c, 1.4);
  // Gate 1: climb Air into the first loft and hold the button while Air props the gate up on the crate.
  yield* holdButton(c, 1, () => airX(c), null, 'mounted1');
  yield* climbDown(c, 1);
  // push the crate, with Air riding on it, under gate 1 ...
  yield* until(c, () => c.tx >= 13.5, IN_RIGHT, 900, 'push the crate under gate 1');
  c.flag('g1done');
  if (PROOF === 'gate1') {
    yield* waterGate1Prelude(c);
  } else {
    // ... and on to the foot of the step, where it stands on the grating
    yield* until(c, () => c.tx >= 15.7, IN_RIGHT, 600, 'push the crate to the step');
    // hold the plate: with the hat on, Air is the tall one and has to hold gate 2 for me
    yield* go(c, 13.4);
    c.flag('clearstep');
    yield* waitFlag(c, 'inpocket');
    yield* go(c, 14.5);
  }
  c.flag('p2');
  yield* waitFlag(c, 'hat2');
  yield* go(c, 16.2);
  yield* hop(c, 18.5, 14);
  yield* go(c, 19.55, { tol: 3 });
  c.flag('behind2');
  yield* until(c, () => c.tx >= 21.4, IN_RIGHT, 600, 'pass under gate 2');
  yield* go(c, 21.5);
  // Gate 3: climb into the second loft from Air's head and hold its button
  yield* holdButton(c, 24, () => airX(c), 24.6, 'hatted');
  yield* climbDown(c, 24);
  yield* go(c, 33.5);
  yield* hop(c, 35.4, 14);
  yield* go(c, 35.55, { tol: 3 });
  c.flag('behind3');
  yield* until(c, () => c.tx >= 37.0, IN_RIGHT, 600, 'pass under gate 3');
  yield* go(c, 37.0);
  yield* until(c, () => c.me.inDoor === 1 && c.player('air').inDoor === 1, 0, 600, 'both home');
}

function* air(c) {
  // be Water's leg up into the first loft (once she is back from her gem)
  yield* waitFlag(c, 'wgem');
  yield* until(c, () => c.player('water').x / TILE < 5, 0, 600, 'Water back west');
  yield* hop(c, 9.4, 22); // over the crate, not pushing it
  yield* go(c, 2.6);
  c.flag('step1');
  yield* until(c, () => c.has('up1'), 0, 1200, 'Water up in the loft');
  if (PROOF === 'west') yield* airWestPrelude(c);
  // Gate 1: push the crate into the doorway once Water holds it open, and stand on it.
  yield* until(c, () => open(c, 'g1') >= 90, 0, 1200, 'gate 1 to open');
  yield* go(c, 9.4);
  yield* until(c, () => c.tx >= 10.9, IN_RIGHT, 600, 'push the crate under gate 1');
  yield* mount(c, 12);
  c.flag('mounted1');
  // off the crate onto the high floor, then back over it to the grating once Water is on the plate
  yield* waitFlag(c, 'g1done');
  if (PROOF === 'gate1') {
    yield* airGate1Prelude(c);
  } else {
    yield* hop(c, 18.5, 18);
    yield* waitFlag(c, 'clearstep');
    yield* until(c, () => c.tx <= 15.75 && c.me.grounded === 1 && c.bottom >= FLOOR, IN_LEFT, 300, 'walk off the step, over the crate, onto the grating');
    yield* until(c, () => c.me.vx === 0, 0, 30, 'stop');
    yield* until(c, () => c.tx >= 15.4, IN_RIGHT, 60, 'step back off the plate rock');
    yield* until(c, () => c.me.vx === 0, 0, 30, 'stop');
    // the gem in the pocket under the plate, then come up under the crate wearing it
    yield* drop(c);
    yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE, 0, 120, 'land in the pocket');
    c.flag('inpocket');
    yield* go(c, 13.5);
    yield* putOnHat(c, true);
  }
  // up the step and under gate 2, wearing the crate
  if (c.tx < 15.5) yield* hop(c, 15.9, 22);
  yield* hop(c, 18.3, 16);
  yield* until(c, () => open(c, 'g2') >= 90, 0, 600, 'gate 2 to open');
  yield* go(c, 20.5);
  c.flag('hat2');
  yield* waitFlag(c, 'behind2');
  // out from under the gate; Water follows under it
  yield* go(c, 25.5);
  yield* until(c, () => c.player('water').x / TILE > 20.9, 0, 600, 'Water past');
  // the hat comes off on this grating: the passage under the loft is too low to wear it through
  if (PROOF === 'step') yield* airStepPrelude(c);
  yield* putOffHat(c, 23.6);
  c.flag('c_done');
  // be Water's leg up into the second loft
  c.flag('step24');
  yield* until(c, () => c.has('up24'), 0, 1200, 'Water up in the second loft');
  // push it through the low passage to the last step and put it on again
  yield* until(c, () => c.tx >= 33.6, IN_RIGHT, 900, 'push the crate to the last step');
  yield* putOnHat(c);
  yield* until(c, () => open(c, 'g3') >= 90, 0, 1200, 'gate 3 to open');
  yield* hop(c, 35.6, 16);
  yield* go(c, 36.5);
  c.flag('hatted');
  yield* waitFlag(c, 'behind3');
  yield* go(c, 38.0);
  yield* until(c, () => c.me.inDoor === 1, 0, 60, 'home');
  yield* until(c, () => c.player('water').inDoor === 1, 0, 600, 'Water home');
}

/** Air: drop through the grating (the crate stays lying on it) and come back up beside it, on its left. */
function* putOffHat(c, lx) {
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE, 0, 120, 'land in the pocket');
  yield* until(c, () => c.tx <= lx + 0.2, IN_LEFT, 120, 'get clear of the crate');
  yield* until(c, () => c.me.vx === 0, 0, 30, 'stop');
  yield* hop(c, lx, 30);
  if (c.bottom > FLOOR) throw new Error(`air did not come back up (at ${c.tx.toFixed(2)})`);
}

// ---- Recovery proofs (run with LEGUP_PROOF=...) -------------------------------------------
// Each pushes the crate backwards into a corner where nobody can stand behind it, lifts it out
// as a hat from the grating that floors that corner, and then finishes the level as normal.

function* comeUp(c, x) {
  yield* until(c, () => Math.abs(c.tx - x) < 0.12, c.tx < x ? IN_RIGHT : IN_LEFT, 300, 'walk in the pocket');
  yield* until(c, () => c.me.vx === 0, 0, 30, 'stop');
  yield* hop(c, x, 30);
  if (c.bottom > FLOOR) throw new Error(`${c.me.element} did not come up at ${x}`);
}
function* intoPocket(c) {
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE, 0, 120, 'land in the pocket');
}
function* wedge(c, dx, limit, what) {
  yield* until(c, () => boxX(c) <= limit && c.me.vx === 0, IN_LEFT, 900, what);
  for (let t = 0; t < 20; t++) yield IN_LEFT;
  if (boxX(c) > limit + 0.05) throw new Error(`crate not wedged: ${what}`);
}

// West wall of the first hall (while Water holds the first button).
function* airWestPrelude(c) {
  yield* go(c, 9.4);
  yield* hop(c, 11.5, 22); // round to the crate's east side
  yield* wedge(c, -1, 1.05, 'push the crate into the west corner');
  yield* intoPocket(c);
  yield* putOnHat(c, true);
  yield* go(c, 3.0, { tol: 3 });
  yield* intoPocket(c); // the crate stays on the grating, a tile and a half out of the corner
  yield* comeUp(c, 1.45);
  yield* until(c, () => boxX(c) >= 10.0, IN_RIGHT, 900, 'push the crate back to its place');
}

// Against gate 1, from the second hall.
function* waterGate1Prelude(c) {
  yield* waitFlag(c, 'b_air_up');
  yield* hop(c, 15.9, 24); // over the crate
  yield* hop(c, 19.6, 18); // up onto the high floor, out of the way
  c.flag('b_hidden');
  yield* waitFlag(c, 'b_hat');
  yield* go(c, 14.5);
}
function* airGate1Prelude(c) {
  yield* hop(c, 18.5, 18);
  c.flag('b_air_up');
  yield* waitFlag(c, 'b_hidden');
  yield* until(c, () => c.tx <= 15.6 && c.me.grounded === 1 && c.bottom >= FLOOR, IN_LEFT, 300, 'come down off the step');
  yield* wedge(c, -1, 13.05, 'push the crate back against gate 1');
  yield* until(c, () => c.tx >= 15.6, IN_RIGHT, 120, 'off the plate rock');
  yield* until(c, () => c.me.vx === 0, 0, 30, 'stop');
  yield* intoPocket(c);
  yield* putOnHat(c, true); // the corner tile is a grating: the wedged crate comes out as a hat
  c.flag('b_hat');
  yield* waitFlag(c, 'p2');
}

// Against the first step's wall, from the third hall (Water already up in the second loft).
function* airStepPrelude(c) {
  yield* go(c, 23.6, { tol: 3 });
  c.flag('step24'); // be her leg up, hat and all
  yield* until(c, () => c.has('up24'), 0, 1200, 'Water up in the second loft');
  yield* go(c, 22.6, { tol: 3 });
  yield* intoPocket(c); // put the crate down further west than usual
  yield* comeUp(c, 24.45);
  yield* wedge(c, -1, 21.05, 'push the crate against the step wall');
  yield* intoPocket(c);
  yield* putOnHat(c, true);
  yield* go(c, 25.5);
}

// ---- Shortcuts that must fail ---------------------------------------------------------------

/** Water: climb Air into loft 1, hold gate 1 until Air says it is under it, then try to follow. */
function* waterTriesGate1(c) {
  yield* holdButton(c, 1, () => airX(c), null, 'propped');
  yield* climbDown(c, 1);
  yield* go(c, 13.5, { max: 900 }); // hops over Air if Air is in the way
}
/** Air stands under gate 1 bare-headed: the gate comes down to 28 px, and Water is 30. */
function* airBareUnderGate1(c) {
  yield* until(c, () => c.state.tick > 60 && c.me.grounded === 1, 0, 120, 'settle');
  yield* hop(c, 9.4, 22);
  yield* go(c, 2.6);
  c.flag('step1');
  yield* until(c, () => c.has('up1'), 0, 1200, 'Water up in the loft');
  yield* until(c, () => open(c, 'g1') >= 90, 0, 1200, 'gate 1 to open');
  yield* go(c, 9.4);
  yield* hop(c, 11.5, 22); // over the crate
  yield* go(c, 12.5);
  c.flag('propped');
  for (;;) yield 0;
}
/** The crate alone in the doorway of gate 1: it holds the gate at 28 px too. */
function* airCrateAloneUnderGate1(c) {
  yield* until(c, () => c.state.tick > 60 && c.me.grounded === 1, 0, 120, 'settle');
  yield* hop(c, 9.4, 22);
  yield* go(c, 2.6);
  c.flag('step1');
  yield* until(c, () => c.has('up1'), 0, 1200, 'Water up in the loft');
  yield* until(c, () => open(c, 'g1') >= 90, 0, 1200, 'gate 1 to open');
  yield* go(c, 9.4);
  yield* until(c, () => c.tx >= 10.9, IN_RIGHT, 600, 'push the crate under gate 1');
  c.flag('propped'); // leave the crate as the prop
  for (;;) yield 0;
}

/** Water: the swap at gate 2 — Air (wearing the crate) holds the plate, Water goes under the gate. */
function* waterSwapsAtGate2(c) {
  yield* go(c, 1.4);
  yield* holdButton(c, 1, () => airX(c), null, 'mounted1');
  yield* climbDown(c, 1);
  yield* until(c, () => c.tx >= 13.5, IN_RIGHT, 900, 'push the crate under gate 1');
  c.flag('g1done');
  yield* until(c, () => c.tx >= 15.7, IN_RIGHT, 600, 'push the crate to the step');
  yield* hop(c, 16.55, 14); // onto the crate
  yield* hop(c, 19.6, 18); // and up onto the high floor, out of Air's way
  c.flag('clear');
  yield* waitFlag(c, 'p2a');
  yield* until(c, () => open(c, 'g2') >= 90, 0, 600, 'gate 2 to open');
  yield* go(c, 20.5, { tol: 3 });
  c.flag('wunder');
  yield* until(c, () => airX(c) > 19.0, 0, 900, 'Air at the gate');
  yield* go(c, 22.6);
  yield* until(c, () => airX(c) > 21.4, 0, 900, 'Air through gate 2');
  // then gate 3 as before, but Air has no crate any more
  yield* go(c, 21.5);
  yield* holdButton(c, 24, () => airX(c), 24.6, 'hatted');
  yield* climbDown(c, 24);
  yield* go(c, 33.5);
  yield* hop(c, 35.4, 14);
  yield* go(c, 35.55, { tol: 3 });
  c.flag('behind3');
  yield* until(c, () => c.tx >= 37.0, IN_RIGHT, 600, 'pass under gate 3');
  yield* go(c, 37.0);
  for (;;) yield 0;
}
function* airSwapsAtGate2(c) {
  yield* until(c, () => c.state.tick > 60 && c.me.grounded === 1, 0, 120, 'settle');
  yield* hop(c, 9.4, 22);
  yield* go(c, 2.6);
  c.flag('step1');
  yield* until(c, () => c.has('up1'), 0, 1200, 'Water up in the loft');
  yield* until(c, () => open(c, 'g1') >= 90, 0, 1200, 'gate 1 to open');
  yield* go(c, 9.4);
  yield* until(c, () => c.tx >= 10.9, IN_RIGHT, 600, 'push the crate under gate 1');
  yield* mount(c, 12);
  c.flag('mounted1');
  yield* waitFlag(c, 'g1done');
  yield* hop(c, 18.5, 18);
  yield* waitFlag(c, 'clear');
  yield* until(c, () => c.tx <= 15.75 && c.me.grounded === 1 && c.bottom >= FLOOR, IN_LEFT, 300, 'walk off the step, over the crate, onto the grating');
  yield* until(c, () => c.me.vx === 0, 0, 30, 'stop');
  yield* until(c, () => c.tx >= 15.4, IN_RIGHT, 60, 'step back off the plate rock');
  yield* until(c, () => c.me.vx === 0, 0, 30, 'stop');
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE, 0, 120, 'land in the pocket');
  yield* go(c, 13.5);
  yield* putOnHat(c, true);
  // wearing the crate, hold the plate instead of the gate
  yield* hop(c, 14.5, 16);
  c.flag('p2a');
  yield* waitFlag(c, 'wunder');
  // follow Water under gate 2 (the gate rests on her at 30 px; the hat does not fit)
  yield* go(c, 16.2);
  yield* hop(c, 18.5, 14);
  yield* until(c, () => c.tx >= 21.4, IN_RIGHT, 900, 'follow under gate 2');
  // past gate 2 without the crate: be the leg up, then try gate 3 bare-headed
  yield* go(c, 23.6);
  c.flag('step24');
  yield* until(c, () => c.has('up24'), 0, 1200, 'Water up in the second loft');
  yield* until(c, () => open(c, 'g3') >= 90, 0, 1200, 'gate 3 to open');
  yield* go(c, 33.5);
  yield* hop(c, 35.6, 16);
  yield* go(c, 36.5);
  c.flag('hatted');
  yield* waitFlag(c, 'behind3');
  yield* go(c, 38.0);
  for (;;) yield 0;
}

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['water', 'air'],
      scripts: { water, air },
      shortcuts: [
        { name: 'Air holds gate 1 bare-headed for Water', scripts: { water: waterTriesGate1, air: airBareUnderGate1 }, maxTicks: 2400 },
        { name: 'the crate alone props gate 1 for Water', scripts: { water: waterTriesGate1, air: airCrateAloneUnderGate1 }, maxTicks: 2400 },
        { name: 'Water holds gate 2 for Air in the hat, then gate 3 without the crate', scripts: { water: waterSwapsAtGate2, air: airSwapsAtGate2 } },
      ],
    },
  ],
  roles: {
    'water,air': {
      water: 'Holds the two buttons in her own water, and pushes the crate (with Air on it) under the first gate.',
      air: 'Props Water\'s gates up: standing on the crate at the first, wearing it at the last. Holds the middle plate.',
    },
  },
};
