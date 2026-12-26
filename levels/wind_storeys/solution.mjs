// Wind Storeys: the intended solution. One shaft, three winds (4.0, 2.0, 0.9 from the bottom up), all
// stilled while something heavy stands on the calm plate at the shaft's foot.
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, until, wait, interact, waitFlag } from '../../kit.mjs';

const T = TILE;
export const SH = 19;                       // the shaft column
const calmOn = (c) => c.ent('galeA').s.on === 0;
const feet = (c, el) => { const p = c.player(el); return (p.y + (el === 'air' ? 28 : 30)) / T; };
const inShaft = (c, el) => { const p = c.player(el); const cx = p.x + (el === 'earth' ? 13 : el === 'air' ? 10 : 11); return cx > SH * T && cx < (SH + 1) * T; };

/** Walk into the shaft and stand still in it until the wind has carried you to `row` (feet) or above. */
export function* rideTo(c, row, what, max = 900) {
  yield* go(c, SH, { tol: 3, noHop: true });
  yield* until(c, () => c.bottom / T <= row, 0, max, what);
}
/** Earth: from the top of his wind, a ground pound dives him to the foot; he steps off the column onto the calm. */
export function* diveToCalm(c) {
  yield* until(c, () => inShaft(c, 'earth') && c.me.grounded === 0, IN_RIGHT, 300, 'earth into the gale');
  yield* wait(c, 10);
  yield* wait(c, 3, IN_DOWN);
  yield* until(c, () => c.bottom / T >= 19.9 && c.me.grounded === 1, 0, 200, 'the dive to land');
  yield* until(c, () => calmOn(c), IN_LEFT, 120, 'earth onto the calm');
  yield* go(c, 18, { tol: 4, noHop: true });
}

/** Step west off the crawl into the dead shaft and fall straight down it. */
export function* dropDownShaft(c, what) {
  yield* until(c, () => c.cx < (SH + 1) * T - 12, IN_LEFT, 120, what);
  yield* until(c, () => c.bottom / T >= 19.9 && c.me.grounded === 1, 0, 300, what);
}

export const fire = function* (c) {
  yield* rideTo(c, 8.2, 'fire to the top of the middle wind');
  c.flag('fire_waiting');
  yield* until(c, () => c.bottom / T <= 2.0, 0, 600, 'Air to carry fire up');
  yield* until(c, () => c.tx >= 20.6, IN_RIGHT, 120, 'fire off Air into the crawl');
  c.flag('fire_up');
  yield* until(c, () => c.ent('niche_gate').s.open >= 30, 0, 2000, 'the niche gate');
  yield* go(c, 26, { noHop: true });
  yield* interact(c);
  yield* go(c, 20.3, { tol: 4, noHop: true });
  c.flag('fire_out');
  yield* until(c, () => calmOn(c) && feet(c, 'air') > 5, 0, 1200, 'the calm');
  yield* dropDownShaft(c, 'fire down the dead shaft');
  yield* go(c, 24, { noHop: true });
};

export const air = function* (c) {
  yield* waitFlag(c, 'fire_waiting');
  yield* rideTo(c, 2.9, 'air carrying fire up');
  yield* waitFlag(c, 'fire_out');
  yield* until(c, () => calmOn(c), 0, 3000, 'the calm');
  yield* until(c, () => c.bottom / T >= 19.9 && c.me.grounded === 1, 0, 300, 'air down the dead shaft');
  yield* go(c, 27, { noHop: true });
};

export const earth = function* (c) {
  yield* waitFlag(c, 'fire_up');
  yield* rideTo(c, 14.2, 'earth to the top of the strong wind');
  yield* until(c, () => c.me.grounded === 1 && c.tx < 18.5, IN_LEFT, 200, 'earth onto his storey');
  yield* go(c, 16, { noHop: true });
  yield* waitFlag(c, 'fire_out');
  yield* diveToCalm(c);
  yield* until(c, () => c.player('fire').inDoor && c.player('air').inDoor, 0, 900, 'both home');
  yield* rideTo(c, 14.2, 'earth back up');
  yield* until(c, () => c.me.grounded === 1 && c.tx < 18.5, IN_LEFT, 200, 'earth onto his storey');
  yield* go(c, 12, { noHop: true });
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'earth', 'air'], scripts: { fire, earth, air }, shortcuts: [] }],
  roles: { 'fire,earth,air': {
    fire: 'Rides up first so Air can carry him to the clock in his lava niche.',
    earth: 'Holds the niche gate from his storey, then dives down to still the winds.',
    air: 'Carries Fire up through the top breeze, then drops home in the calm.',
  } },
};
