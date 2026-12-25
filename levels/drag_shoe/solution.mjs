// Drag Shoe: solution scripts. Run with `node kit.mjs check drag_shoe`.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until } from '../../kit.mjs';
import { climbAboard, rideAlong, waitStill } from '../_lib.mjs';

const T = TILE;
// --- what the level is doing, read from the game ---
export const shoeOnA = (c) => { const s = c.ent('shoe').s; return s.x > 12.9 * T && s.x < 13.4 * T && s.y > 7.9 * T && s.y < 8.5 * T; };
export const stoneAtA = (c) => c.ent('hA').s.on === 1;
export const stoneAtB = (c) => c.ent('hB').s.on === 1;
export const stoneAtC = (c) => c.ent('hC').s.on === 1;
export const vaultOpen = (c) => c.ent('outer').s.open >= 90 && c.ent('inner').s.open >= 90;
export const trapOpen = (c) => c.ent('trap').s.open >= 60;
export const gateOpen = (c) => c.ent('gate').s.open >= 90;
export const pocketOpen = (c) => c.ent('pocket').s.open >= 60;
export const below = (c, el) => c.player(el).y > 7 * T;           // through the trapdoor
export const inHall = (c, el) => c.player(el).y > 17 * T;          // down in the outer hall
const earthAhead = (c) => c.player('earth').y > 11 * T && c.player('earth').x > 6 * T;
export const everyoneDown = (c) => ['water', 'earth', 'air'].every((el) => below(c, el));

/** Fall through the open trapdoor from where you stand. */
export function* dropThroughTrap(c, x) {
  yield* go(c, x, { noHop: true });
  yield* until(c, () => trapOpen(c), 0, 3000, 'the trapdoor');
  yield* until(c, () => c.me.grounded && c.bottom === 11 * T, 0, 200, 'the lower hall');
}
/** Through a grating underfoot, down to the next floor. */
export function* dropTo(c, row) {
  yield 0;
  yield* until(c, () => c.me.grounded && c.bottom === row * T, IN_DOWN, 200, `the floor at row ${row}`);
}
/** From the lower hall down into the crawl. */
export function* intoCrawl(c) {
  yield* go(c, 1, { noHop: true });
  yield* dropTo(c, 14);
}
/** In the outer hall: wait for the vault, hop the sludge, go home. */
const ORDER = ['fire', 'air', 'water', 'earth'];          // into the vault, furthest exit first
export function* home(c, waitX, exitX) {
  yield* go(c, waitX, { noHop: true });
  yield* until(c, () => vaultOpen(c), 0, 6000, 'the vault to open');
  const ahead = ORDER[ORDER.indexOf(c.me.element) - 1];
  if (ahead) yield* until(c, () => c.player(ahead).x > 27 * T, 0, 2000, `${ahead} into the vault`);
  yield* go(c, exitX);
}

const air = function* (c) {
  yield* go(c, 1, { noHop: true });                       // the turbine runs the loft belt
  yield* until(c, () => shoeOnA(c), 0, 600, 'the shoe on the grating');
  yield* dropThroughTrap(c, 2);
  yield* go(c, 5);
  yield* until(c, () => c.has('fireIn'), 0, 3000, 'fire in the pocket');
  yield* until(c, () => earthAhead(c), 0, 3000, 'earth ahead in the crawl');
  yield* intoCrawl(c);
  yield* go(c, 2, { noHop: true });
  yield* dropTo(c, 21);
  yield* go(c, 18, { noHop: true });
  yield* jump(c, 0);                                       // her gem
  yield* home(c, 17, 31);
};

const earth = function* (c) {
  yield* until(c, () => c.ent('berth').s.open >= 120, 0, 900, 'the berth door');
  yield* until(c, () => c.ent('stone').s.x > 10 * T, IN_RIGHT, 600, 'the stone away');
  yield* until(c, () => stoneAtA(c), 0, 300, 'the stone at the shoe');
  yield* dropThroughTrap(c, 3);
  yield* go(c, 2);
  yield* until(c, () => c.has('fireIn'), 0, 3000, 'fire in the pocket');
  yield* intoCrawl(c);
  yield* go(c, 10, { noHop: true });
  yield* until(c, () => pocketOpen(c) && inHall(c, 'fire'), 0, 4000, 'the pocket door, and fire gone');
  yield* go(c, 17, { noHop: true });
  yield* until(c, () => c.me.grounded && c.bottom === 12 * T, IN_JUMP, 60, 'up through the lower grating');
  yield* until(c, () => gateOpen(c), 0, 120, 'the gate to latch');
  yield* go(c, 22, { noHop: true });                       // the stone follows him down
  yield* waitStill(c, 'stone');
  yield* until(c, () => c.ent('outer').s.on === 1, 0, 60, 'the outer vault door to latch');
  // and back up: push the stone to the middle grating
  yield* until(c, () => c.cx < 17.6 * T, IN_LEFT, 900, 'pushed back to the middle grating');
  yield* waitStill(c, 'stone');
  yield* dropTo(c, 14);
  yield* go(c, 12, { noHop: true });
  yield* dropTo(c, 21);
  yield* go(c, 15, { noHop: true });
  yield* jump(c, 0);                                       // his gem
  yield* home(c, 15, 29);
};

const water = function* (c) {
  yield* dropThroughTrap(c, 4);
  yield* go(c, 8);
  yield* jump(c, 0);                                       // her gem, overhead
  c.flag('waterReady');
  yield* until(c, () => c.has('fireOn'), 0, 600, 'fire aboard');
  yield* go(c, 12);                                        // across her water to the pocket
  yield* until(c, () => c.has('fireIn'), 0, 600, 'fire off');
  yield* go(c, 7);
  yield* until(c, () => earthAhead(c), 0, 3000, 'earth ahead in the crawl');
  yield* intoCrawl(c);
  yield* go(c, 2, { noHop: true });
  yield* dropTo(c, 21);
  yield* home(c, 14, 30);
};

const fire = function* (c) {
  yield* dropThroughTrap(c, 3);
  yield* until(c, () => c.has('waterReady') && c.player('water').grounded, 0, 900, 'water at the channel');
  yield* go(c, 7);
  yield* climbAboard(c, 'water');
  c.flag('fireOn');
  yield* rideAlong(c, 'water', () => c.player('water').x > 11.9 * T, 900);
  yield* until(c, () => c.me.grounded && c.bottom === 11 * T && c.cx > 13 * T, IN_RIGHT, 200, 'the lava pocket');
  c.flag('fireIn');
  yield* until(c, () => everyoneDown(c), 0, 3000, 'everyone through the trapdoor');
  yield* until(c, () => c.me.grounded && c.bottom === 9 * T, IN_JUMP, 60, 'up through the grating');
  yield* go(c, 17, { noHop: true });                       // the stone follows him down
  yield* until(c, () => stoneAtB(c), 0, 300, 'the stone at the lower grating');
  yield* dropTo(c, 14);
  yield* go(c, 12, { noHop: true });
  yield* dropTo(c, 21);
  yield* go(c, 5, { noHop: true });
  yield* jump(c, 0);                                       // his gem, up in the hall
  yield* home(c, 20, 32);
};

export { fire, water, earth, air };

// --- shortcuts that must fail ---

/** A: Fire, wearing the shoe, walks the stone on past the middle grating instead of dropping. */
const fireWalksOn = function* (c) {
  const gen = fire(c);
  for (let r = gen.next(); !r.done; r = gen.next()) {
    if (c.has('fireIn') && c.me.grounded && c.cx > 16.6 * T && c.bottom <= 12 * T) break;
    yield r.value;
  }
  yield* go(c, 21, { noHop: true, max: 600 });             // the gate past the grating will not open for him
};

/** B: a tower in the outer hall puts Earth up into the pocket under the last grating, to work its plate himself. */
const towerBase = function* (c) {
  yield* dropThroughTrap(c, 3);
  yield* go(c, 6);
  yield* until(c, () => c.has('towerGo'), 0, 3000, 'the tower');
  yield* intoCrawl(c);
  yield* go(c, 2, { noHop: true });
  yield* dropTo(c, 21);
  yield* go(c, 22, { noHop: true });
  c.flag('baseIn');
  yield* until(c, () => false, 0, 5000, 'forever');
};
const towerMiddle = function* (c) {
  yield* dropThroughTrap(c, 4);
  yield* go(c, 7);
  c.flag('towerGo');
  yield* until(c, () => c.has('baseIn'), 0, 3000, 'the base');
  yield* intoCrawl(c);
  yield* go(c, 2, { noHop: true });
  yield* dropTo(c, 21);
  yield* go(c, 20, { noHop: true });
  yield* climbAboard(c, 'fire');
  c.flag('middleOn');
  yield* until(c, () => false, 0, 5000, 'forever');
};
const towerTop = function* (c) {
  yield* until(c, () => c.ent('berth').s.open >= 120, 0, 900, 'the berth door');
  yield* until(c, () => c.ent('stone').s.x > 10 * T, IN_RIGHT, 600, 'the stone away');
  yield* until(c, () => stoneAtA(c), 0, 300, 'the stone at the shoe');
  yield* dropThroughTrap(c, 3);
  yield* go(c, 8);
  yield* until(c, () => c.has('middleOn'), 0, 3000, 'the tower');
  yield* intoCrawl(c);
  yield* go(c, 2, { noHop: true });
  yield* dropTo(c, 21);
  yield* go(c, 19, { noHop: true });
  yield* climbAboard(c, 'water');
  for (let k = 0; k < 6; k++) {                             // jump for the pocket, again and again
    for (let t = 0; t < 40; t++) { const d = 22.5 * T - c.cx; yield (t < 20 ? IN_JUMP : 0) | (Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT); }
    if (c.bottom <= 17 * T) break;
  }
  yield* until(c, () => c.bottom <= 17 * T, 0, 30, 'up into the pocket under the last grating');
  yield* go(c, 21);                                         // (never reached)
};

const airStandsBy = function* (c) {
  yield* go(c, 1, { noHop: true });
  yield* until(c, () => shoeOnA(c), 0, 600, 'the shoe on the grating');
  yield* dropThroughTrap(c, 2);
  yield* go(c, 9);
};

/** C: Earth leaves the stone at the last grating (the outer door latches) and never pushes it back up. */
const earthLeavesItLow = function* (c) {
  const gen = earth(c);
  for (let r = gen.next(); !r.done; r = gen.next()) {
    if (c.ent('outer').s.on === 1 && c.me.grounded && c.cx > 22.4 * T) break;
    yield r.value;
  }
  yield* waitStill(c, 'stone');
  yield* dropTo(c, 17);                                     // into the pocket: a dead end
  yield* until(c, () => false, 0, 3000, 'a way out of the pocket');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [
      { name: 'Fire walks the stone on past the middle grating', scripts: { fire: fireWalksOn, water, earth, air }, maxTicks: 3000 },
      { name: 'A tower lifts Earth into the pocket under the last grating', scripts: { fire: towerBase, water: towerMiddle, earth: towerTop, air: airStandsBy }, maxTicks: 4000 },
      { name: 'Earth leaves the stone at the last grating', scripts: { fire, water, earth: earthLeavesItLow, air }, maxTicks: 4000 },
    ],
  }],
};
