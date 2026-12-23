// Wipe Your Feet: the stone on the doormat keeps the gate shut. Fire lifts it off from his lava pit
// under the bridge, Water carries Earth over the mat (a rider weighs nothing on a floor plate), Earth's
// weight unlocks the lintel, and the lintel scrapes the stone off Fire's head so it rolls home.
import { gone, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, drop, pound, until, wait, climbOnto } from '../../kit.mjs';

const T = TILE;
const isOpen = (c, id, px) => c.ent(id).s.open >= px;
const stoneHome = (c) => c.ent('stone').s.x <= 13.6 * T && c.ent('stone').s.y >= 12 * T;
const landed = (c, row) => c.me.grounded === 1 && c.bottom === row * T;

/** Hop from the mat up into the gate's doorway, a tile higher (x16), and on to the slope's foot. */
export function* hopSill(c, hold = 10) {
  yield* go(c, 15, { noHop: true, tol: 3 });
  yield* jump(c, 1, { hold, steerUntil: 17.3 });
  if (c.tx < 16.3 || c.bottom > 12 * T) throw new Error(`${c.me.element} missed the doorway (at ${c.tx.toFixed(2)})`);
}
/** Fire rides Water over the ditch, steps off onto the landing's hatch and drops into the lava. */
export function* fireToBridge(c) {
  yield* until(c, () => c.has('ladder_fire') && c.player('water').grounded, 0, 3000, 'Water standing for Fire');
  yield* go(c, 6.7, { noHop: true, tol: 3 });
  yield* jump(c, 1, { steerUntil: c.player('water').x / T + 0.4 });
  if (c.bottom !== c.player('water').y) throw new Error('Fire missed Water\'s head');
  c.flag('fire_aboard');
  yield* until(c, () => c.has('fire_in_ditch') && c.player('water').grounded, 0, 3000, 'Water in the ditch');
  yield* until(c, () => c.tx >= 10.9 && c.me.grounded === 1 && c.bottom === 12 * T, IN_RIGHT, 120, 'Fire onto the landing');
  yield* go(c, 11, { noHop: true, tol: 3 });
  yield* drop(c);
  yield* until(c, () => landed(c, 15), 0, 3000, 'Fire in the lava (the hatch opens with the mat)');
  c.flag('fire_down');
}
/** Fire jumps up through the bridge and comes up wearing the stone. */
export function* fireLifts(c) {
  yield* jump(c, 0);
  yield* until(c, () => landed(c, 13), 0, 90, 'Fire on the bridge');
  if (c.ent('stone').s.y > 11.5 * T) throw new Error('the stone is not on Fire\'s head');
}
/** Fire walks the stone up the slope and under the lintel, then down into the lower hall. */
export function* firePosts(c) {
  yield* hopSill(c);
  yield* go(c, 20, { noHop: true });
  yield* until(c, () => isOpen(c, 'lintel', 32), 0, 3000, 'the lintel open');
  yield* until(c, () => c.tx >= 26.5, IN_RIGHT, 300, 'Fire through the tunnel');
}
/** From the tunnel, down the drop onto the island. */
export function* downToIsland(c) {
  yield* until(c, () => c.tx >= 26.6, IN_RIGHT, 300, 'to the drop');
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 30, 'off the edge');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'down the drop');
  if (c.bottom !== 15 * T) throw new Error(`${c.me.element} did not land on the island`);
}

/** Fire, on the island with his head free at last: carry one partner over the lava strip. */
export function* fireFerry(c, flagReady, flagOff) {
  yield* go(c, 27.6, { noHop: true, tol: 3 });
  c.flag(flagReady);
  yield* until(c, () => c.has(flagOff), 0, 3000, 'a rider aboard');
  yield* until(c, () => isOpen(c, 'exitdoor', 120), 0, 3000, 'the exit door');
  yield* go(c, 33.5, { noHop: true, tol: 3 });
  c.flag(flagReady + '_over');
}
const fire = function* (c) {
  yield* fireToBridge(c);
  yield* go(c, 18, { noHop: true });                // the gem down the lava corridor
  if (!gone(c, 'gem_fire')) throw new Error('Fire missed his gem');
  yield* go(c, 13, { noHop: true });
  yield* until(c, () => c.has('water_on_mat'), 0, 3000, 'Water waiting on the mat');
  yield* fireLifts(c);
  yield* until(c, () => c.has('water_in_tunnel'), 0, 3000, 'Water in the tunnel');
  yield* firePosts(c);
  yield* fireIslandTail(c);
};
/** Fire, from the tunnel: down onto the island, then ferry Water and then Earth over the lava strip. */
export function* fireIslandTail(c, onIsland = false) {
  if (!onIsland) yield* downToIsland(c);
  yield* fireFerry(c, 'ferry_water', 'water_aboard');
  yield* until(c, () => c.has('water_off'), 0, 600, 'Water off');
  yield* go(c, 28, { noHop: true });
  yield* fireFerry(c, 'ferry_earth', 'aboard_fire');
  yield* until(c, () => c.has('earth_off'), 0, 600, 'Earth off');
  yield* go(c, 34, { noHop: true });
}

/** Water ferries Earth to the landing, then Fire, then takes Earth aboard again on the landing. */
export function* waterFerries(c) {
  yield* go(c, 8);
  c.flag('ladder');
  yield* until(c, () => c.has('aboard'), 0, 3000, 'Earth aboard');
  yield* go(c, 10, { noHop: true });
  c.flag('in_ditch');
  yield* until(c, () => c.has('loaded'), 0, 3000, 'the stone on the bridge');
  yield* go(c, 8, { noHop: true });
  c.flag('ladder_fire');
  yield* until(c, () => c.has('fire_aboard'), 0, 3000, 'Fire aboard');
  yield* go(c, 10, { noHop: true });
  c.flag('fire_in_ditch');
  yield* until(c, () => c.has('fire_down'), 0, 3000, 'Fire down the hatch');
  yield* go(c, 11.2, { noHop: true });
  yield* until(c, () => c.has('aboard_again'), 0, 3000, 'Earth aboard again');
  yield* go(c, 15, { noHop: true });
  c.flag('water_on_mat');
}
export function* waterUpTheSlope(c) {
  yield* until(c, () => isOpen(c, 'gate', 90), 0, 3000, 'the gate');
  yield* hopSill(c);
  yield* until(c, () => c.tx >= 20.2, IN_RIGHT, 300, 'Water to the top');
  yield* until(c, () => c.me.grounded === 1 && Math.abs(c.me.vx) < 0.1, 0, 60, 'Water standing');
  c.flag('water_at_top');
  yield* until(c, () => c.player('earth').y + 30 < c.me.y - 20 || c.player('earth').x > 21 * T, 0, 3000, 'Earth off her head');
  yield* until(c, () => c.player('earth').grounded && c.player('earth').x > 20.9 * T, 0, 300, 'Earth in the alcove');
  if (!gone(c, 'gem_water')) {                      // the gem over the slope: a jump back from the top
    yield* jump(c, -1, { steerUntil: 18.5 });
    if (!gone(c, 'gem_water')) throw new Error('Water missed her gem');
    yield* until(c, () => c.tx >= 20.2, IN_RIGHT, 300, 'Water back to the top');
  }
  yield* until(c, () => isOpen(c, 'lintel', 32), 0, 3000, 'the lintel');
  yield* go(c, 25, { noHop: true });
  c.flag('water_in_tunnel');
}
const water = function* (c) {
  yield* waterFerries(c);
  yield* waterUpTheSlope(c);
  yield* waterIslandTail(c);
};
/** Water, from the tunnel: down onto the island, aboard Fire, over the lava and home. */
export function* waterIslandTail(c) {
  yield* downToIsland(c);
  yield* go(c, 28.3, { noHop: true, tol: 3 });
  yield* until(c, () => c.has('ferry_water') && c.player('fire').grounded, 0, 3000, 'Fire on the island');
  yield* jump(c, -1, { steerUntil: c.player('fire').x / T + 0.4 });
  if (c.bottom !== c.player('fire').y) throw new Error('Water missed Fire\'s head');
  c.flag('water_aboard');
  yield* until(c, () => c.has('ferry_water_over'), 0, 3000, 'over the lava');
  yield* until(c, () => c.tx >= 35.2, IN_RIGHT, 120, 'Water off');
  c.flag('water_off');
  yield* go(c, 36, { noHop: true });
}

export function* earthBoards(c) {
  yield* until(c, () => c.has('ladder'), 0, 3000, 'Water standing for him');
  yield* climbOnto(c, 'water');
  c.flag('aboard');
}
/** Earth, aboard Water in the ditch: off onto the landing, the stone off the step onto the bridge, back aboard. */
export function* earthLoadsTheBridge(c) {
  yield* until(c, () => c.has('in_ditch') && c.player('water').grounded, 0, 3000, 'Water in the ditch');
  yield* until(c, () => c.tx >= 11.2 && c.me.grounded === 1 && c.bottom === 12 * T, IN_RIGHT, 120, 'Earth onto the landing');
  yield* until(c, () => stoneHome(c), IN_RIGHT, 600, 'the stone onto the bridge');
  yield* go(c, 12.3, { noHop: true, tol: 4 });
  c.flag('loaded');
  yield* until(c, () => c.has('fire_down') && c.player('water').x >= 10.9 * T && c.player('water').grounded, 0, 3000, 'Water on the landing');
  yield* jump(c, -1, { steerUntil: c.player('water').x / T + 0.4 });
  if (c.bottom !== c.player('water').y) throw new Error('Earth missed Water\'s head');
  c.flag('aboard_again');
}
export function* earthToAlcove(c) {
  yield* until(c, () => c.has('water_at_top') && c.player('water').grounded, 0, 3000, 'Water at the top');
  yield* jump(c, 1, { steerUntil: 22 });
  yield* until(c, () => landed(c, 6), 0, 60, 'Earth in the alcove');
}
/** Earth pounds through the alcove floor into the tunnel behind the lintel, and goes down to its post. */
export function* earthPoundsDown(c) {
  yield* go(c, 23, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && Math.abs(c.me.vx) < 0.1, 0, 60, 'Earth standing on the slab');
  yield* wait(c, 14, IN_JUMP);
  yield* pound(c);
  yield* until(c, () => c.ent('crack').s.gone === 1, 0, 120, 'the alcove floor to break');
  yield* until(c, () => landed(c, 8), 0, 90, 'Earth in the tunnel');
  yield* downToIsland(c);
  yield* go(c, 26, { noHop: true });
  c.flag('posted');
}
const earth = function* (c) {
  yield* earthBoards(c);
  yield* earthLoadsTheBridge(c);
  yield* earthToAlcove(c);
  yield* earthPoundsDown(c);
  yield* until(c, () => c.player('fire').x > 22 * T, 0, 3000, 'Fire past the lintel');
  yield* earthIslandTail(c);
};
/** Earth, on the post once Fire is past the lintel: the gem, then aboard Fire, over the lava and home. */
export function* earthIslandTail(c) {
  yield* jump(c, 0);                                // the gem over the post, once the lintel can shut
  if (!gone(c, 'gem_earth')) throw new Error('Earth missed his gem');
  yield* until(c, () => c.has('ferry_earth') && c.player('fire').grounded, 0, 3000, 'Fire back on the island');
  yield* jump(c, 1, { steerUntil: c.player('fire').x / T + 0.4 });
  if (c.bottom !== c.player('fire').y) throw new Error('Earth missed Fire\'s head');
  c.flag('aboard_fire');
  yield* until(c, () => c.has('ferry_earth_over'), 0, 3000, 'over the lava');
  yield* until(c, () => c.tx >= 34.8, IN_RIGHT, 120, 'Earth off');
  c.flag('earth_off');
  yield* go(c, 35, { noHop: true });
}

export const scripts = { fire, water, earth };

// ---- shortcuts that must fail ---------------------------------------------------------------
const lifted = (c) => c.ent('stone').s.y < 11.5 * T;
/** Fire lifts the stone as in the solution, then waits on the bridge. */
const fireLiftsAndWaits = function* (c) {
  yield* fireToBridge(c);
  yield* go(c, 13, { noHop: true });
  yield* until(c, () => c.has('water_on_mat'), 0, 3000, 'Water on the mat');
  yield* fireLifts(c);
  yield* wait(c, 4000);
};
/** Water ferries both, then props the gate: she stands in its doorway while Earth walks onto the mat,
 *  and walks on up the slope the moment it rests on her head. */
const waterPropsTheGate = function* (c) {
  yield* go(c, 8);
  c.flag('ladder');
  yield* until(c, () => c.has('aboard'), 0, 3000, 'Earth aboard');
  yield* go(c, 10, { noHop: true });
  c.flag('in_ditch');
  yield* until(c, () => c.has('loaded'), 0, 3000, 'the stone on the bridge');
  yield* go(c, 8, { noHop: true });
  c.flag('ladder_fire');
  yield* until(c, () => c.has('fire_aboard'), 0, 3000, 'Fire aboard');
  yield* go(c, 10, { noHop: true });
  c.flag('fire_in_ditch');
  yield* until(c, () => c.has('fire_down'), 0, 3000, 'Fire down the hatch');
  yield* go(c, 15);                                 // hops Earth on the landing
  c.flag('water_on_mat');
  yield* until(c, () => lifted(c), 0, 3000, 'the stone lifted');
  yield* hopSill(c);
  yield* go(c, 16, { noHop: true, tol: 2 });        // in the doorway, under the open gate
  c.flag('propping');
  yield* until(c, () => c.ent('gate').s.open < 96, 0, 600, 'the gate resting on her head');
  yield* wait(c, 20);
  c.flag('water_go');
  yield* go(c, 20, { noHop: true });                // on up the slope, so Earth can slip in behind
};
/** Earth loads the bridge, then walks onto the mat and follows Water through the held gate. */
const earthWalksTheMat = function* (c) {
  yield* earthBoards(c);
  yield* until(c, () => c.has('in_ditch') && c.player('water').grounded, 0, 3000, 'Water in the ditch');
  yield* until(c, () => c.tx >= 11.2 && c.me.grounded === 1 && c.bottom === 12 * T, IN_RIGHT, 120, 'Earth onto the landing');
  yield* until(c, () => stoneHome(c), IN_RIGHT, 600, 'the stone onto the bridge');
  yield* go(c, 12.3, { noHop: true, tol: 4 });
  c.flag('loaded');
  yield* until(c, () => c.has('propping'), 0, 3000, 'Water propping the gate');
  yield* go(c, 15, { noHop: true, tol: 3 });       // onto the mat: the gate comes down on Water
  yield* until(c, () => c.has('water_go'), 0, 3000, 'Water moving on');
  yield* jump(c, 1, { hold: 12, steerUntil: 17.5 }); // hop up into the doorway behind her
  yield* go(c, 19);
};
/** Earth shoves the stone on across the mat toward the gate instead of letting Fire lift it. */
const earthShovesTheStone = function* (c) {
  yield* earthBoards(c);
  yield* until(c, () => c.has('in_ditch') && c.player('water').grounded, 0, 3000, 'Water in the ditch');
  yield* until(c, () => c.tx >= 11.2 && c.me.grounded === 1 && c.bottom === 12 * T, IN_RIGHT, 120, 'Earth onto the landing');
  yield* until(c, () => c.tx >= 17, IN_RIGHT, 1500, 'Earth shoving the stone through the gate');
  yield* go(c, 20);
};
const waterWaitsInDitch = function* (c) {
  yield* go(c, 8);
  c.flag('ladder');
  yield* until(c, () => c.has('aboard'), 0, 3000, 'Earth aboard');
  yield* go(c, 10, { noHop: true });
  c.flag('in_ditch');
  yield* wait(c, 5000);
};
/** Earth jumps from the landing, as far east as he can, once the gate is open. */
const earthLeapsTheMat = function* (c) {
  yield* earthBoards(c);
  yield* until(c, () => c.has('in_ditch') && c.player('water').grounded, 0, 3000, 'Water in the ditch');
  yield* until(c, () => c.tx >= 11.2 && c.me.grounded === 1 && c.bottom === 12 * T, IN_RIGHT, 120, 'Earth onto the landing');
  yield* until(c, () => stoneHome(c), IN_RIGHT, 600, 'the stone onto the bridge');
  yield* go(c, 12.3, { noHop: true, tol: 4 });
  c.flag('loaded');
  yield* until(c, () => c.has('fire_down') && c.player('water').x < 9 * T, 0, 3000, 'Fire down, Water gone');
  yield* go(c, 11, { noHop: true, tol: 3 });       // back to the west end of the landing for a run-up
  yield* until(c, () => lifted(c), 0, 3000, 'the stone lifted');
  yield* wait(c, 30);
  yield* jump(c, 1, { steerUntil: 20 });            // a running leap toward the gate
  yield* until(c, () => c.tx >= 17, IN_RIGHT, 300, 'Earth past the gate');
  yield* go(c, 20, { noHop: true });
  throw new Error('Earth got past the gate on his own');
};
const waterFerriesFireOnly = function* (c) {
  yield* go(c, 8);
  c.flag('ladder');
  yield* until(c, () => c.has('aboard'), 0, 3000, 'Earth aboard');
  yield* go(c, 10, { noHop: true });
  c.flag('in_ditch');
  yield* until(c, () => c.has('loaded'), 0, 3000, 'the stone on the bridge');
  yield* go(c, 8, { noHop: true });
  c.flag('ladder_fire');
  yield* until(c, () => c.has('fire_aboard'), 0, 3000, 'Fire aboard');
  yield* go(c, 10, { noHop: true });
  c.flag('fire_in_ditch');
  yield* until(c, () => c.has('fire_down'), 0, 3000, 'Fire down the hatch');
  yield* go(c, 8, { noHop: true });
  c.flag('water_on_mat');
  yield* wait(c, 4000);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth'],
    scripts,
    shortcuts: [
      { name: 'Water props the gate with her head and Earth walks over the mat behind her',
        scripts: { fire: fireLiftsAndWaits, water: waterPropsTheGate, earth: earthWalksTheMat } },
      { name: 'Earth shoves the stone on over the mat and through the gate',
        scripts: { fire: function* (c) { yield* wait(c, 5000); }, water: waterWaitsInDitch, earth: earthShovesTheStone } },
      { name: 'Earth leaps the mat from the landing while the gate is open',
        scripts: { fire: fireLiftsAndWaits, water: waterFerriesFireOnly, earth: earthLeapsTheMat } },
    ],
  }],
  roles: {
    'fire,water,earth': {
      fire: 'Walks the lava under the bridge, comes up wearing the stone, and walks it under the lintel.',
      water: 'Wades the ditch with Earth on her head and carries him over the doormat.',
      earth: 'Rides over the mat, then holds the post that unlocks the lintel.',
    },
  },
};
