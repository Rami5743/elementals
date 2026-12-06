// Light Porter. The stone that opens Earth's gate can be pushed only by Earth and carried only as a
// hat (a stone on a grating goes onto the head of whoever jumps up under it): over the mist by Air,
// who alone can stand in the mist pocket under the first grating, and over the water by Water, who
// alone can reach the pocket under the second. Earth has to load it at both gratings, so he must
// stay behind while Air carries the stone, and be ferried over after it.
import { IN_LEFT, IN_RIGHT, IN_DOWN, IN_JUMP, TILE, go, jump, drop, until, wait, waitFlag, climbOnto, runJump } from '../../kit.mjs';

const stoneX = (c) => c.ent('stone').s.x / TILE;
const stoneY = (c) => c.ent('stone').s.y / TILE;
const on = (c, row) => c.me.grounded === 1 && Math.abs(c.bottom - row * TILE) < 2;

/** Climb a ladder of gratings straight up, one jump per rung. */
function* climb(c, rows) {
  for (const r of rows) {
    yield* jump(c, 0);
    yield* until(c, () => on(c, r), 0, 120, `${c.me.element} onto the rung at row ${r}`);
  }
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 11);
  yield* jump(c, 1, { steerUntil: 12.4 }); // up the step into the mist road
  yield* until(c, () => on(c, 12), 0, 120, 'Air up the step');
  yield* go(c, 13);
  c.flag('ferryW');
  yield* waitFlag(c, 'aboardW');
  yield* go(c, 20);
  yield* until(c, () => c.player('water').x > 21 * TILE, 0, 300, 'Water to get off');
  yield* go(c, 12);
  yield* until(c, () => on(c, 13) && c.tx <= 11.7, IN_LEFT, 200, 'Air back down on the shelf');
  yield* go(c, 10);
  yield* drop(c); // into the mist pocket
  yield* until(c, () => on(c, 15), 0, 300, 'Air to land in the mist');
  c.flag('airIn');
  yield* waitFlag(c, 'pushed');
  yield* go(c, 11);
  yield* jump(c, 0); // up under the stone: it goes onto her head
  yield* until(c, () => stoneY(c) < 12 && on(c, 13), 0, 300, 'Air to wear the stone');
  c.flag('worn');
  yield* jump(c, 1, { steerUntil: 12.6 });
  yield* go(c, 21);
  yield* drop(c); // the stone stays on the grating over her cell
  yield* until(c, () => on(c, 15), 0, 300, 'Air to land in her cell');
  c.flag('delivered');
  yield* go(c, 20);
  yield* climb(c, [13, 12]);
  yield* go(c, 16.5);
  yield* jump(c, 0); // her gem hangs where the hat would be: only bareheaded
  yield* go(c, 13.6);
  c.flag('ferry');
  yield* waitFlag(c, 'aboard');
  yield* go(c, 19);
  c.flag('landed');
  yield* until(c, () => stoneY(c) < 11, 0, 900, 'Water to wear the stone');
  yield* go(c, 20);
  yield* drop(c);
  yield* until(c, () => on(c, 13), 0, 120, 'Air on the rung');
  yield* drop(c);
  yield* until(c, () => on(c, 15), 0, 120, 'Air in her cell');
  yield* go(c, 21); // on the winch: the sluice stays open while she is here
  yield* until(c, () => c.player('earth').x > 32 * TILE, 0, 3000, 'Water and Earth through the sluice');
  yield* go(c, 20);
  yield* climb(c, [13, 12]);
  yield* go(c, 12);
  yield* until(c, () => on(c, 13) && c.tx <= 11.7, IN_LEFT, 200, 'Air back down on the shelf');
  yield* go(c, 1); // home, where the ferry began
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'airIn');
  yield* until(c, () => stoneX(c) >= 10.98, IN_RIGHT, 900, 'the stone onto the mist grating');
  c.flag('pushed');
  yield* go(c, 9);
  yield* waitFlag(c, 'ferry');
  yield* go(c, 11);
  yield* jump(c, 1, { steerUntil: 12.4 }); // up the step into the mist road
  yield* until(c, () => on(c, 12), 0, 120, 'Earth up the step');
  yield* jump(c, 0); // his gem, up in the boarding nook
  yield* climbOnto(c, 'air', -1);
  c.flag('aboard');
  yield* waitFlag(c, 'landed');
  yield* until(c, () => on(c, 12) && c.tx >= 19.8, IN_RIGHT, 200, 'Earth off Air at the far end');
  yield* until(c, () => stoneX(c) >= 22.98, IN_RIGHT, 600, 'the stone onto the water grating');
  c.flag('pushed2');
  yield* go(c, 23);
  yield* until(c, () => c.player('water').x > 31 * TILE, 0, 900, 'Water to wade the stone over');
  yield* jump(c, 1, { steerUntil: 24.4 }); // onto the step
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Earth to land');
  yield* go(c, 25);
  yield* waitFlag(c, 'back');
  yield* jump(c, 1, { steerUntil: 26.3 }); // up onto Water, standing in the water
  yield* until(c, () => c.me.grounded === 1 && c.bottom < 12 * TILE - 20, 0, 60, 'Earth on Water');
  c.flag('aboard2');
  yield* until(c, () => c.player('water').x >= 30.8 * TILE, 0, 3000, 'Water to carry him over');
  yield* until(c, () => on(c, 12) && c.tx >= 33.6, IN_RIGHT, 300, 'Earth over the stone');
  yield* go(c, 38);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'ferryW');
  yield* go(c, 11);
  yield* jump(c, 1, { steerUntil: 13.4 }); // up the step and onto Air's head
  yield* until(c, () => c.me.grounded === 1 && c.bottom < 12 * TILE - 20, 0, 120, 'Water onto Air');
  c.flag('aboardW');
  yield* until(c, () => c.player('air').x >= 19.8 * TILE, 0, 600, 'Air to carry her over');
  yield* until(c, () => on(c, 12) && c.tx >= 21.2, IN_RIGHT, 200, 'Water off Air');
  yield* go(c, 23);
  yield* drop(c); // into her pocket
  yield* until(c, () => on(c, 14), 0, 120, 'Water in her pocket');
  yield* waitFlag(c, 'pushed2');
  yield* jump(c, 0); // up under the stone
  yield* until(c, () => stoneY(c) < 11 && on(c, 12), 0, 300, 'Water to wear the stone');
  yield* until(c, () => c.ent('sluice').s.open >= 90, 0, 900, 'the sluice');
  yield* jump(c, 1, { steerUntil: 25.2 });
  yield* go(c, 32);
  yield* drop(c); // the stone stays on the key
  yield* until(c, () => on(c, 15), 0, 300, 'Water to land under the key');
  yield* go(c, 33);
  yield* climb(c, [13, 12]);
  yield* jump(c, -1, { steerUntil: 31 }); // hop the stone, back into the water
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Water to land');
  yield* go(c, 28);
  yield* jump(c, 0); // her gem hangs where the hat would be: only bareheaded
  yield* go(c, 26);
  c.flag('back');
  yield* waitFlag(c, 'aboard2');
  yield* go(c, 31);
  yield* until(c, () => c.player('earth').x > 33 * TILE, 0, 600, 'Earth to get off');
  yield* jump(c, 1, { steerUntil: 33 }); // hop the stone
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Water to land');
  yield* go(c, 37);
};


// ---- shortcuts that must fail ----

/** Air wears the stone and walks it straight on to the water grating, so Earth need not come. */
const airCarriesOn = function* (c) {
  yield* go(c, 11);
  yield* jump(c, 1, { steerUntil: 12.4 });
  yield* until(c, () => on(c, 12), 0, 120, 'Air up the step');
  yield* go(c, 13);
  c.flag('ferryW');
  yield* waitFlag(c, 'aboardW');
  yield* go(c, 20);
  yield* until(c, () => c.player('water').x > 21 * TILE, 0, 300, 'Water to get off');
  yield* go(c, 12);
  yield* until(c, () => on(c, 13) && c.tx <= 11.7, IN_LEFT, 200, 'Air back down on the shelf');
  yield* go(c, 10);
  yield* drop(c);
  yield* until(c, () => on(c, 15), 0, 300, 'Air to land in the mist');
  c.flag('airIn');
  yield* waitFlag(c, 'pushed');
  yield* go(c, 11);
  yield* jump(c, 0);
  yield* until(c, () => stoneY(c) < 12 && on(c, 13), 0, 300, 'Air to wear the stone');
  c.flag('worn');
  yield* jump(c, 1, { steerUntil: 12.6 });
  yield* go(c, 23); // through the slot to the water grating: the hat does not fit
  yield* drop(c);
};
/** Earth loads the stone and then waits on the shelf for it to be done without him. */
const earthLoadsAndStays = function* (c) {
  yield* waitFlag(c, 'airIn');
  yield* until(c, () => stoneX(c) >= 10.98, IN_RIGHT, 900, 'the stone onto the mist grating');
  c.flag('pushed');
  yield* go(c, 9);
};
/** Water rides over and waits in her pocket for the stone. */
const waterWaits = function* (c) {
  yield* waitFlag(c, 'ferryW');
  yield* go(c, 11);
  yield* jump(c, 1, { steerUntil: 13.4 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom < 12 * TILE - 20, 0, 120, 'Water onto Air');
  c.flag('aboardW');
  yield* until(c, () => c.player('air').x >= 19.8 * TILE, 0, 600, 'Air to carry her over');
  yield* until(c, () => on(c, 12) && c.tx >= 21.2, IN_RIGHT, 200, 'Water off Air');
  yield* go(c, 23);
  yield* drop(c);
  yield* until(c, () => on(c, 14), 0, 120, 'Water in her pocket');
  yield* until(c, () => stoneY(c) < 11, 0, 3000, 'the stone to come to her');
};

/** Water takes a run at the mist under its low roof. */
const waterJumpsTheMist = function* (c) {
  yield* go(c, 11);
  yield* jump(c, 1, { steerUntil: 12.4 });
  yield* until(c, () => on(c, 12), 0, 120, 'Water up the step');
  yield* runJump(c, 12, 13, 21);
  yield* go(c, 23);
};
const idle = function* (c) { yield* wait(c, 10); };

/** No stone at all: Earth stands on the key himself and Water holds the gate open with her head. */
const airFerriesBoth = function* (c) {
  yield* go(c, 11);
  yield* jump(c, 1, { steerUntil: 12.4 });
  yield* until(c, () => on(c, 12), 0, 120, 'Air up the step');
  yield* go(c, 13);
  c.flag('ferryW');
  yield* waitFlag(c, 'aboardW');
  yield* go(c, 20);
  yield* until(c, () => c.player('water').x > 21 * TILE, 0, 300, 'Water to get off');
  yield* go(c, 13.6);
  c.flag('ferry');
  yield* waitFlag(c, 'aboard');
  yield* go(c, 19);
  c.flag('landed');
  yield* until(c, () => c.player('earth').x > 20.5 * TILE, 0, 600, 'Earth off');
  yield* go(c, 20);
  yield* drop(c);
  yield* until(c, () => on(c, 13), 0, 120, 'Air on the rung');
  yield* drop(c);
  yield* until(c, () => on(c, 15), 0, 120, 'Air in her cell');
  yield* go(c, 21); // keeps the sluice open
};
const earthOnTheKey = function* (c) {
  yield* waitFlag(c, 'ferry');
  yield* go(c, 11);
  yield* jump(c, 1, { steerUntil: 12.4 });
  yield* until(c, () => on(c, 12), 0, 120, 'Earth up the step');
  yield* climbOnto(c, 'air', -1);
  c.flag('aboard');
  yield* waitFlag(c, 'landed');
  yield* until(c, () => on(c, 12) && c.tx >= 19.8, IN_RIGHT, 200, 'Earth off Air');
  yield* go(c, 23);
  yield* until(c, () => c.ent('sluice').s.open >= 90 && c.player('water').x > 25.6 * TILE, 0, 1200, 'Water through the sluice');
  yield* jump(c, 1, { steerUntil: 24.4 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Earth to land');
  yield* go(c, 25);
  yield* waitFlag(c, 'back');
  yield* jump(c, 1, { steerUntil: 26.3 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom < 12 * TILE - 20, 0, 60, 'Earth on Water');
  c.flag('aboard2');
  yield* until(c, () => c.player('water').x >= 30.8 * TILE, 0, 3000, 'Water to carry him over');
  yield* until(c, () => on(c, 12) && c.tx >= 32.2, IN_RIGHT, 300, 'Earth onto the key');
  yield* go(c, 32);
  c.flag('onKey');
  yield* waitFlag(c, 'atGate');
  yield* go(c, 38);
};
const waterHoldsTheGate = function* (c) {
  yield* waitFlag(c, 'ferryW');
  yield* go(c, 11);
  yield* jump(c, 1, { steerUntil: 13.4 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom < 12 * TILE - 20, 0, 120, 'Water onto Air');
  c.flag('aboardW');
  yield* until(c, () => c.player('air').x >= 19.8 * TILE, 0, 600, 'Air to carry her over');
  yield* until(c, () => on(c, 12) && c.tx >= 21.2, IN_RIGHT, 200, 'Water off Air');
  yield* go(c, 23);
  yield* until(c, () => c.ent('sluice').s.open >= 90, 0, 1800, 'the sluice');
  yield* jump(c, 1, { steerUntil: 25.2 });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Water to land');
  yield* go(c, 26);
  c.flag('back');
  yield* waitFlag(c, 'aboard2');
  yield* go(c, 31);
  yield* waitFlag(c, 'onKey');
  yield* jump(c, 1, { steerUntil: 34 }); // hop Earth on the key
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Water to land');
  yield* go(c, 36); // under the gate while Earth holds the key
  c.flag('atGate');
  yield* until(c, () => c.player('earth').x > 34.6 * TILE, 0, 600, 'Earth to come up behind');
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['earth', 'water', 'air'],
      scripts: { earth, water, air },
      shortcuts: [
        { name: 'Air walks the stone on to the water grating herself', scripts: { air: airCarriesOn, earth: earthLoadsAndStays, water: waterWaits }, maxTicks: 3000 },
        { name: 'Water jumps the mist under its low roof', scripts: { air: idle, earth: idle, water: waterJumpsTheMist }, maxTicks: 1200 },
        { name: 'no stone: Earth stands on the key and Water holds the gate with her head', scripts: { air: airFerriesBoth, earth: earthOnTheKey, water: waterHoldsTheGate } },
      ],
    },
  ],
  roles: {
    'earth,water,air': {
      earth: 'Loads the stone onto both gratings, so he stays behind for the first and is ferried over for the second.',
      water: 'Wears the stone over the water to the key, then comes back to wade Earth over.',
      air: 'Wears the stone over the mist, then comes back to carry Earth.',
    },
  },
};
