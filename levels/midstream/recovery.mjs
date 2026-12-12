// Recovery proofs for Midstream: `node levels/midstream/recovery.mjs` from the kit folder. Each case
// plays a plausible mistake, then hands over to the level's own companion steps, which must still
// win, with nobody dying. Exits non-zero if any case fails.
//
// Why nothing can be lost: the level is one rope and four ways round. Every pit floor has a ladder
// up to its bank, Water can always wade between the two pit floors, and a lowered bridge always
// lets its rider off (through the side gap to the floor, or for Fire on the far bridge, through
// the lava). Equal loads leave the rope where it is, so whoever is left above can always sink the
// bridge they stand on by walking onto it. An exhaustive search of the abstract map (both players'
// places and the rope's two positions, every move either can make) finds 71 reachable states and
// none from which the island cannot be reached: no mistake costs more than a walk round.
//
// 1. Water jumps into the open pit at the start instead of taking the ladder: she lands on the
//    lowered near bridge and has to go off it to the floor and round.
// 2. Fire jumps into the open pit at the start: he lands on the near bridge, goes off to the floor
//    and climbs the ladder back to the bank.
// 3. Water steps off the far bridge before Fire has crossed: Fire walks onto the near bridge and
//    it sinks under him. Both go round; Water sinks the far bridge again.
// 4. Fire stays home on the island; Water comes round and walks onto the near bridge alone: it
//    sinks under her. Fire walks onto the far bridge (it sinks as soon as she gets off hers),
//    Water climbs out and crosses.
// 5. Fire walks home through the lava as soon as he lands on the far bridge, and Water, who has
//    come round, walks onto the near bridge: it sinks under her. Fire climbs back out of his
//    stairwell, walks onto the far bridge, and the crossing is made again.
import fs from 'node:fs';
import { Director, companionScript, go, until, wait, TILE, IN_RIGHT } from '../../kit.mjs';
import { solutions, fire, water, fireOver, ownStepsUntil, offToFloor, roundTo, onP2Low, onI, onL, p2Down, inStairwell, BANK } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const then = (mistake, list) => function* (c) {
  yield* mistake(c);
  const g = companionScript(list)(c);
  for (;;) { const r = g.next(); if (r.done) return; yield r.value; }
};
const normal = (list) => companionScript(list);
const sankUnder = (c) => c.me.grounded === 1 && Math.abs(c.bottom - 13 * TILE) < 2 && c.me.x >= 7 * TILE && c.me.x < 16 * TILE;   // riding P1 at its low stop

// ---- 1, 2 -----------------------------------------------------------------------------------
function* jumpsIntoPit1(c) {
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'the ground');
  yield* go(c, 8);                                        // hops the partner if needed, walks off the edge
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 13 * TILE - 1, 0, 200, 'landing on P1');
}
function* fireWaitsABit(c) { yield* wait(c, 200, 0); }

// ---- 3 ----------------------------------------------------------------------------------------
function* waterLeavesP2Early(c) {
  yield* ownStepsUntil(c, water, 'Holding the far bridge down', (x) => p2Down(x) && onP2Low(x.me));
  yield* offToFloor(c);                                   // before Fire has set foot on the near bridge
}
function* fireWalksOntoAnEmptyRope(c) {
  yield* until(c, () => p2Down(c) && onP2Low(c.player('water')), 0, 3000, 'P1 up');
  yield* until(c, () => !onP2Low(c.player('water')), 0, 600, 'Water off P2');
  yield* go(c, 6);
  yield* until(c, () => sankUnder(c) || onI(c.me), IN_RIGHT, 400, 'the bridge to sink');
  if (onI(c.me)) throw new Error('the near bridge held Fire with nobody on the far one');
}

// ---- 4 ----------------------------------------------------------------------------------------
function* fireStaysHome(c) {
  yield* ownStepsUntil(c, fire, 'Dropping back', (x) => onI(x.me));
  yield* go(c, 21);
  yield* until(c, () => sankUnder({ me: c.player('water'), bottom: c.player('water').y + 30 }), 0, 3000, 'Water to sink');
}
function* waterCrossesAlone(c) {
  yield* ownStepsUntil(c, water, 'Holding the far bridge down', (x) => p2Down(x) && onP2Low(x.me));
  yield* until(c, () => onI(c.player('fire')) || c.player('fire').inDoor === 1, 0, 3000, 'Fire home');
  yield* roundTo(c, 'L');
  yield* until(c, () => sankUnder(c) || onI(c.me), IN_RIGHT, 400, 'the bridge to sink');
  if (onI(c.me)) throw new Error(`the near bridge held Water with nobody on the far one (tick ${c.state.tick}, water ${(c.me.x/32).toFixed(2)},${((c.me.y+30)/32).toFixed(2)}, fire ${(c.player('fire').x/32).toFixed(2)},${((c.player('fire').y+30)/32).toFixed(2)}, d ${c.ent('rope').s.d})`);
}

// ---- 5 ----------------------------------------------------------------------------------------
function* fireLeavesTooSoon(c) {
  yield* ownStepsUntil(c, fire, 'Holding the far bridge down', (x) => onP2Low(x.me));
  yield* go(c, 19);                                       // straight off through the lava
  yield* until(c, () => c.me.grounded === 1 && inStairwell(c.me), 0, 200, 'the stairwell');
  yield* until(c, () => sankUnder({ me: c.player('water'), bottom: c.player('water').y + 30 }), 0, 3000, 'Water to sink');
}
function* waterTrustsTheBridge(c) {
  yield* ownStepsUntil(c, water, 'Crossing the near bridge', (x) => onL(x.me) && fireOver(x));
  yield* until(c, () => inStairwell(c.player('fire')), 0, 3000, 'Fire gone');
  yield* until(c, () => sankUnder(c) || onI(c.me), IN_RIGHT, 400, 'the bridge to sink');
  if (onI(c.me)) throw new Error('the near bridge held Water with Fire gone');
}

const cases = {
  'Water jumps into the open pit at the start': { fire: normal(fire), water: then(jumpsIntoPit1, water) },
  'Fire jumps into the open pit at the start': { fire: then(jumpsIntoPit1, fire), water: normal(water) },
  'Water steps off the far bridge before Fire has crossed': { fire: then(fireWalksOntoAnEmptyRope, fire), water: then(waterLeavesP2Early, water) },
  'Fire stays home and Water walks onto the near bridge alone': { fire: then(fireStaysHome, fire), water: then(waterCrossesAlone, water) },
  'Fire walks home through the lava before Water has crossed': { fire: then(fireLeavesTooSoon, fire), water: then(waterTrustsTheBridge, water) },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  const dead = d.state.players.some((p) => p.dead);
  if (!err && dead) err = 'won, but somebody died';
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s), nobody died`}`);
}
process.exit(failed ? 1 : 0);
