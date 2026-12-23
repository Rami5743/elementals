// Blink: one key brings the lift down the well and, when it is LET GO, opens the gate at the foot.
// The well gate is a sixteen-tile portcullis and a four-tile shutter in one doorway, the shutter
// inverted: held, the portcullis goes right up but the shutter is down; let go, the shutter is up
// at once and the portcullis takes two seconds to come down. Letting go also sends the lift back
// up, so the rider steps off it as it leaves. The yard gate is the other way round (portcullis
// inverted): it opens for two seconds after a key is PRESSED, and only while the key stays down.
//   keyWater (upstairs, in Water's pocket): lift + well gate.
//   keyFire  (in the vault, in Fire's pocket): lift + well gate + yard gate.
//   keyAir   (turbine, beyond the yard gate): yard gate.
// Order:
//   1. Fire boards the lift with Air on his head; Water drops into her pocket: down they go.
//      Water climbs out: the well gate opens as the lift rises, and they step off into the vault.
//   2. Water walks to the lift, which has come back up, and boards it. Air waits at the yard gate.
//   3. Fire drops into his pocket: the lift takes Water down, and the yard gate opens for Air.
//   4. Fire climbs out: the well gate opens and Water steps off.
//   5. Air stands on her turbine: the yard gate opens for Fire and Water. Home.
import { TILE, go, jump, drop, until, wait, waitFlag, climbOnto } from '../../kit.mjs';

const T = TILE;
const PORT = 16 * T;
const liftAt = (c, row) => Math.abs(c.ent('lift').s.y - row * T) < 1;
const up = (c, id) => c.ent(id).s.open >= PORT - 2;
const wellOpen = (c) => c.ent('wellShutter').s.open >= 4 * T - 2 && c.ent('wellPort').s.open >= 64;
const yardOpen = (c) => c.ent('yardShutter').s.open >= 4 * T - 2 && c.ent('yardPort').s.open >= 64;
// low enough to walk under: the rider steps off the rising lift as soon as the shutter clears a body
const wellPassable = (c) => c.ent('wellShutter').s.open >= 34 && c.ent('wellPort').s.open >= 64;
const grounded = (c) => c.me.grounded === 1;
const near = (c, el, x) => Math.abs(c.player(el).x / T + 0.35 - (x + 0.5)) < 0.5;

function* hold(c, pred, what, max = 6000) { yield* until(c, pred, 0, max, what); }

// climb out of a pocket through its one-way lid at x, landing beside it on the side dir
function* climbOut(c, x, dir) {
  yield* jump(c, 0, { hold: 20 });
  yield* until(c, () => grounded(c) && c.bottom <= (x === 3 ? 11 : 17) * T, 0, 120, 'back on the lid');
  yield* go(c, x + dir, { noHop: true });
}

function* hopSludge(c, to) {
  yield* go(c, 31, { noHop: true, tol: 4 });
  yield* jump(c, 1, { hold: 6, steerUntil: 33.6 });
  yield* go(c, to, { noHop: true });
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'aboard');
  yield* go(c, 3, { noHop: true });
  yield* drop(c); // 1. into the pocket: the lift goes down with Fire and Air
  yield* hold(c, () => liftAt(c, 17) && up(c, 'wellPort'), 'lift down, portcullis up');
  yield* climbOut(c, 3, 1); // let go: the well gate opens as the lift rises
  yield* hold(c, () => c.has('inVault'), 'the pair in the vault');
  yield* hold(c, () => liftAt(c, 11), 'the lift back up');
  yield* go(c, 14, { noHop: true }); // 2. aboard
  yield* hold(c, () => grounded(c), 'standing on the lift');
  c.flag('waterAboard');
  yield* hold(c, () => liftAt(c, 17), 'riding down'); // 3.
  yield* hold(c, () => wellPassable(c), 'Fire to let go'); // 4.
  yield* go(c, 30, { noHop: true });
  c.flag('waterAtYard');
  yield* hold(c, () => yardOpen(c), 'Air on her turbine');
  yield* hold(c, () => c.player('fire').x > 33 * T, 'Fire over the sill');
  yield* hopSludge(c, 34); // 5.
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 14, { noHop: true });
  yield* hold(c, () => grounded(c) && liftAt(c, 11), 'on the lift');
  c.flag('fireOnLift');
  yield* hold(c, () => c.has('aboard'), 'Air on my head');
  yield* hold(c, () => liftAt(c, 17), 'riding down');
  yield* hold(c, () => wellPassable(c), 'Water to let go');
  yield* go(c, 17, { noHop: true }); // off the lift as it leaves
  c.flag('inVault');
  yield* hold(c, () => c.has('airOff'), 'Air off my head');
  yield* go(c, 18, { noHop: true });
  yield* hold(c, () => c.has('waterAboard') && c.has('airAtYard'), 'Water aboard, Air at the yard gate');
  yield* drop(c); // 3. the lift takes Water down; the yard gate opens for Air
  yield* hold(c, () => liftAt(c, 17) && up(c, 'wellPort') && c.has('airThrough'), 'Water down, Air through');
  yield* climbOut(c, 18, 1); // 4. let go: Water steps off
  yield* go(c, 31, { noHop: true });
  c.flag('fireAtYard');
  yield* hold(c, () => yardOpen(c), 'Air on her turbine');
  yield* hopSludge(c, 36); // 5.
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* hold(c, () => c.has('fireOnLift'), 'Fire on the lift');
  yield* climbOnto(c, 'fire');
  yield* hold(c, () => grounded(c) && c.bottom === c.player('fire').y, 'on Fire');
  c.flag('aboard');
  yield* hold(c, () => c.has('inVault') && c.player('fire').x >= 16 * T, 'in the vault');
  yield* jump(c, 1, { hold: 12, steerUntil: 20 });
  yield* until(c, () => grounded(c), 0, 120, 'landing');
  c.flag('airOff');
  yield* go(c, 31, { noHop: true });
  c.flag('airAtYard');
  yield* hold(c, () => yardOpen(c), 'Fire to press his key');
  yield* hopSludge(c, 37);
  c.flag('airThrough');
  yield* hold(c, () => c.has('waterAtYard') && c.has('fireAtYard'), 'both at the yard gate');
  yield* go(c, 38, { noHop: true }); // 5. onto the turbine
  yield* hold(c, () => c.player('water').x > 33.5 * T, 'Water through');
  yield* go(c, 37, { noHop: true });
};

export const solutions = {
  sets: [{ elements: ['fire', 'water', 'air'], scripts: { fire, water, air }, shortcuts: [] }],
  roles: {
    water: 'Holds the lift down from upstairs, and lets go to open the well gate.',
    fire: 'Holds the lift down from the vault for Water, which also opens the yard gate for Air.',
    air: "Stands on the turbine beyond the yard gate to let the other two through.",
  },
};
