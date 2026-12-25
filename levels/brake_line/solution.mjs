// Brake Line — solution scripts (one per player) and the shortcuts that must fail.
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, jump, until, wait } from '../../kit.mjs';

const ent = (c, id) => c.ent(id);
const stone = (c) => c.ent('stone').s;
const stoneTx = (c) => (stone(c).x + 15) / TILE;      // stone centre, in tiles
const stoneTy = (c) => (stone(c).y + 15) / TILE;
const on = (c, id) => c.ent(id).s.on === 1;
const openDoor = (c, id) => c.ent(id).s.open >= c.ent(id).def.h - 2;
const pl = (c, e) => c.player(e);
const ptx = (c, e) => (pl(c, e).x + 11) / TILE;

/** Stand still with the body centre within 2 px of px(c) (for taking a stone off a grating). */
export function* settleUnder(c, px) {
  for (let k = 0; k < 400; k++) {
    const d = px() - c.cx;
    if (Math.abs(d) <= 2 && Math.abs(c.me.vx) < 0.01 && c.me.grounded === 1) return;
    if (Math.abs(d) > 24) { yield d > 0 ? IN_RIGHT : IN_LEFT; continue; }
    if (Math.abs(c.me.vx) > 0.01 || Math.abs(d) <= 2) { yield 0; continue; }
    yield d > 0 ? IN_RIGHT : IN_LEFT; yield 0;
  }
  throw new Error(`${c.me.element} could not settle under x=${(px() / TILE).toFixed(2)}`);
}

/** Fire: west through gate X, down his diagonal and lava crawl, into his post at P3. */
export function* fireToPost(c) {
  yield* jump(c, -1, { steerUntil: 27.3 });            // up into the tunnel
  yield* go(c, 5.6, { max: 1200 });                     // along the tunnel, through gate X
  c.flag('fire-past-x');
  yield* until(c, () => c.bottom > 2.5 * TILE && c.me.grounded === 1, IN_LEFT, 120, 'Fire onto his diagonal');
  yield* go(c, 16.4, { max: 600 });                     // across the lava into the niche
  yield* settleUnder(c, () => 17.5 * TILE);             // step off into the hole: down onto his post
  yield* until(c, () => c.bottom >= 14 * TILE && c.me.grounded === 1, 0, 200, 'Fire to drop onto his post');
  yield* settleUnder(c, () => 17.5 * TILE);
  c.flag('fire-at-post');
}
export function* fireStepAside(c) {
  yield* until(c, () => ent(c, 'inner').s.open > 0, 0, 9000, 'the inner door (stone at L)');
  yield* jump(c, 0, { hold: 30 });
  yield* until(c, () => c.tx < 16.6 && c.me.grounded === 1, IN_LEFT, 120, 'Fire into his niche');
}
export function* fireHome(c) {
  yield* go(c, 13.6);
  yield* go(c, 4.5, { max: 1200 });
  yield* go(c, 1.5, { max: 600 });
}
const fire = function* (c) { yield* fireToPost(c); yield* fireStepAside(c); yield* fireHome(c); };

/** Water: down the hill from the crest onto her post at P2. */
export function* waterToPost(c) {
  yield* go(c, 26.6);
  yield* go(c, 25.4);
  yield* go(c, 22.6, { max: 600 });
  yield* settleUnder(c, () => 22.4 * TILE);
  c.flag('water-at-post');
}
export function* waterStepAside(c) {
  yield* until(c, () => pl(c, 'earth').x >= 36 * TILE, 0, 9000, 'Earth in the bay');
  yield* jump(c, 0, { hold: 30 });
  yield* until(c, () => c.tx < 21.6 && c.me.grounded === 1, IN_LEFT, 120, 'Water into her niche');
}
export function* waterHome(c) {
  yield* go(c, 18.6);
  yield* go(c, 13.5, { max: 900 });
  yield* until(c, () => openDoor(c, 'gateX'), 0, 9000, 'gate X (stone on the anvil)');
  yield* go(c, 2.5, { max: 1200 });
}
const water = function* (c) { yield* waterToPost(c); yield* waterStepAside(c); yield* waterHome(c); };

/** Air: down the lift, takes the stone off the anvil from below, brings it up to the shelf. */
export function* airFetch(c) {
  yield* until(c, () => c.has('fire-past-x'), 0, 3000, 'Fire past gate X');
  yield* settleUnder(c, () => 33.3 * TILE);             // on the lift, under the turbine
  yield* jump(c, 0, { hold: 20 });                       // touch the turbine: the lift goes down
  yield* until(c, () => c.bottom >= 20 * TILE - 1 && c.me.grounded === 1, 0, 600, 'Air at the bottom');
  yield* settleUnder(c, () => stone(c).x + 15);          // under the anvil, centred on the stone
  yield* jump(c, 0, { hold: 30 });                       // up through the grating: the stone on her head
  yield* jump(c, -1, { steerUntil: 12.2 });              // into the way out
  yield* go(c, 11.4);
  yield* until(c, () => c.bottom >= 20 * TILE - 1, IN_LEFT, 200, 'down the drop');
  yield* go(c, 30.5, { max: 900 });
  yield* jump(c, 0, { hold: 6 });                        // touch the bottom turbine (it calls the lift)
  yield* until(c, () => ent(c, 'lift').s.y >= 20 * TILE - 2, 0, 900, 'the lift down');
  yield* settleUnder(c, () => 33 * TILE);
  yield* until(c, () => ent(c, 'lift').s.y <= 4 * TILE + 1, 0, 1200, 'the lift up');
  yield* until(c, () => c.tx <= 28.6, IN_LEFT, 600, 'Air west under the lintel');  // the stone stays behind
  c.flag('stone-on-shelf');
  yield* jump(c, -1, { steerUntil: 26.5 });             // up into the tunnel, out of the stone's way
  yield* go(c, 22);
}
export function* airHome(c) {
  yield* until(c, () => openDoor(c, 'gateX'), 0, 9000, 'gate X (stone back on the anvil)');
  yield* go(c, 3.5, { max: 1200 });
}
const air = function* (c) { yield* airFetch(c); yield* airHome(c); };

/** Earth: pushes the stone over the crest, then into the bay and home. */
export function* earthPush(c) {
  yield* until(c, () => c.has('stone-on-shelf') && pl(c, 'air').x < 26 * TILE && c.has('water-at-post') && c.has('fire-at-post'), 0, 9000, 'the stone on the shelf');
  yield* go(c, 32.6);
  yield* until(c, () => stone(c).x < 26.6 * TILE || c.tx <= 28.2, IN_LEFT, 600, 'push the stone over the crest');
  yield* until(c, () => stone(c).x < 26 * TILE, 0, 120, 'the stone to roll');
}
export function* earthHome(c) {
  yield* until(c, () => openDoor(c, 'hatch'), IN_RIGHT, 900, 'the hatch (stone at H)');
  yield* go(c, 36.5);
  yield* until(c, () => openDoor(c, 'inner'), 0, 9000, 'the inner door');
  yield* go(c, 38.5);
}
const earth = function* (c) { yield* earthPush(c); yield* earthHome(c); };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [],
  }],
};
