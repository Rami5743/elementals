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
const at = (c, id, row) => Math.abs(c.ent(id).s.y - row * T) < 1;
const up = (c, id) => c.ent(id).s.open >= PORT - 2;
// low enough to walk under: a body goes through as soon as the shutter clears it
const passable = (c, gate) => c.ent(gate + 'Shutter').s.open >= 34 && c.ent(gate + 'Port').s.open >= 64;
const grounded = (c) => c.me.grounded === 1;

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
const water = function* (c) {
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
const fire = function* (c) {
  yield* go(c, 14, { noHop: true });
  yield* hold(c, () => grounded(c) && at(c, 'lift', 11), 'on the lift');
  c.flag('fireOnLift');
  yield* hold(c, () => c.has('aboard'), 'Air on my head');
  yield* hold(c, () => at(c, 'lift', 17), 'riding down');
  yield* hold(c, () => passable(c, 'well'), 'Water to let go');
  yield* go(c, 17, { noHop: true }); // off the lift as it leaves
  c.flag('inVault');
  yield* hold(c, () => c.has('airOff'), 'Air off my head');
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
const air = function* (c) {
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
  for (const who of ['fire', 'water']) {
    yield* go(c, 38, { noHop: true }); // 5. on the turbine: the hoist comes down
    yield* hold(c, () => at(c, 'hoist', 18) && up(c, 'loadPort') && c.has(who + 'AtGate'), `hoist down, ${who} waiting`);
    yield* go(c, 37, { noHop: true }); // let go
    yield* hold(c, () => c.player(who).x > 31 * T && c.player(who).grounded === 1 && c.player(who).y < 11 * T, `${who} in the loft`);
  }
  yield* go(c, 36, { noHop: true });
};

export const solutions = {
  sets: [{ elements: ['fire', 'water', 'air'], scripts: { fire, water, air }, shortcuts: [] }],
  roles: {
    water: 'Holds the well lift down from upstairs, and lets go to open its gate.',
    fire: 'Holds both lifts down from the vault: letting go lets Water off one and Air onto the other.',
    air: 'Holds the hoist down from the loft, and lets go for each of the others to board it.',
  },
};
