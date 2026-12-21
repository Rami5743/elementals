// Standing Water: the bridge is a lift that stands at the level of the banks only while something
// stands in the water at its foot (a pocket under the middle bank), and the plate over that water
// also opens the gate into the far hall. Only Water can stand in water, so she holds up a bridge
// she can never cross; the only thing that can relieve her is the crate floating in Fire's lava,
// which is also what props her own home door open. Fire fetches it from behind the gate she is
// holding and brings it onto the bridge, but the pocket can only be reached from the bridge's
// lowest stop, so the bridge has to come down first: Water lets go, and Fire rides the crate down,
// pushes it into the water and rides back up on the bridge it now holds. At the end Fire sits in
// the lava where the crate used to float, and that opens her home.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, FOREVER, go, until, waitFlag, jump, runJump, drop } from '../../kit.mjs';

export const ent = (c, id) => c.ent(id).s;
export const liftAt = (c, row) => Math.abs(ent(c, 'bridge').y - row * TILE) < 1;
export const gateOpen = (c) => ent(c, 'gate').open >= TILE;
export const crate = (c) => ent(c, 'crate');
export const wellOn = (c) => ent(c, 'well').on === 1;

/** Water: off the bank into the shaft (the bridge is down), and on into the pocket of water. */
export function* waterDropsIn(c) {
  yield* go(c, 10, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 17 * TILE, 0, 120, 'Water to land on the lowered bridge');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * TILE, IN_RIGHT, 120, 'Water to drop into the pocket');
  yield* go(c, 13, { noHop: true });
  c.flag('pier');
}

/** Water: let go of the bridge by stepping into the nook beside the pocket, off the plate. */
export function* waterStepsOff(c) {
  yield* go(c, 14, { noHop: true, tol: 4 });
  if (wellOn(c)) throw new Error('Water is still on the plate');
}

/** Water: once the crate holds the bridge up, through the grating and across, to the loft by her home. */
export function* waterGoesHome(c) {
  yield* until(c, () => wellOn(c) && liftAt(c, 14), 0, 2000, 'the crate to hold the bridge up');
  yield* go(c, 13, { noHop: true });
  yield* jump(c, -1, { steerUntil: 10.5 }); // over the floating crate onto the shaft floor
  if (c.bottom !== 18 * TILE) throw new Error(`Water did not reach the shaft floor (feet ${c.bottom / TILE})`);
  yield* go(c, 8.3, { noHop: true });
  yield* jump(c, -1, { steerUntil: 7.5 }); // onto the ledge
  if (c.bottom !== 16 * TILE) throw new Error(`Water missed the ledge (feet ${c.bottom / TILE})`);
  yield* go(c, 7, { noHop: true, tol: 3 });
  yield* jump(c, 0); // up through the grating
  if (c.bottom !== 14 * TILE) throw new Error(`Water did not come up through the grating (feet ${c.bottom / TILE})`);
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
  // push it out of the lava, back through the gate and onto the bridge
  yield* until(c, () => crate(c).x <= 10 * TILE + 8, IN_LEFT, 1500, 'the crate to reach the bridge');
  yield* jump(c, -1, { steerUntil: 8.6 }); // over the crate, to its far side
  if (c.bottom !== 14 * TILE || c.tx > 9.2) throw new Error(`Fire did not get round the crate (at ${c.tx.toFixed(2)})`);
  c.flag('crate-aboard');
}

/** Fire: ride the bridge down with the crate, push it into the pocket, ride back up. */
export function* fireDeliversCrate(c) {
  yield* until(c, () => liftAt(c, 17), 0, 1500, 'the bridge to come down');
  yield* until(c, () => crate(c).y > 18 * TILE || c.me.x + 22 >= 12 * TILE - 1, IN_RIGHT, 300, 'the crate to fall into the pocket');
  yield* until(c, () => liftAt(c, 14) && gateOpen(c), 0, 900, 'the crate to hold the bridge up');
}

/** Fire: to the seat in the lava, wait for Water, then home. */
export function* fireSitsThenHome(c) {
  yield* go(c, 28, { noHop: true, tol: 3 });
  yield* until(c, () => c.player('water').inDoor === 1, 0, 2000, 'Water to get home');
  yield* jump(c, 1, { steerUntil: 31.3 }); // from the seat, up to the gem over the belt
  yield* go(c, 26, { noHop: true });
}

const water = function* (c) {
  yield* waterDropsIn(c);
  yield* waitFlag(c, 'crate-aboard');
  yield* waterStepsOff(c);
  yield* waterGoesHome(c);
};

const fire = function* (c) {
  yield* fireFetches(c);
  yield* fireDeliversCrate(c);
  yield* fireSitsThenHome(c);
};

// ---- Shortcuts that must fail ------------------------------------------------------------------

/** Water: from the water in the pocket up onto the lowered bridge (steer left from the start). */
export function* pocketToBridge(c) {
  for (let t = 0; t < 30; t++) yield IN_JUMP | IN_LEFT;
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 60, 'Water to land');
  if (c.bottom !== 17 * TILE) throw new Error(`Water missed the bridge (feet ${(c.bottom / TILE).toFixed(2)})`);
}

/** Water, once she has let go: from the pocket onto the lowered bridge, and try to get up to the middle bank. */
function* waterClimbsForTheBank(c) {
  yield* until(c, () => liftAt(c, 17), 0, 900, 'the bridge to come down');
  yield* go(c, 13, { noHop: true });
  yield* pocketToBridge(c);
  yield* go(c, 10.5, { noHop: true });
  yield* jump(c, 1, { steerUntil: 13 }); // for the middle bank, three tiles up
  yield* go(c, 26, { noHop: true });
}

/** 1. Fire holds the gate up on his head, so Water can skip the crate. */
const fireHoldsGate = function* (c) {
  yield* until(c, () => liftAt(c, 14) && gateOpen(c), 0, 1200, 'Water to hold the bridge up');
  yield* go(c, 17, { noHop: true, tol: 2 });
  c.flag('fire-under-gate');
  yield* until(c, () => c.player('water').x > 18 * TILE, 0, FOREVER, 'Water to come through');
  yield* go(c, 26, { noHop: true });
};
const waterLetsGoUnderHeldGate = function* (c) {
  yield* waterDropsIn(c);
  yield* waitFlag(c, 'fire-under-gate');
  yield* waterStepsOff(c);
  yield* waterClimbsForTheBank(c);
};

/** 2. Water jumps the open shaft from the start bank. */
const waterJumpsShaft = function* (c) {
  yield* runJump(c, 4, 7, 13);
  yield* go(c, 26, { noHop: true });
};
const fireWaits = function* (c) {
  yield* go(c, 4, { noHop: true });
  yield* until(c, () => false, 0, FOREVER, 'nothing');
};

/** 3. Fire props the falling bridge on his head and Water jumps from it to the middle bank. */
const fireProps = function* (c) {
  yield* until(c, () => liftAt(c, 14), 0, 600, 'the bridge to rise');
  yield* go(c, 7, { noHop: true, tol: 3 });
  yield* drop(c); // through the grating onto the ledge
  yield* go(c, 9, { noHop: true }); // off the ledge onto the shaft floor, under the bridge
  c.flag('prop');
  yield* until(c, () => false, 0, FOREVER, 'nothing');
};
const waterJumpsFromProppedBridge = function* (c) {
  yield* waterDropsIn(c);
  yield* waitFlag(c, 'prop');
  // out of the pocket onto the shaft floor, over Fire, onto the ledge, while the bridge sinks onto Fire
  yield* jump(c, -1, { steerUntil: 11 });
  yield* jump(c, -1, { steerUntil: 7.6 });
  yield* jump(c, -1, { steerUntil: 7.4 });
  if (c.bottom !== 16 * TILE) throw new Error(`Water did not reach the ledge (feet ${(c.bottom / TILE).toFixed(2)})`);
  yield* until(c, () => ent(c, 'bridge').y > 16 * TILE && ent(c, 'bridge').vy === 0 || ent(c, 'bridge').y > 16.4 * TILE, 0, 600, 'the bridge to settle on Fire');
  yield* go(c, 10, { noHop: true }); // onto the propped bridge
  yield* jump(c, 1, { steerUntil: 13 }); // for the middle bank
  if (c.bottom !== 14 * TILE) throw new Error(`Water could not jump from the propped bridge to the bank (feet ${(c.bottom / TILE).toFixed(2)})`);
  yield* go(c, 26, { noHop: true });
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [
        { name: 'Fire holds the gate up on his head while Water lets go of the bridge', scripts: { fire: fireHoldsGate, water: waterLetsGoUnderHeldGate } },
        { name: 'Water jumps the open shaft from the start bank', scripts: { fire: fireWaits, water: waterJumpsShaft } },
        { name: 'Fire props the sinking bridge on his head, Water jumps from it to the middle bank', scripts: { fire: fireProps, water: waterJumpsFromProppedBridge } },
      ],
    },
  ],
};
