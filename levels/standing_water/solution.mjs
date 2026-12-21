// Standing Water: the bridge is a lift that stands at the level of the banks only while something
// stands in the water of the channel under the start bank, and the plate over that water also
// opens the gate into the far hall. Only Water can stand in water, so she holds up a bridge she can
// never cross. Her only relief is the crate floating in Fire's lava at the far end, which is also
// what props her own home door open. Fire fetches it from behind the gate she is holding and has to
// carry it all the way back over the bridge to the start, where it drops into her water beside
// her: the bridge never moves. At the end Fire sits in the lava where the crate used to float, and
// that opens her home.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, FOREVER, go, until, waitFlag, jump, runJump, drop } from '../../kit.mjs';

export const ent = (c, id) => c.ent(id).s;
export const liftAt = (c, row) => Math.abs(ent(c, 'bridge').y - row * TILE) < 1;
export const gateOpen = (c) => ent(c, 'gate').open >= TILE;
export const crate = (c) => ent(c, 'crate');
export const wellOn = (c) => ent(c, 'well').on === 1;

/** Water: stop over the drop at the left end of the start bank and fall into her channel. */
export function* waterDropsIn(c) {
  yield* go(c, 3, { noHop: true, tol: 2 }); // stop over it (walking on, she would cross it)
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * TILE, 0, 200, 'Water to drop into the water');
  yield* go(c, 6, { noHop: true }); // under the low roof, out of the drop's way
  c.flag('pier');
}

/** Water: out of the channel onto the ledge and up through the grating onto the start bank. */
export function* waterClimbsOut(c) {
  yield* until(c, () => c.player('fire').x > 8.5 * TILE || c.player('fire').y > 14 * TILE, 0, 1200, 'Fire to be off the grating');
  yield* jump(c, 1, { steerUntil: 7.4 }); // onto the ledge
  if (c.bottom !== 16 * TILE) throw new Error(`Water missed the ledge (feet ${c.bottom / TILE})`);
  yield* go(c, 7, { noHop: true, tol: 3 });
  yield* jump(c, 0); // up through the grating
  if (c.bottom !== 14 * TILE) throw new Error(`Water did not come up through the grating (feet ${c.bottom / TILE})`);
}

/** Water: the gem over the bank, then across the bridge and through the gate, to the loft by her home. */
export function* waterGoesHome(c) {
  yield* go(c, 5, { noHop: true, tol: 4 });
  yield* jump(c, 0); // the gem over the start bank
  yield* until(c, () => c.player('fire').x > 24 * TILE, 0, 2000, 'Fire to be through the tunnel');
  yield* go(c, 25, { noHop: true });
  yield* jump(c, -1, { steerUntil: 22.5 });
  if (c.bottom !== 12 * TILE) throw new Error(`Water missed the loft (feet ${c.bottom / TILE})`);
  yield* until(c, () => ent(c, 'home').open >= 3 * TILE - 2, 0, 2000, 'Fire to open her home');
  yield* go(c, 19, { noHop: true });
}

/** Fire: across the bridge while Water holds it up, through the gate, round the crate in the canal. */
export function* fireFetches(c) {
  yield* until(c, () => liftAt(c, 14) && gateOpen(c), 0, 1200, 'Water to hold the bridge up');
  yield* go(c, 27, { noHop: true });
  yield* jump(c, 1, { steerUntil: 29.6 }); // over the floating crate
}

/** Fire: push the crate all the way back, through the gate and over the bridge, into the drop at the start. */
export function* fireBringsItHome(c) {
  yield* until(c, () => crate(c).y > 15 * TILE || c.me.x <= 4 * TILE + 1, IN_LEFT, 2500, 'the crate to drop into the channel');
  for (let t = 0; t < 60 && crate(c).y < 17 * TILE; t++) yield 0; // floating (or on a head, if Water stood under the drop)
  c.flag('crate-in');
  yield* go(c, 9, { noHop: true }); // out of Water's way, onto the bridge
  yield* until(c, () => c.player('water').y + 30 === 14 * TILE, 0, 900, 'Water to come up');
  yield* go(c, 28.5, { noHop: true });
}

/** Fire: to the seat in the lava, wait for Water, then home. */
export function* fireSitsThenHome(c) {
  yield* go(c, 28, { noHop: true, tol: 3 }); // the seat, where the crate used to float
  yield* until(c, () => c.player('water').inDoor === 1, 0, 2000, 'Water to get home');
  yield* jump(c, 1, { steerUntil: 31.3 }); // from the seat, up to the gem over the belt
  yield* go(c, 26, { noHop: true });
}

const water = function* (c) {
  yield* waterDropsIn(c);
  yield* waitFlag(c, 'crate-in');
  yield* waterClimbsOut(c);
  yield* waterGoesHome(c);
};

const fire = function* (c) {
  yield* fireFetches(c);
  yield* fireBringsItHome(c);
  yield* fireSitsThenHome(c);
};

// ---- Shortcuts that must fail ------------------------------------------------------------------

/** Water, out of her channel: try to walk over to the middle bank and on into the far hall. */
function* waterWalksOver(c) {
  yield* waterClimbsOut(c);
  yield* go(c, 26, { noHop: true });
}

/** 1. Fire holds the gate up on his head, so Water can come over without the crate. */
const fireHoldsGate = function* (c) {
  yield* until(c, () => liftAt(c, 14) && gateOpen(c), 0, 1200, 'Water to hold the bridge up');
  yield* go(c, 17, { noHop: true, tol: 2 });
  c.flag('fire-under-gate');
  yield* until(c, () => c.player('water').x > 18 * TILE, 0, FOREVER, 'Water to come through');
  yield* go(c, 26, { noHop: true });
};
const waterLeavesUnderHeldGate = function* (c) {
  yield* waterDropsIn(c);
  yield* waitFlag(c, 'fire-under-gate');
  yield* waterWalksOver(c);
};

/** 2. Water jumps the open shaft from the start bank. */
const waterJumpsShaft = function* (c) {
  yield* until(c, () => c.player('fire').x < 3 * TILE, 0, 600, 'Fire to stand back');
  yield* runJump(c, 4, 7, 13);
  yield* go(c, 26, { noHop: true });
};
const fireWaits = function* (c) {
  yield* go(c, 2.3, { tol: 4 }); // over Water and the drop, out of her run-up
  yield* until(c, () => false, 0, FOREVER, 'nothing');
};

/** 3. The crate rides the lowered bridge down and is pushed into the water from the bottom of the shaft. */
const fireRidesTheCrateDown = function* (c) {
  yield* fireFetches(c);
  yield* until(c, () => crate(c).x <= 10 * TILE + 8, IN_LEFT, 1500, 'the crate to reach the bridge');
  yield* jump(c, -1, { steerUntil: 7.5 }); // over the crate, onto the start bank
  yield* go(c, 9, { noHop: true }); // back onto the bridge, on the crate's near side, and ride it down
  c.flag('crate-aboard');
  yield* until(c, () => liftAt(c, 17), 0, 900, 'the bridge to come down');
  yield* until(c, () => c.tx >= 9, IN_RIGHT, 120, 'Fire to get round to the far side');
  yield* until(c, () => crate(c).x <= 8 * TILE || false, IN_LEFT, 300, 'the crate to go into the water from the shaft');
  yield* until(c, () => ent(c, 'well').on === 1, IN_LEFT, 600, 'the crate to reach the water');
};
const waterLetsTheBridgeDown = function* (c) {
  yield* waterDropsIn(c);
  yield* waitFlag(c, 'crate-aboard');
  yield* waterClimbsOut(c);
  yield* until(c, () => ent(c, 'well').on === 1 && liftAt(c, 14), 0, 1500, 'the crate to hold the bridge');
  yield* go(c, 26, { noHop: true });
};

/** 4. Fire props the sinking bridge on his head, and Water jumps from it to the middle bank. */
const fireProps = function* (c) {
  yield* until(c, () => liftAt(c, 14), 0, 600, 'the bridge to rise');
  yield* go(c, 7, { noHop: true, tol: 3 });
  yield* drop(c); // through the grating onto the ledge
  yield* go(c, 9.5, { noHop: true }); // off the ledge onto the shaft floor, under the bridge
  c.flag('prop');
  yield* until(c, () => false, 0, FOREVER, 'nothing');
};
const waterJumpsFromProppedBridge = function* (c) {
  yield* waterDropsIn(c);
  yield* waitFlag(c, 'prop');
  yield* jump(c, 1, { steerUntil: 7.4 }); // onto the ledge; the bridge sinks onto Fire
  yield* until(c, () => ent(c, 'bridge').y > 16.3 * TILE, 0, 600, 'the bridge to settle on Fire');
  yield* wait30(c);
  yield* go(c, 10.5, { noHop: true }); // onto the propped bridge
  yield* jump(c, 1, { steerUntil: 13 }); // for the middle bank
  if (c.bottom !== 14 * TILE) throw new Error(`Water could not jump from the propped bridge to the bank (feet ${(c.bottom / TILE).toFixed(2)})`);
  yield* go(c, 26, { noHop: true });
};
function* wait30(c) { for (let t = 0; t < 30; t++) yield 0; }

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [
        { name: 'Fire holds the gate up on his head while Water climbs out and walks over', scripts: { fire: fireHoldsGate, water: waterLeavesUnderHeldGate } },
        { name: 'Water jumps the open shaft from the start bank', scripts: { fire: fireWaits, water: waterJumpsShaft } },
        { name: 'The crate rides the lowered bridge down and goes into the water from the shaft', scripts: { fire: fireRidesTheCrateDown, water: waterLetsTheBridgeDown } },
        { name: 'Fire props the sinking bridge on his head, Water jumps from it to the middle bank', scripts: { fire: fireProps, water: waterJumpsFromProppedBridge } },
      ],
    },
  ],
};
