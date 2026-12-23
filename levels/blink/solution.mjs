// Blink: every key here brings a lift and, when it is LET GO, opens the gate at that lift's foot.
// Each gate is a sixteen-tile portcullis and a five-tile shutter in one doorway, the shutter
// inverted: while a key is held the portcullis goes right up but the shutter is down; let go, the
// shutter is up at once and the portcullis takes two seconds to come down. Letting go also sends
// the lift away, so the gate is open only while its lift is leaving.
//   The well (lift 1, west): held, it comes DOWN to the vault. Its gate lets a rider OFF.
//   The hoist (lift 2, east): held, it comes DOWN to a notch below the vault floor. Its gate lets
//   a boarder ON, and the hoist carries them up to the loft and the exits.
//   keyWater (upstairs, Water's pocket): the well.
//   keyFire  (vault, Fire's pocket): the well AND the hoist.
//   keyAir   (turbine in the loft): the hoist.
// Order:
//   1. Fire boards the well lift with Air on his head; Water drops into her pocket: down they go.
//      Water climbs out: the well gate opens as the lift rises, and they step off into the vault.
//   2. Water rides the lift's way back up and boards it. Air waits at the loading gate.
//   3. Fire drops into his pocket: the well lift takes Water down, and the hoist comes down empty.
//   4. Fire climbs out: one release, two gates. Water steps off the well lift; Air steps onto the
//      hoist as it leaves, and rides up to the loft.
//   5. Air stands on her turbine: the hoist comes down. She steps off: Fire boards and rides up.
//      Again for Water. Home.
import { TILE, IN_RIGHT, go, jump, drop, until, waitFlag, climbOnto } from '../../kit.mjs';

const T = TILE;
const PORT = 16 * T;
export const at = (c, id, row) => Math.abs(c.ent(id).s.y - row * T) < 1;
export const up = (c, id) => c.ent(id).s.open >= PORT - 2;
// low enough to walk under: a body goes through as soon as the shutter clears it
export const passable = (c, gate) => c.ent(gate + 'Shutter').s.open >= 34 && c.ent(gate + 'Port').s.open >= 64;
export const grounded = (c) => c.me.grounded === 1;

export function* hold(c, pred, what, max = 6000) { yield* until(c, pred, 0, max, what); }

// climb out of a pocket through its one-way lid at x (floor row r), stepping off it to x + dir
export function* climbOut(c, x, r, dir) {
  yield* jump(c, 0, { hold: 20 });
  yield* until(c, () => grounded(c) && c.bottom <= r * T, 0, 120, 'back on the lid');
  yield* go(c, x + dir, { noHop: true });
}

// from in front of the loading gate, onto the hoist as it leaves, and up to the loft
export function* board(c) {
  yield* hold(c, () => c.ent('hoist').s.y >= 17.5 * T && up(c, 'loadPort'), 'the hoist down');
  yield* hold(c, () => passable(c, 'load'), 'the loading gate to open');
  yield* until(c, () => c.tx >= 29.5, IN_RIGHT, 60, 'into the doorway');
  if (c.ent('hoist').s.y < 17 * T - 2) yield* jump(c, 1, { hold: 8, steerUntil: 30.4 }); // it has risen past the floor
  yield* until(c, () => grounded(c) && c.tx >= 30.3, IN_RIGHT, 120, 'onto the hoist');
  if (Math.abs(c.tx - 30.5) > 0.4) throw new Error(`${c.me.element} missed the hoist (at ${c.tx.toFixed(2)})`);
  yield* hold(c, () => at(c, 'hoist', 11), 'riding up');
}

/** @type {import('../../kit.mjs').Script} */
export const water = function* (c) {
  yield* go(c, 2, { noHop: true }); // over the lid to the gem in the corner
  yield* jump(c, -1, { hold: 30, steerUntil: 1 });
  yield* until(c, () => grounded(c), 0, 120, 'landing');
  yield* waitFlag(c, 'aboard');
  yield* go(c, 3, { noHop: true });
  yield* drop(c); // 1. into the pocket: the lift goes down with Fire and Air
  yield* hold(c, () => at(c, 'lift', 17) && up(c, 'wellPort'), 'lift down, portcullis up');
  yield* climbOut(c, 3, 11, 1); // let go: the well gate opens as the lift rises
  yield* hold(c, () => c.has('inVault'), 'the pair in the vault');
  yield* hold(c, () => at(c, 'lift', 11), 'the lift back up');
  yield* go(c, 14, { noHop: true }); // 2. aboard
  yield* hold(c, () => grounded(c), 'standing on the lift');
  c.flag('waterAboard');
  yield* hold(c, () => at(c, 'lift', 17), 'riding down'); // 3.
  yield* hold(c, () => passable(c, 'well'), 'Fire to let go'); // 4.
  yield* go(c, 27, { noHop: true });
  yield* hold(c, () => c.has('fireUp'), 'Fire up the hoist');
  yield* go(c, 28, { noHop: true });
  c.flag('waterAtGate');
  yield* board(c); // 5.
  yield* go(c, 33, { noHop: true });
};

/** @type {import('../../kit.mjs').Script} */
export const fire = function* (c) {
  yield* go(c, 14, { noHop: true });
  yield* hold(c, () => grounded(c) && at(c, 'lift', 11), 'on the lift');
  c.flag('fireOnLift');
  yield* hold(c, () => c.has('aboard'), 'Air on my head');
  yield* hold(c, () => at(c, 'lift', 17), 'riding down');
  yield* hold(c, () => passable(c, 'well'), 'Water to let go');
  yield* go(c, 17, { noHop: true }); // off the lift as it leaves
  c.flag('inVault');
  yield* hold(c, () => c.has('airOff'), 'Air off my head');
  yield* hold(c, () => c.has('airAtGate'), 'Air at the loading gate');
  yield* go(c, 23, { noHop: true }); // the gem under the vault roof
  yield* jump(c, 0);
  yield* go(c, 18, { noHop: true });
  yield* hold(c, () => c.has('waterAboard') && c.has('airAtGate'), 'Water aboard, Air at the loading gate');
  yield* drop(c); // 3. both lifts come down
  yield* hold(c, () => at(c, 'lift', 17) && at(c, 'hoist', 18) && up(c, 'wellPort') && up(c, 'loadPort'), 'both lifts down');
  yield* climbOut(c, 18, 17, 1); // 4. let go: Water off one, Air onto the other
  yield* go(c, 28, { noHop: true });
  c.flag('fireAtGate');
  yield* board(c); // 5.
  yield* go(c, 34, { noHop: true });
  c.flag('fireUp');
};

/** @type {import('../../kit.mjs').Script} */
export const air = function* (c) {
  yield* hold(c, () => c.has('fireOnLift'), 'Fire on the lift');
  yield* climbOnto(c, 'fire');
  yield* hold(c, () => grounded(c) && c.bottom === c.player('fire').y, 'on Fire');
  c.flag('aboard');
  yield* hold(c, () => c.has('inVault') && c.player('fire').x >= 16 * T, 'in the vault');
  yield* jump(c, 1, { hold: 12, steerUntil: 21 });
  yield* until(c, () => grounded(c), 0, 120, 'landing');
  c.flag('airOff');
  yield* go(c, 28, { noHop: true });
  c.flag('airAtGate');
  yield* board(c); // 4.
  yield* go(c, 38, { noHop: true });
  yield* jump(c, 0); // the gem over the turbine
  for (const who of ['fire', 'water']) {
    yield* go(c, 38, { noHop: true }); // 5. on the turbine: the hoist comes down
    yield* hold(c, () => at(c, 'hoist', 18) && up(c, 'loadPort') && c.has(who + 'AtGate'), `hoist down, ${who} waiting`);
    yield* go(c, 37, { noHop: true }); // let go
    yield* hold(c, () => c.player(who).x > 31 * T && c.player(who).grounded === 1 && c.player(who).y < 11 * T, `${who} in the loft`);
  }
  yield* go(c, 36, { noHop: true });
};

// ---- shortcuts that must fail ------------------------------------------------------------

// Water lets go and runs for the well, to drop down the shaft and out under the same window.
const waterChasesTheLift = function* (c) {
  yield* waitFlag(c, 'aboard');
  yield* go(c, 3, { noHop: true });
  yield* drop(c);
  yield* hold(c, () => at(c, 'lift', 17) && up(c, 'wellPort'), 'lift down, portcullis up');
  yield* climbOut(c, 3, 11, 1);
  yield* go(c, 13, { noHop: true });
  yield* until(c, () => c.tx >= 14.5 || c.me.grounded === 0, IN_RIGHT, 60, 'into the shaft');
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 300, 'landing');
  yield* until(c, () => c.tx >= 16.5, IN_RIGHT, 240, 'out of the well into the vault');
  yield* go(c, 27, { noHop: true });
};

// Fire lets go of both lifts and runs to catch the hoist himself.
const fireChasesTheHoist = function* (c) {
  yield* go(c, 14, { noHop: true });
  yield* hold(c, () => grounded(c) && at(c, 'lift', 11), 'on the lift');
  c.flag('fireOnLift');
  yield* hold(c, () => c.has('aboard'), 'Air on my head');
  yield* hold(c, () => at(c, 'lift', 17), 'riding down');
  yield* hold(c, () => passable(c, 'well'), 'Water to let go');
  yield* go(c, 17, { noHop: true });
  c.flag('inVault');
  yield* hold(c, () => c.has('airOff'), 'Air off my head');
  yield* go(c, 18, { noHop: true });
  yield* drop(c);
  yield* hold(c, () => at(c, 'hoist', 18) && up(c, 'loadPort'), 'the hoist down');
  yield* climbOut(c, 18, 17, 1);
  yield* go(c, 28, { noHop: true });
  if (!passable(c, 'load')) throw new Error('fire reached the loading gate after it had shut');
  yield* board(c);
};
const airStaysInTheVault = function* (c) {
  yield* hold(c, () => c.has('fireOnLift'), 'Fire on the lift');
  yield* climbOnto(c, 'fire');
  yield* hold(c, () => grounded(c) && c.bottom === c.player('fire').y, 'on Fire');
  c.flag('aboard');
  yield* hold(c, () => c.has('inVault') && c.player('fire').x >= 16 * T, 'in the vault');
  yield* jump(c, 1, { hold: 12, steerUntil: 21 });
  yield* until(c, () => grounded(c), 0, 120, 'landing');
  c.flag('airOff');
  yield* go(c, 16, { noHop: true }); // out of Fire's way
};

// Air props the well gate on her head, so that Water can walk off the lift while Fire keeps it down.
const airPropsTheWellGate = function* (c) {
  yield* hold(c, () => c.has('fireOnLift'), 'Fire on the lift');
  yield* climbOnto(c, 'fire');
  yield* hold(c, () => grounded(c) && c.bottom === c.player('fire').y, 'on Fire');
  c.flag('aboard');
  yield* hold(c, () => c.has('inVault') && c.player('fire').x >= 16 * T, 'in the vault');
  yield* jump(c, 1, { hold: 12, steerUntil: 21 });
  yield* until(c, () => grounded(c), 0, 120, 'landing');
  c.flag('airOff');
  c.flag('airAtGate'); // (a lie, so that Fire presses)
  yield* go(c, 15, { noHop: true }); // back under the well gate while it is still open, and stay
  yield* hold(c, () => c.has('waterAboard') && at(c, 'lift', 17), 'Water down');
  yield* hold(c, () => c.player('water').x > 16 * T, 'Water out', 900);
};
const waterWalksUnderTheProp = function* (c) {
  yield* waitFlag(c, 'aboard');
  yield* go(c, 3, { noHop: true });
  yield* drop(c);
  yield* hold(c, () => at(c, 'lift', 17) && up(c, 'wellPort'), 'lift down, portcullis up');
  yield* climbOut(c, 3, 11, 1);
  yield* hold(c, () => at(c, 'lift', 11), 'the lift back up');
  yield* go(c, 14, { noHop: true });
  yield* hold(c, () => grounded(c), 'standing on the lift');
  c.flag('waterAboard');
  yield* hold(c, () => at(c, 'lift', 17), 'riding down');
  yield* until(c, () => c.tx >= 16.5, IN_RIGHT, 600, 'off the held-down lift under the propped gate');
};
const fireKeepsHolding = function* (c) {
  yield* go(c, 14, { noHop: true });
  yield* hold(c, () => grounded(c) && at(c, 'lift', 11), 'on the lift');
  c.flag('fireOnLift');
  yield* hold(c, () => c.has('aboard'), 'Air on my head');
  yield* hold(c, () => at(c, 'lift', 17), 'riding down');
  yield* hold(c, () => passable(c, 'well'), 'Water to let go');
  yield* go(c, 17, { noHop: true });
  c.flag('inVault');
  yield* hold(c, () => c.has('airOff'), 'Air off my head');
  yield* go(c, 18, { noHop: true });
  yield* hold(c, () => c.has('waterAboard'), 'Water aboard');
  yield* drop(c); // and never lets go
  yield* hold(c, () => false, 'nothing', 3000);
};

export const solutions = {
  sets: [{ elements: ['fire', 'water', 'air'], scripts: { fire, water, air },
    shortcuts: [
      { name: 'Water lets go and runs to drop down the well behind the lift', scripts: { fire, water: waterChasesTheLift, air }, maxTicks: 3000 },
      { name: 'Fire lets go and runs to catch the hoist himself', scripts: { fire: fireChasesTheHoist, water, air: airStaysInTheVault }, maxTicks: 3000 },
      { name: 'Air props the well gate open so Fire need never let go', scripts: { fire: fireKeepsHolding, water: waterWalksUnderTheProp, air: airPropsTheWellGate }, maxTicks: 4000 },
    ],
  }],
  roles: {
    water: 'Holds the well lift down from upstairs, and lets go to open its gate.',
    fire: 'Holds both lifts down from the vault: letting go lets Water off one and Air onto the other.',
    air: 'Holds the hoist down from the loft, and lets go for each of the others to board it.',
  },
};
