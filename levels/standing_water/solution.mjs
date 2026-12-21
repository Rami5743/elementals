// Standing Water: the lid over the pit is a bridge only while something stands on the water under
// it, and the same plate opens the gate into the far hall. Only Water can stand on that water, so
// she builds a road she cannot take; the only thing that can relieve her is the crate floating in
// Fire's lava, which is also what props her own home door open. Fire fetches it from behind the
// gate she is holding, waits with it at the pit's edge, and drops it in only after she has climbed
// out (the lid she holds shut is the one thing keeping it out of the pit). At the end Fire sits in
// the lava where the crate used to float, and that opens her home.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, waitFlag, jump } from '../../kit.mjs';

export const ent = (c, id) => c.ent(id).s;
export const lidShut = (c) => ent(c, 'lid').open === 0;
export const lidOpen = (c) => ent(c, 'lid').open >= 3 * TILE;
export const crate = (c) => ent(c, 'crate');
export const onWater = (c) => c.me.grounded === 1 && c.bottom === 18 * TILE;

/** Water: into the pit once the lid has gone, and onto the water in the pocket under the bank. */
export function* waterDropsIn(c) {
  yield* until(c, () => lidOpen(c), 0, 300, 'the lid to open');
  yield* go(c, 10, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 18 * TILE, 0, 120, 'Water to land in the pit');
  yield* go(c, 12.6, { noHop: true });
  c.flag('pier');
}

/** Water: off the water when the crate is waiting at the edge, then push it into the pocket. */
export function* waterTakesTheCrate(c) {
  yield* go(c, 9.6, { noHop: true });
  yield* until(c, () => crate(c).y >= 17 * TILE && crate(c).x < 12 * TILE, 0, 900, 'the crate to land in the pit');
  yield* until(c, () => ent(c, 'well').on === 1 && crate(c).x >= 12 * TILE + 2, IN_RIGHT, 600, 'the crate to float on the plate');
}

/** Water: out of the pit by the shaft to the start bank. */
export function* waterClimbsOut(c) {
  yield* go(c, 6.4, { noHop: true });
  yield* jump(c, -1, { steerUntil: 5 }); // onto the ledge
  if (c.bottom !== 16 * TILE) throw new Error(`Water missed the ledge (feet ${c.bottom / TILE})`);
  yield* go(c, 5, { noHop: true, tol: 3 });
  yield* jump(c, 0); // up through the grating
  if (c.bottom !== 14 * TILE) throw new Error(`Water did not reach the bank (feet ${c.bottom / TILE})`);
}

/** Water: across the lid, through the gate, up into the loft beside her home. */
export function* waterGoesHome(c) {
  yield* until(c, () => lidShut(c) && ent(c, 'gate').open >= TILE, 0, 2000, 'the crate to hold the lid and gate');
  yield* go(c, 25, { noHop: true });
  yield* jump(c, -1, { steerUntil: 22.5 });
  if (c.bottom !== 12 * TILE) throw new Error(`Water missed the loft (feet ${c.bottom / TILE})`);
  yield* until(c, () => ent(c, 'home').open >= 3 * TILE - 2, 0, 2000, 'Fire to open her home');
  yield* go(c, 19, { noHop: true });
}

/** Fire: over the lid while Water holds it, through the gate, into the lava and round the crate. */
export function* fireFetches(c) {
  yield* until(c, () => lidShut(c) && ent(c, 'gate').open >= TILE, 0, 1200, 'Water to stand in the pocket');
  yield* go(c, 28.5, { noHop: true });
  yield* go(c, 29.3, { noHop: true });
  yield* jump(c, 1, { steerUntil: 31.5 }); // over the floating crate
  yield* go(c, 31.4, { noHop: true });
  // push it out of the lava, back through the gate, to the edge of the middle bank
  yield* until(c, () => crate(c).x <= 12 * TILE + 2, IN_LEFT, 1500, 'the crate to reach the pit edge');
  c.flag('crate-at-edge');
}

/** Fire: once Water is off the water and the lid has gone, push the crate into the pit. */
export function* fireDropsCrate(c) {
  yield* until(c, () => lidOpen(c), 0, 1500, 'the lid to open');
  yield* until(c, () => crate(c).y > 15 * TILE || c.me.x <= 12 * TILE + 1, IN_LEFT, 300, 'the crate to fall');
  yield* until(c, () => lidShut(c) && ent(c, 'gate').open >= TILE, 0, 900, 'Water to float the crate on the plate');
}

/** Fire: to the seat in the lava, wait for Water, then home. */
export function* fireSitsThenHome(c) {
  yield* go(c, 28.5, { noHop: true });
  yield* go(c, 30, { noHop: true, tol: 3 });
  yield* until(c, () => c.player('water').inDoor === 1, 0, 2000, 'Water to get home');
  yield* go(c, 35, { noHop: true });
}

const water = function* (c) {
  yield* waterDropsIn(c);
  yield* waitFlag(c, 'crate-at-edge');
  yield* waterTakesTheCrate(c);
  yield* waterClimbsOut(c);
  yield* waterGoesHome(c);
};

const fire = function* (c) {
  yield* fireFetches(c);
  yield* fireDropsCrate(c);
  yield* fireSitsThenHome(c);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [],
    },
  ],
};
