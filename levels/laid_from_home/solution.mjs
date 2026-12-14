// Laid From Home: the bridge home only grows under whoever walks out from home, and only Water
// can get home without it, by the flooded crawl under the floor.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';
import { clear, climbAboard, rideAlong } from '../_lib.mjs';

export const FLOOR = 14 * TILE;     // the halls' floor
export const STEP = 13 * TILE;      // the raised floor at home, west of the scale
export const CRAWL = 16 * TILE;            // the water surface in the crawl
export const stoneX = (c) => c.ent('stone').s.x / TILE;

/** Walk toward tile `x`, hopping, so a partner in the way is no obstacle. */
export function* bound(c, x, hold = 14, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 10 && c.me.grounded === 1) return;
    if (c.me.grounded === 1) h = hold;
    yield (d > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
}

/** Up the one-tile step at home (over the stone, if it is on the scale) to tile `x` up there. */
export function* upStep(c, x) {
  if (c.bottom !== STEP) {
    yield* go(c, 12.5);
    yield* jump(c, -1, { hold: 20, steerUntil: 9.6 });
    if (c.bottom !== STEP) throw new Error(`${c.me.element} is not up the step (bottom ${c.bottom})`);
  }
  yield* go(c, x);
}

/** Water: down the trapdoor ledge at x=22, swim home, up through the ledge at x=12. */
export function* swimHome(c) {
  yield* go(c, 22);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === CRAWL, IN_DOWN, 120, 'the crawl');
  yield* go(c, 12);
  yield* jump(c, 0);
  if (c.bottom !== FLOOR) throw new Error(`water is not home (bottom ${c.bottom})`);
}

/** Water, phase 1: swims home, takes her gem, and lays the bridge for Fire. */
export function* waterA(c) {
  yield* swimHome(c);
  yield* upStep(c, 9);
  yield* jump(c, 0);                                                       // her gem, over the step
  yield* go(c, 14);                                                        // out onto the deck: it grows under her
  c.flag('water_holds');
}

/** Water, phase 2: back out once the torch is lit, the flames, and home again by the crawl to lay the bridge. */
export function* waterB(c) {
  yield* until(c, () => c.ent('torch').s.on === 1, 0, 3000, 'the torch');
  yield* go(c, 28);                                                        // back out east (the bridge grows under her again)
  yield* until(c, () => c.ent('cell').s.open >= 90, 0, 3000, 'the cell door');
  yield* go(c, 30);
  yield* clear(c, 'flames', IN_RIGHT);
  c.flag('flames_out');
  yield* swimHome(c);                                                      // nobody else is home now
  yield* go(c, 14);
  c.flag('water_holds_again');
}

/** Water, phase 3: steps home ahead of the stone and goes in when the scale opens the gate. */
export function* waterC(c) {
  yield* until(c, () => stoneX(c) < 15.6, 0, 3000, 'the stone on the bridge');
  yield* upStep(c, 8);                                                     // past the scale, onto the step
  yield* until(c, () => c.ent('g').s.open >= 28, 0, 3000, 'the gate');
  yield* go(c, 2);
}

function* water0(c) { yield* waterA(c); yield* waterB(c); }

/** Water: lays the bridge for Fire, goes back out for the flames, then swims home again to lay it for the rest. */
const water = function* (c) {
  yield* waterA(c);
  yield* waterB(c);
  yield* waterC(c);
};

/** Fire, phase 1: across on Water's bridge, hopping her, and up the step to light the torch. */
export function* fireA(c) {
  yield* waitFlag(c, 'water_holds');
  yield* go(c, 12.5);
  yield* upStep(c, 9);
  yield* until(c, () => c.ent('torch').s.on === 1, IN_LEFT, 60, 'the torch');
}

/** Fire, phase 2: back out behind Water, his gem, and down his own trapdoor over the lava into the seat. */
export function* fireB(c) {
  yield* until(c, () => c.player('water').x > 18.5 * TILE, 0, 3000, 'water out ahead');
  yield* go(c, 27);                                                        // out over the deck he lays himself
  yield* jump(c, 0);                                                       // his gem, by the cell door
  yield* go(c, 25);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === CRAWL, IN_DOWN, 120, 'his crawl');
  yield* go(c, 30);                                                        // into the seat: the cell opens
}

/** Fire, phase 3: out of the seat once the stone is past, and home across the deck behind Earth. */
export function* fireC(c) {
  yield* until(c, () => stoneX(c) < 23.5, 0, 4000, 'the stone out and past his trapdoor');
  yield* go(c, 25);
  yield* jump(c, 0);
  if (c.bottom !== FLOOR) throw new Error(`fire is not back up (bottom ${c.bottom})`);
  yield* go(c, 21);                                                        // close up behind Earth
}

/** Fire, phase 4: across behind Earth while the deck is loaded, and in when the gate opens. */
export function* fireD(c) {
  yield* waitFlag(c, 'water_holds_again');
  yield* until(c, () => c.player('earth').x < 17 * TILE, 0, 3000, 'earth onto the deck');
  yield* go(c, 15);
  yield* until(c, () => c.ent('g').s.open >= 28, 0, 3000, 'the gate');
  yield* until(c, () => c.player('earth').x < 7 * TILE, 0, 3000, 'earth ahead');
  yield* upStep(c, 4);
}

function* fire0(c) { yield* fireA(c); yield* fireB(c); yield* fireC(c); yield* waitFlag(c, 'water_holds_again'); }

/** Fire: crosses on Water's bridge, lights the torch, goes back out and sits in his seat at the end of the lava crawl. */
const fire = function* (c) {
  yield* fireA(c);
  yield* fireB(c);
  yield* fireC(c);
  yield* fireD(c);
};

/** Earth, phase 1: his gem, then the stone out of the cell to the east gate once the flames are out. */
export function* earthA(c) {
  yield* go(c, 35);
  yield* jump(c, 0);                                                       // his gem, up in the cell
  yield* waitFlag(c, 'flames_out');
  yield* until(c, () => c.player('water').y > 14.5 * TILE, 0, 600, 'water down the trapdoor');
  yield* until(c, () => stoneX(c) <= 19.05, IN_LEFT, 3000, 'the stone to the east gate');
}

/** Earth, phase 2: across with Fire behind him, the stone onto the scale, and in. */
export function* earthB(c, waitForFire = true) {
  yield* waitFlag(c, 'water_holds_again');
  if (waitForFire) yield* until(c, () => c.player('fire').x < 21.5 * TILE && c.player('fire').grounded === 1, 0, 3000, 'fire behind');
  yield* until(c, () => c.ent('stone').s.x <= 11 * TILE + 2, IN_LEFT, 3000, 'the stone onto the scale');
  yield* until(c, () => c.ent('g').s.open >= 28, 0, 600, 'the gate');
  yield* until(c, () => c.player('water').x < 6 * TILE, 0, 3000, 'water ahead');
  yield* upStep(c, 3);
}

/** Earth: pushes the stone out of the cell, across, and onto the scale that opens the exits. */
const earth = function* (c) {
  yield* earthA(c);
  yield* earthB(c);
};

// --- Shortcuts that must fail -------------------------------------------------------------------

/** Water tries to ferry Fire home on her head: the crawl is one tile high, so he never gets in. */
const ferryWater = function* (c) {
  yield* go(c, 22);
  yield* until(c, () => c.player('fire').y + 30 === c.me.y, 0, 600, 'fire aboard');
  yield* wait(c, 20);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === CRAWL, IN_DOWN, 120, 'the crawl');
  yield* go(c, 12);
  yield* jump(c, 0);
  yield* go(c, 13);
};
const ferryFire = function* (c) {
  yield* until(c, () => Math.abs((c.player('water').x + 11) / TILE - 22.5) < 0.3 && c.player('water').grounded === 1, 0, 600, 'water on the trapdoor');
  yield* climbAboard(c, 'water');
  yield* rideAlong(c, 'water', () => c.player('water').x < 12.6 * TILE, 900);
  yield* upStep(c, 9);                                                     // the torch, if he got home
  yield* wait(c, 600);
};

/** Fire stays home to hold the bridge for everyone: then nobody sits in the lava seat and the cell stays shut. */
const holderWater = function* (c) {
  yield* swimHome(c);
  yield* go(c, 14);
  c.flag('water_holds');
  yield* until(c, () => c.ent('torch').s.on === 1, 0, 1500, 'the torch');
  yield* go(c, 28);
  yield* until(c, () => c.ent('cell').s.open >= 90, 0, 1500, 'the cell door');
  yield* go(c, 30);
  yield* clear(c, 'flames', IN_RIGHT);
  c.flag('flames_out');
  yield* go(c, 21);
  yield* until(c, () => stoneX(c) < 15.6, 0, 3000, 'the stone on the bridge');
  yield* bound(c, 15);
  yield* upStep(c, 2);
};
const holderFire = function* (c) {
  yield* waitFlag(c, 'water_holds');
  yield* go(c, 12.5);
  yield* upStep(c, 9);
  yield* until(c, () => c.player('water').x > 18.5 * TILE, 0, 1500, 'water out');
  yield* go(c, 14);                                                        // holds the bridge from home, all along
  yield* until(c, () => stoneX(c) < 15.6, 0, 4000, 'the stone on the bridge');
  yield* upStep(c, 4);
};
const holderEarth = function* (c) {
  yield* waitFlag(c, 'flames_out');
  yield* until(c, () => c.ent('stone').s.x <= 11 * TILE + 2, IN_LEFT, 3000, 'the stone onto the scale');
  yield* upStep(c, 3);
};

/** Earth stands on the scale himself and Water props the exit gate with her head, so the stone stays out east. */
const propWater = function* (c) {
  yield* water0(c);
  yield* until(c, () => c.player('earth').x < 12.5 * TILE && c.player('fire').x < 13 * TILE, 0, 3000, 'earth and fire across');
  yield* upStep(c, 8);
  yield* until(c, () => c.ent('g').s.open >= 28, 0, 3000, 'the gate');
  yield* go(c, 6);                                                         // under the gate, in the tunnel
  c.flag('propping');
  yield* until(c, () => c.player('earth').x < 8 * TILE, 0, 1500, 'earth behind her');
  yield* go(c, 2);
};
const propEarth = function* (c) {
  yield* waitFlag(c, 'flames_out');
  yield* until(c, () => c.player('water').y > 14.5 * TILE, 0, 600, 'water down the trapdoor');
  yield* until(c, () => stoneX(c) <= 19.05, IN_LEFT, 3000, 'the stone to the east gate');
  yield* waitFlag(c, 'water_holds_again');
  yield* go(c, 21.5);
  yield* jump(c, -1, { steerUntil: 16.5 });                               // over the stone, across, leaving it out east
  yield* go(c, 11);                                                        // on the scale himself: the gate opens
  yield* waitFlag(c, 'propping');
  yield* upStep(c, 7);                                                     // off it, into the tunnel behind Water
  yield* go(c, 3);
};
const propFire = function* (c) {
  yield* fire0(c);
  yield* until(c, () => c.player('earth').x < 16 * TILE, 0, 1500, 'earth onto the deck');
  yield* go(c, 12.5);
  yield* until(c, () => c.has('propping'), 0, 1500, 'water under the gate');
  yield* until(c, () => c.player('earth').x < 8.5 * TILE, 0, 1500, 'earth into the tunnel');
  yield* upStep(c, 4);
};

export const scripts = { fire, water, earth };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth'],
    scripts,
    shortcuts: [
      { name: 'Water ferries Fire home through the crawl on her head', scripts: { fire: ferryFire, water: ferryWater, earth: scripts.earth } },
      { name: 'Fire stays home to hold the bridge, so nobody sits in the seat', scripts: { fire: holderFire, water: holderWater, earth: holderEarth } },
      { name: 'Earth holds the scale himself and Water props the exit gate', scripts: { fire: propFire, water: propWater, earth: propEarth } },
    ],
  }],
  roles: {
    'fire,water,earth': {
      water: 'Swims home under the floor and lays the bridge, twice: once for Fire, once for everyone and the stone.',
      fire: 'Lights the torch at home, then sits in his lava seat in the east: the cell opens only for both.',
      earth: 'Pushes the stone home onto the heavy plate that opens the exits.',
    },
  },
};
