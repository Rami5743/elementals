// Brake Line — solution scripts (one per player) and the shortcuts that must fail.
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, interact, jump, runJump, until, wait } from '../../kit.mjs';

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

/** From the shelf up the one-tile step at the crest into the tunnel along the top. */
export function* toTunnel(c) {
  yield* runJump(c, 29.6, 28.3, 25.6);
  if (c.bottom > 3 * TILE + 1) throw new Error(`${c.me.element} missed the hop onto the tunnel's grating (at ${c.tx.toFixed(2)})`);
  yield* go(c, 23.5);
}

/** A brake leaves its post: straight up the hole above it, then left into the niche (a stone that
 *  was resting on the brake's head is scraped off by the niche's low roof and rolls on). */
export function* intoNiche(c, nicheFloorRow, nicheX) {
  for (let t = 0; t < 120; t++) {
    const up = c.bottom > nicheFloorRow * TILE + 0.5;
    yield (t < 30 ? IN_JUMP : 0) | (up ? 0 : IN_LEFT);
    if (c.tx < nicheX + 0.6 && c.me.grounded === 1) return;
  }
  throw new Error(`${c.me.element} could not get into the niche (at ${c.tx.toFixed(2)})`);
}

/** A brake who stepped aside goes back onto its post (straight down its hole). */
export function* repost(c, holeX) {
  yield* settleUnder(c, () => (holeX + 0.5) * TILE);
  yield* until(c, () => c.me.grounded === 1 && c.bottom > (holeX === 22 ? 8.2 : 14.2) * TILE, 0, 200, 'back on the post');
  yield* settleUnder(c, () => (holeX + 0.45) * TILE);
}

/** Fire: west through gate X, down his diagonal and lava crawl, into his post at P3. */
export function* fireToPost(c) {
  yield* toTunnel(c);
  yield* go(c, 5.6, { max: 1200 });                     // along the tunnel, through gate X
  c.flag('fire-past-x');
  yield* until(c, () => c.bottom > 2.5 * TILE && c.me.grounded === 1, IN_LEFT, 120, 'Fire onto his diagonal');
  yield* go(c, 15, { max: 600 });                       // onto the lava: his gem is just overhead
  yield* jump(c, 0, { hold: 14 });
  yield* go(c, 17.4, { max: 600 });                     // across the lava into the niche
  yield* settleUnder(c, () => 18.5 * TILE);             // step off into the hole: down onto his post
  yield* until(c, () => c.bottom >= 14 * TILE && c.me.grounded === 1, 0, 200, 'Fire to drop onto his post');
  yield* settleUnder(c, () => 18.45 * TILE);
  c.flag('fire-at-post');
}
export function* fireStepAside(c) {
  yield* until(c, () => pl(c, 'earth').inDoor === 1, 0, 9000, 'Earth home (stone at L)');
  yield* intoNiche(c, 12, 17);
}
export function* fireHome(c) {
  yield* go(c, 14.6);
  yield* go(c, 4.5, { max: 1200 });
  yield* go(c, 1, { max: 600, tol: 4 });
}
const fire = function* (c) { yield* fireToPost(c); yield* fireStepAside(c); yield* fireHome(c); };

/** Water: down the hill from the crest onto her post at P2. */
export function* waterToPost(c) {
  yield* until(c, () => ptx(c, 'fire') < 25, 0, 600, 'Fire into the tunnel');
  yield* go(c, 25.4);
  yield* go(c, 22.6, { max: 600 });
  yield* settleUnder(c, () => 22.4 * TILE);
  c.flag('water-at-post');
}
export function* waterStepAside(c) {
  yield* until(c, () => pl(c, 'earth').x >= 36 * TILE, 0, 9000, 'Earth in the bay');
  yield* intoNiche(c, 7, 21);
}
export function* waterHome(c) {
  yield* go(c, 19);                                      // her gem hangs over the crawl
  yield* jump(c, 0, { hold: 14 });
  yield* go(c, 18.6);
  yield* go(c, 14.5, { max: 900 });
  yield* until(c, () => openDoor(c, 'gateX'), 0, 9000, 'gate X (stone on the anvil)');
  yield* go(c, 2, { max: 1200, tol: 4 });
}
const water = function* (c) { yield* waterToPost(c); yield* waterStepAside(c); yield* waterHome(c); };

/** Air: down the lift, takes the stone off the anvil from below, brings it up to the shelf. */
export function* airDown(c) {
  yield* settleUnder(c, () => 33.4 * TILE);             // on the lift, under the turbine
  yield* jump(c, 0, { hold: 20 });                       // touch the turbine: the lift goes down
  yield* until(c, () => c.bottom >= 20 * TILE - 1 && c.me.grounded === 1, 0, 600, 'Air at the bottom');
}
export function* airTake(c) {
  yield* settleUnder(c, () => stone(c).x + 15);          // under the anvil, centred on the stone
  yield* jump(c, 0, { hold: 30 });                       // up through the grating: the stone on her head
}
export function* airUp(c) {
  yield* jump(c, -1, { steerUntil: 13.3 });              // into the way out
  yield* go(c, 12.4);
  yield* until(c, () => c.bottom >= 20 * TILE - 1, IN_LEFT, 200, 'down the drop');
  yield* go(c, 30, { max: 900, tol: 4 });
  yield* interact(c);                                    // the call button brings the lift down
  yield* until(c, () => ent(c, 'lift').s.y >= 20 * TILE - 2, 0, 900, 'the lift down');
  yield* settleUnder(c, () => 33 * TILE);
  yield* until(c, () => ent(c, 'lift').s.y <= 4 * TILE + 1, 0, 1200, 'the lift up');
  yield* until(c, () => c.tx <= 28.6, IN_LEFT, 600, 'Air west under the lintel');  // the stone stays behind
  c.flag('stone-on-shelf');
  yield* toTunnel(c);                                    // up into the tunnel, out of the stone's way
  yield* go(c, 22);
}
export function* airFetch(c) {
  yield* until(c, () => c.has('fire-past-x'), 0, 3000, 'Fire past gate X');
  yield* airDown(c);
  yield* go(c, 25, { max: 600 });                        // her gem, in the nook over the passage
  yield* jump(c, 0, { hold: 30 });
  yield* airTake(c);
  yield* airUp(c);
}
export function* airHome(c) {
  yield* until(c, () => openDoor(c, 'gateX'), 0, 9000, 'gate X (stone back on the anvil)');
  yield* go(c, 3, { max: 1200, tol: 4 });
}
const air = function* (c) { yield* airFetch(c); yield* airHome(c); };

/** Earth: pushes the stone over the crest, then into the bay and home. */
export function* earthPush(c) {
  yield* until(c, () => c.has('stone-on-shelf') && pl(c, 'air').x < 26 * TILE && c.has('water-at-post') && c.has('fire-at-post'), 0, 9000, 'the stone on the shelf');
  yield* go(c, 32.6);
  yield* until(c, () => stone(c).x < 26.6 * TILE || c.tx <= 28.2, IN_LEFT, 600, 'push the stone over the crest');
  yield* until(c, () => stone(c).x < 26 * TILE, 0, 120, 'the stone to roll');
  yield* jump(c, -1, { hold: 30, steerUntil: 27.4 });   // his gem, over the crest
}
export function* earthHome(c) {
  yield* until(c, () => openDoor(c, 'hatch'), IN_RIGHT, 900, 'the hatch (stone at H)');
  yield* go(c, 36.5);
  yield* until(c, () => openDoor(c, 'inner'), 0, 9000, 'the inner door');
  yield* go(c, 38, { tol: 4 });
}
const earth = function* (c) { yield* earthPush(c); yield* earthHome(c); };

// ---- shortcuts that must fail ----
const idle = function* (c) { for (;;) yield 0; };
/** Earth leans on the hatch the whole time the stone rolls past an empty berth H. */
const earthSlipsIntoBay = function* (c) {
  yield* earthPush(c);
  for (let t = 0; t < 1500; t++) yield IN_RIGHT;           // through the hatch the moment it moves
  yield* go(c, 38, { tol: 4 });
};
/** Earth in the bay leans on the inner door while the stone rolls past an empty berth L. */
const earthSlipsHome = function* (c) {
  yield* earthPush(c);
  yield* until(c, () => openDoor(c, 'hatch'), IN_RIGHT, 900, 'the hatch');
  for (let t = 0; t < 2500; t++) yield IN_RIGHT;          // into the bay and against the inner door
};
const waterNoBrakeH = function* (c) {                     // Water never takes her post
  yield* until(c, () => ptx(c, 'fire') < 25, 0, 600, 'Fire into the tunnel');
  yield* toTunnel(c); yield* go(c, 19);                    // waits in the tunnel instead
  c.flag('water-at-post');
  yield* idle(c);
};
const fireStaysOut = function* (c) {                      // Fire never goes to his post
  yield* toTunnel(c); c.flag('fire-past-x'); c.flag('fire-at-post');
  yield* go(c, 1, { max: 1500, tol: 4 });                  // waits in his own door instead
  yield* idle(c);
};
const waterStepsAsideAnyway = function* (c) {             // Water's part, but she leaves the post once Earth is in
  yield* waterToPost(c); yield* waterStepAside(c); yield* waterHome(c);
};
/** Air, after bringing the stone up, tries to hop over the water into Water's zone and take her post. */
const airTakesWatersPost = function* (c) {
  yield* airFetch(c);
  yield* go(c, 27.5);
  for (let k = 0; k < 6; k++) {                            // every kind of hop west off the crest
    yield* until(c, () => c.me.grounded === 1, 0, 300, 'ground');
    for (let t = 0; t < 40; t++) yield (t < [1, 3, 6, 10, 20, 30][k] ? IN_JUMP : 0) | IN_LEFT;
  }
  yield* go(c, 22.6, { max: 600 });                        // her post, if she got there
  yield* settleUnder(c, () => 22.4 * TILE);
  c.flag('water-at-post');
  yield* until(c, () => pl(c, 'earth').x >= 36 * TILE, 0, 9000, 'Earth in the bay');
  yield* intoNiche(c, 7, 21);
};
const waterStaysHome = function* (c) {
  yield* until(c, () => ptx(c, 'fire') < 25, 0, 600, 'Fire into the tunnel');
  yield* toTunnel(c); yield* go(c, 19);
  yield* idle(c);
};

/** Water carries Fire across her water on her head; Fire then means to brake both berths. */
const waterFerriesFire = function* (c) {
  yield* until(c, () => ptx(c, 'fire') < 28.3, 0, 300, 'Fire out of the way');
  yield* settleUnder(c, () => 29.2 * TILE);
  yield* until(c, () => pl(c, 'fire').y + 30 <= c.me.y + 1 && pl(c, 'fire').grounded === 1, 0, 600, 'Fire aboard');
  yield* go(c, 25.4);
  yield* go(c, 22.6, { max: 600 });
  yield* settleUnder(c, () => 23.6 * TILE);                 // out of his way, up the zone
  c.flag('water-at-post');
  yield* idle(c);
};
const fireRidesWater = function* (c) {
  yield* settleUnder(c, () => 28.0 * TILE);
  yield* until(c, () => Math.abs(pl(c, 'water').x + 11 - 29.2 * TILE) < 3 && Math.abs(pl(c, 'water').vx) < 0.01, 0, 300, 'Water beside him');
  for (let t = 0; t < 40; t++) yield (t < 30 ? IN_JUMP : 0) | (c.cx > pl(c, 'water').x + 12 ? IN_LEFT : c.cx < pl(c, 'water').x + 10 ? IN_RIGHT : 0);
  c.flag('fire-past-x');
  yield* until(c, () => c.bottom > 6 * TILE, 0, 900, 'Fire carried into Water\'s zone');
  yield* go(c, 22.6); yield* settleUnder(c, () => 22.4 * TILE);
  c.flag('fire-at-post');
  yield* until(c, () => pl(c, 'earth').x >= 36 * TILE, 0, 9000, 'Earth in the bay');
  yield* until(c, () => c.tx < 19.5, IN_LEFT, 900, 'walk the stone down over his lava');
  yield* settleUnder(c, () => 18.45 * TILE);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [
      { name: 'Earth slips into the bay while the stone rolls past an empty berth H', maxTicks: 5000,
        scripts: { fire, water: waterNoBrakeH, earth: earthSlipsIntoBay, air } },
      { name: 'Earth slips home while the stone rolls past an empty berth L', maxTicks: 5000,
        scripts: { fire: fireStaysOut, water: waterStepsAsideAnyway, earth: earthSlipsHome, air } },
      { name: 'Air hops over the water and takes Water\'s post', maxTicks: 6000,
        scripts: { fire, water: waterStaysHome, earth, air: airTakesWatersPost } },
      { name: 'Fire rides on Water\'s head into her zone and brakes both berths', maxTicks: 6000,
        scripts: { fire: fireRidesWater, water: waterFerriesFire, earth, air } },
    ],
  }],
};
