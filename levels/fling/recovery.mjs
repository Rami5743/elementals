// Recovery proofs for Fling: `node levels/fling/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers in place, and must still win with nobody dead.
// Nothing in the level is ever spent: the ferry comes round again, a missed throw lands on the
// bank, the stone can only leave the ferry at its berth (the ferry is one tile wide and the stone
// fills it, so nobody can stand beside it over the sludge), the east hall is as high as the west
// bank so a throw works there too, and Water's crawl goes both ways. Exits non-zero if any case fails.
//
// 1. Earth's first throw is mistimed (he jumps far too late, off a partner who is already landing)
//    and he comes down on the bank. He climbs back on and they throw again.
// 2. Fire steps out of his notch while Earth is still on his way: the ferry halts over the sludge
//    with Earth on the stone. Fire steps back in and it goes on.
// 3. Earth gets off at the far side without unloading the stone and drops into the east hall. The
//    stone rides back west. Water crawls over, throws Earth up onto the unloading ledge, and he
//    unloads the stone when the ferry next comes in; Water crawls back to throw Fire.
// 4. Water crawls over first: nobody is left to throw anybody. She crawls back.
import fs from 'node:fs';
import { Director, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, until, wait } from '../../kit.mjs';
import { parts } from './solution.mjs';

const P = parts;
const { BASE, DECK, STONE_TOP } = P;
const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const then = (...gs) => function* (c) { for (const g of gs) yield* g(c); };
const waitFlag = (name, what) => function* (c) { yield* until(c, () => c.has(name), 0, 6000, what); };

/** Water through her crawl, west to east or east to west, ending on the bank at tile `to`. */
function* crawl(c, east, to) {
  yield* P.bound(c, east ? 13 : 25);
  yield* go(c, east ? 13 : 25, { noHop: true });
  yield* wait(c, 4, IN_DOWN);
  yield* until(c, () => c.bottom === 17 * TILE, 0, 120, 'the crawl');
  yield* go(c, east ? 25 : 13, { noHop: true });
  yield* until(c, () => c.bottom === 15 * TILE && c.me.grounded === 1, IN_JUMP, 60, 'up through the grating');
  yield* P.bound(c, to);
}

// ---- 1. a missed throw ---------------------------------------------------------------------
function* earthMissesFirst(c) {
  yield* until(c, () => c.has('water-ready'), 0, 600, 'Water at the throw');
  yield* P.mount(c, 'water', BASE);
  c.flag('earth-aboard-water');
  yield* until(c, () => c.player('water').grounded !== 1, 0, 600, 'Water to jump');
  for (let t = 0; t < 44; t++) yield 0; // far too late: she is already coming down
  for (let t = 0; t < 60; t++) yield (t < 20 ? IN_JUMP : 0) | IN_LEFT;
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 15 * TILE, IN_RIGHT, 200, 'back on the bank');
  if (c.bottom === STONE_TOP) throw new Error('the late throw should have missed');
  c.flag('m-missed');
  yield* go(c, BASE - 1); // hops back over Water
  yield* until(c, () => c.has('m-ready-again'), 0, 600, 'Water to stand again');
  yield* P.mount(c, 'water', BASE);
  c.flag('earth-aboard-water-2');
  yield* P.ride(c, 'water', 14, STONE_TOP);
  c.flag('earth-aboard');
  yield* restOfEarth(c);
}
function* waterThrowsTwiceForEarth(c) {
  yield* go(c, BASE);
  c.flag('water-ready');
  yield* until(c, () => c.has('earth-aboard-water'), 0, 900, 'Earth on my head');
  yield* P.fling(c, 'earth');
  yield* until(c, () => c.has('m-missed'), 0, 600, 'Earth to come down');
  yield* go(c, BASE, { noHop: true });
  c.flag('m-ready-again');
  yield* until(c, () => c.has('earth-aboard-water-2'), 0, 900, 'Earth on my head again');
  yield* P.fling(c, 'earth');
  yield* restOfWater(c);
}
function* restOfEarth(c) {
  yield* P.toLedge(c);
  yield* until(c, () => c.ent('stone').s.y > 11 * TILE + 8 || c.tx <= 30.4, IN_LEFT, 200, 'the stone pushed off');
  yield* until(c, () => P.stoneDown(c), 0, 200, 'the stone on the post');
  c.flag('post');
  yield* until(c, () => c.tx >= 31.4 && c.me.grounded === 1, IN_RIGHT, 120, 'back on the ledge');
  yield* P.hopOff(c, 30);
  yield* until(c, () => c.has('fire-over'), 0, 4000, 'Fire over');
  yield* go(c, 38);
}
function* restOfWater(c) {
  yield* until(c, () => c.has('fire-on-ferry'), 0, 6000, 'Fire aboard');
  yield* go(c, 13);
  yield* wait(c, 4, IN_DOWN);
  yield* until(c, () => c.bottom === 17 * TILE, 0, 120, 'the crawl');
  yield* go(c, 11.5, { noHop: true });
  yield* go(c, 25, { noHop: true });
  yield* until(c, () => c.bottom === 15 * TILE && c.me.grounded === 1, IN_JUMP, 60, 'up through the east grating');
  yield* P.bound(c, 33);
  yield* go(c, 36);
}

// ---- 2. Fire leaves the notch too soon -------------------------------------------------------
function* fireLeavesAndReturns(c) {
  yield* until(c, () => c.has('earth-aboard'), 0, 1200, 'Earth aboard the ferry');
  yield* P.bound(c, 1);
  c.flag('notch');
  yield* until(c, () => P.ferry(c).x > 18 * TILE, 0, 600, 'the ferry halfway');
  yield* P.bound(c, 3); // too soon: the ferry stops over the sludge
  const stoppedAt = P.ferry(c).x;
  for (let t = 0; t < 90; t++) yield 0;
  if (P.ferry(c).x !== stoppedAt) throw new Error('the ferry should have stopped');
  yield* P.bound(c, 1); // back into the notch: it goes on
  yield* until(c, () => c.has('post'), 0, 4000, 'the stone on the post');
  yield* P.bound(c, 3);
  yield* P.mount(c, 'water', BASE);
  c.flag('fire-aboard-water');
  yield* P.hopAboard(c, 'water');
  c.flag('fire-on-ferry');
  yield* P.alight(c);
  c.flag('fire-over');
  yield* go(c, 37);
}

// ---- 3. Earth leaves the stone aboard ------------------------------------------------------
function* earthForgetsTheStone(c) {
  yield* until(c, () => c.has('water-ready'), 0, 600, 'Water at the throw');
  yield* P.mount(c, 'water', BASE);
  c.flag('earth-aboard-water');
  yield* P.ride(c, 'water', 14, STONE_TOP);
  c.flag('earth-aboard');
  yield* P.toLedge(c);
  yield* P.hopOff(c, 30); // straight down into the hall: the stone rides back west
  yield* until(c, () => P.ferry(c).x < 25 * TILE, 0, 600, 'the ferry gone back');
  c.flag('m-forgot');
  // Water comes over and throws him up onto the ledge, from tile 34, Earth climbing on from 35
  yield* go(c, 35);
  yield* until(c, () => c.has('m-water-east'), 0, 1500, 'Water in the east hall');
  yield* P.mount(c, 'water', 34, 1);
  c.flag('m-earth-up');
  yield* until(c, () => c.player('water').grounded !== 1, 0, 600, 'Water to jump');
  for (let t = 0; t < 14; t++) yield 0;
  for (let t = 0; t < 150; t++) {
    const d = 31.6 * TILE - c.cx;
    yield (t < 20 ? IN_JUMP : 0) | (c.me.y + 30 < DECK - 4 ? (d > 3 ? IN_RIGHT : d < -3 ? IN_LEFT : 0) : 0);
    if (t > 25 && c.me.grounded === 1) break;
  }
  if (c.bottom !== DECK) throw new Error(`earth missed the ledge (feet ${c.bottom})`);
  c.flag('m-on-ledge');
  yield* until(c, () => P.atEast(c), 0, 1200, 'the ferry back with the stone');
  yield* restOfEarth(c);
}
function* waterFetchesEarth(c) {
  yield* go(c, BASE);
  c.flag('water-ready');
  yield* until(c, () => c.has('earth-aboard-water'), 0, 900, 'Earth on my head');
  yield* P.fling(c, 'earth');
  yield* until(c, () => c.has('m-forgot'), 0, 1500, 'Earth to come down without the stone');
  yield* crawl(c, true, 34);
  yield* go(c, 34, { noHop: true });
  c.flag('m-water-east');
  yield* until(c, () => c.has('m-earth-up'), 0, 900, 'Earth on my head');
  for (let t = 0; t < 20; t++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
  yield* until(c, () => c.has('m-on-ledge'), 0, 300, 'Earth on the ledge');
  yield* crawl(c, false, BASE); // back west to throw Fire
  yield* go(c, BASE, { noHop: true });
  yield* restOfWater(c);
}

// ---- 4. Water crawls over first ------------------------------------------------------------
function* waterCrawlsFirst(c) {
  yield* crawl(c, true, 33);
  for (let t = 0; t < 60; t++) yield 0; // nobody to throw anybody
  yield* crawl(c, false, BASE);
  yield* go(c, BASE, { noHop: true });
  yield* P.water(c);
}
function* earthWaitsForWater(c) {
  yield* until(c, () => c.has('water-ready'), 0, 3000, 'Water back at the throw');
  yield* P.earth(c);
}

const cases = {
  "Earth's first throw is mistimed": { fire: P.fire, water: waterThrowsTwiceForEarth, earth: earthMissesFirst },
  'Fire leaves his notch too soon': { fire: fireLeavesAndReturns, water: P.water, earth: P.earth },
  'Earth gets off without unloading the stone': { fire: P.fire, water: waterFetchesEarth, earth: earthForgetsTheStone },
  'Water crawls over first': { fire: P.fire, water: waterCrawlsFirst, earth: earthWaitsForWater },
  'no mistake (the plain solution)': { fire: P.fire, water: P.water, earth: P.earth },
};
let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth']);
  try {
    d.run(scripts, { maxTicks: 15000 });
    const dead = d.state.players.some((p) => p.dead);
    const won = d.state.phase === 'won' || d.state.won;
    if (!won || dead) throw new Error(`won=${won} dead=${dead} phase=${d.state.phase}`);
    console.log(`  ok   ${name} (${(d.state.tick / 60).toFixed(1)} s)`);
  } catch (e) {
    failed++;
    const T = 32;
    const where = d.state.players.map((p) => `${p.element}(${(p.x / T).toFixed(1)},${(p.y / T).toFixed(1)}${p.dead ? ' dead' : ''})`).join(' ');
    const st = d.state.ents[level.entities.findIndex((e) => e.id === 'stone')];
    const fe = d.state.ents[level.entities.findIndex((e) => e.id === 'ferry')];
    console.log(`  FAIL ${name}: ${e.message}\n       t${d.state.tick} ${where} stone(${(st.x / T).toFixed(1)},${(st.y / T).toFixed(1)}) ferry(${(fe.x / T).toFixed(1)},${(fe.y / T).toFixed(1)})`);
  }
}
process.exit(failed ? 1 : 0);
