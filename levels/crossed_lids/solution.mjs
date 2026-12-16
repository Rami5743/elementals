// Crossed Lids: each pit's lid is shut by the plate at the bottom of the OTHER pit.
// Fire's plate (lava end of the crawl, x15) shuts the water lid; Water's plate (x17) shuts the
// lava lid. Only the crate, floated onto the sludge seam at x16, touches both plates.
import { go, jump, until, wait, waitFlag, TILE, IN_LEFT, IN_RIGHT, IN_DOWN, IN_JUMP } from '../../kit.mjs';

export const BANK = 14 * TILE;
export const shut = (c, id) => c.ent(id).s.open === 0;          // a lid that is a floor
export const crate = (c) => c.ent('crate').s;
export const crateDown = (c) => crate(c).y > 17 * TILE;        // floating in the crawl
export const onSeam = (c) => crate(c).x >= 15.75 * TILE && crate(c).x <= 16.25 * TILE && crateDown(c);

/** Drop through the grating above the stairwell at tile x, and walk down to the crawl. */
export function* downStairs(c, x, dir) {
  yield* go(c, x);
  yield* until(c, () => c.bottom > BANK + 8, IN_DOWN, 60, 'through the grating');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * TILE, dir, 300, 'the crawl');
}

/** From the well, up the slope onto the low step `s1`, onto the high step `s2`, and up through the grating. */
export function* upStairs(c, s1, s2, dir) {
  yield* go(c, s1, { tol: 6 });                                 // up the slope, against the high step
  let t = 0;
  yield* until(c, () => t++ > 6 && c.me.grounded === 1 && c.bottom === 16 * TILE, dir | (t < 20 ? IN_JUMP : 0), 120, 'onto the high step');
  yield* wait(c, 2);
  yield* jump(c, 0, { hold: 30 });                              // up through the grating
  yield* until(c, () => c.me.grounded === 1 && c.bottom === BANK, 0, 120, 'the grating');
}

/** A small hop that lands centred on `cx` (px): onto a crate. */
export function* hopOnto(c, cx) {
  const dir = cx > c.cx ? IN_RIGHT : IN_LEFT;
  for (let t = 0; t < 8; t++) yield IN_JUMP | (Math.abs(c.cx - cx) > 3 ? dir : 0);
  yield* until(c, () => c.me.grounded === 1, Math.abs(c.cx - cx) > 3 ? 0 : 0, 60, 'landing');
  while (Math.abs(c.cx - cx) > 3) yield c.cx < cx ? IN_RIGHT : IN_LEFT;
}

/** Fire: wait for the lava lid, cross it to the pillar, knock the crate into the water pit. */
export function* fireToPillar(c) {
  yield* go(c, 10);
  yield* until(c, () => shut(c, 'lidL'), 0, 3000, 'the lava lid to shut');
  yield* go(c, 15.3, { tol: 4 });                              // beside the crate, on the lid
  yield* hopOnto(c, 16.5 * TILE);                              // up onto the crate
  yield* jump(c, 0, { hold: 30 });                             // his gem: only the crate's top is high enough
  yield* until(c, () => c.me.grounded === 1, 0, 90, 'back on the crate');
  yield* until(c, () => c.tx <= 15.4 && c.me.grounded === 1, IN_LEFT, 60, 'back onto the lid');
  yield* until(c, () => c.tx >= 16.2 && c.me.grounded === 1, IN_RIGHT, 120, 'onto the pillar');
  c.flag('fireOnPillar');
}
export function* fireKnock(c) {
  yield* waitFlag(c, 'waterClear');
  yield* until(c, () => crate(c).y > 13.5 * TILE, IN_RIGHT, 300, 'the crate to fall');
  yield* until(c, () => crateDown(c), 0, 120, 'the crate to land');
}
/** Fire: back over the lava lid (the crate in the water well holds it shut), down into his own well, onto his plate. */
export function* fireBackDown(c) {
  yield* until(c, () => shut(c, 'lidL'), 0, 600, 'the lava lid, held by the crate');
  yield* downStairs(c, 9, IN_RIGHT);
  yield* go(c, 15);                                            // his plate: shuts the water lid, half-opens the seam gate
  c.flag('fireOnPlate');
}
export function* fireHome(c) {
  yield* until(c, () => onSeam(c) && shut(c, 'lidL') && shut(c, 'lidW'), 0, 3000, 'the crate on the seam');
  yield* upStairs(c, 7.85, 7, IN_LEFT);
  yield* go(c, 37);
}

/** Water: down into her crawl and onto her plate, which shuts the lava lid. */
export function* waterPier(c) {
  yield* go(c, 30);
  yield* downStairs(c, 24, IN_LEFT);
  yield* go(c, 17);
  c.flag('waterPier');
}
export function* waterClear(c) {
  yield* waitFlag(c, 'fireOnPillar');
  yield* go(c, 19.5);                                          // out from under the pillar's edge
  c.flag('waterClear');
}
export function* waterPush(c) {
  yield* until(c, () => crateDown(c), 0, 600, 'the crate in the water');
  yield* go(c, 18.5, { tol: 4 });
  yield* hopOnto(c, crate(c).x + 14);                          // onto the floating crate
  yield* jump(c, 0, { hold: 30 });                             // her gem, under her own lid: only from the crate
  yield* until(c, () => c.me.grounded === 1, 0, 90, 'back on the crate');
  yield* until(c, () => c.tx >= 18.4 && c.me.grounded === 1, IN_RIGHT, 90, 'back into the water');
  yield* go(c, 18.5, { tol: 4 });
  yield* until(c, () => crate(c).x < 17.2 * TILE, IN_LEFT, 300, 'the crate against the seam gate');
  yield* until(c, () => c.ent('seamGate').s.open >= 32, 0, 3000, 'the seam gate (both plates)');
  // push it left onto the sludge seam: as far as she can go without touching the sludge
  yield* until(c, () => c.me.x <= 16 * TILE + 30, IN_LEFT, 600, 'the crate onto the seam');
}
export function* waterHome(c) {
  yield* until(c, () => shut(c, 'lidL') && shut(c, 'lidW'), 0, 600, 'both lids');
  yield* upStairs(c, 24.1, 25, IN_RIGHT);
  yield* until(c, () => c.player('fire').x > 26 * TILE, 0, 3000, 'Fire to hop past');
  yield* go(c, 2);
}

const fire = function* (c) {
  yield* fireToPillar(c);
  yield* fireKnock(c);
  yield* fireBackDown(c);
  yield* fireHome(c);
};
const water = function* (c) {
  yield* waterPier(c);
  yield* waterClear(c);
  yield* waterPush(c);
  yield* waterHome(c);
};

// ---- Shortcuts that must fail -------------------------------------------------------------------

/** Fire, on the pillar with only the lava lid shut, simply walks on over the open water lid. */
const fireWalksOn = function* (c) {
  yield* fireToPillar(c);
  yield* go(c, 37);
};
const waterJustPiers = function* (c) {
  yield* waterPier(c);
  yield* wait(c, 6000);
};
/** Fire drops off the pillar onto Water's head in her well, and she carries him out up her stairwell. */
const fireRidesWater = function* (c) {
  yield* fireToPillar(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom < 19 * TILE - 20 && c.tx > 16.9, IN_RIGHT, 200, "Water's head");
  c.flag('onHead');
  yield* wait(c, 900);
  yield* go(c, 37);
};
const waterCarriesFire = function* (c) {
  yield* waterPier(c);
  yield* waitFlag(c, 'onHead');
  yield* upStairs(c, 24.1, 25, IN_RIGHT);
  yield* wait(c, 600);
  yield* go(c, 2);
};
/** The crate is knocked in, but Fire stays up on the pillar: Water tries to float it onto the seam alone. */
const fireStaysUp = function* (c) {
  yield* fireToPillar(c);
  yield* fireKnock(c);
  yield* until(c, () => shut(c, 'lidW'), 0, 5000, 'the water lid');
  yield* go(c, 37);
};
const waterSeamsAlone = function* (c) {
  yield* waterPier(c);
  yield* waterClear(c);
  yield* until(c, () => crateDown(c), 0, 600, 'the crate in the water');
  yield* go(c, 18.5, { tol: 4 });
  yield* until(c, () => onSeam(c), IN_LEFT, 1200, 'the crate onto the seam');
  yield* waterHome(c);
};
/** Water takes a running jump from her bank over the open water lid at the pillar. */
const waterJumpsTheLid = function* (c) {
  yield* go(c, 26);
  yield* until(c, () => c.tx < 22 || c.me.grounded === 0, IN_LEFT, 120, 'the edge');
  yield* until(c, () => c.me.grounded === 1, IN_LEFT | IN_JUMP, 120, 'landing');
  yield* go(c, 2);
};
const fireWaits = function* (c) {
  yield* go(c, 10);
  yield* wait(c, 6000);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water'],
    scripts: { fire, water },
    shortcuts: [
      { name: 'Fire walks on from the pillar over the open water lid', scripts: { fire: fireWalksOn, water: waterJustPiers } },
      { name: "Fire rides out of the water well on Water's head", scripts: { fire: fireRidesWater, water: waterCarriesFire } },
      { name: 'Water floats the crate onto the seam while Fire stays up on the pillar', scripts: { fire: fireStaysUp, water: waterSeamsAlone } },
      { name: 'Water jumps the open water lid from her bank', scripts: { fire: fireWaits, water: waterJumpsTheLid } },
    ],
  }],
  roles: {
    'fire,water': {
      fire: 'Walks the lava lid Water shuts for him, knocks the crate off the pillar into her open well, then goes home and down into his own well to stand on the plate the seam gate also needs.',
      water: 'Stands on her plate down in her own well to shut the lava lid for Fire, then floats the crate through the seam gate onto the sludge, where it holds both lids for good.',
    },
  },
};
