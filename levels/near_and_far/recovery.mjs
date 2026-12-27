// Recovery proofs for Near and Far: `node levels/near_and_far/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. The stone can never be lost: whatever is not stopped on the far slope goes down the drop
// and the belt brings it back to the shelf; the far run is slope from top to bottom (with a gale
// over its top two cells, where nobody can stand), so wherever Water stands it parks on a slope and
// rolls on when she moves; a stone left on a one-way ledge is taken again by Air jumping up under
// it; and the loop lift takes anyone back up to the quarry. Exits non-zero if any case fails.
//
// 1. Air presses Down on a crag ledge with the stone on her head: it stays on the ledge. She climbs
//    back up underneath it and takes it again on the way past.
// 2. Air jumps short under a crag ledge: her head pushes the stone up through the one-way ledge and
//    she falls back without it, leaving it lying on the ledge above. A full jump up under it takes
//    it again.
// 3. Fire dawdles on the shelf after stepping off the lip: the stone lands on his head. He carries
//    it off along the walkway and drops through the bottom ledge, leaving it there; Air takes it
//    from below.
// 4. The wasted catch: two long throws first (Fire keeps out of the way), the second one caught by
//    Water. Gate 2 opens but gate 3 is still shut. Water steps out, the stone rolls on down the drop,
//    Fire rides the lift back up to the lip, and the short throw and a last caught throw follow.
// 5. Water waits on the far slope instead of in her pool: the stone parks against her one cell too
//    high. She steps down into the pool and it rolls down onto the plate against her.
// 6. Earth drops through the hatch after the first throw and finds himself in the hall: he rides the
//    loop lift back up to the quarry.
// 8. Water walks up the far slope towards the top: the gale over its top two cells lifts her off
//    it, so she can never stand where the stone lands (it would land on her head) or on the top
//    cell (it would park on flat ground above her). She drifts back down into her pool.
// 7. Water hops short over the drop and falls in: the belt carries her to the shelf, she goes round
//    through gate 1 and up her steps again.
import fs from 'node:fs';
import { Director, FOREVER, IN_DOWN, IN_LEFT, IN_RIGHT, TILE, go, until, wait } from '../../kit.mjs';
import {
  solutions, sx, sy, onHead, gateOpen, stoneOnHatch, exitsOpen, hop, toFloor, toward, waitAt,
  throwIt, earthHome, fireBrake, fireDown, fireHome, takeFromShelf, climb, unload, airHome,
  waterRoad, intoPool, waterHome,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;

/** Air on the hall floor: up through the bottom ledge (row 17) right under the stone lying on it. */
function* airTakeFromL1(c) {
  yield* until(c, () => sy(c) > 15.9 && sy(c) < 16.2 && sx(c) < 14 && sx(c) > 9.5, 0, FOREVER, 'the stone on the bottom ledge');
  yield* go(c, sx(c) + 0.47 - 0.5, { tol: 2 });
  yield* hop(c, 30, () => 0);
  if (!onHead(c)) throw new Error('air did not take the stone off the bottom ledge');
}
/** Air rides the loop lift from the hall up to the quarry (walk into the alcove when it is there). */
function* rideLiftUp(c) {
  const lift = () => c.ent('lift').s;
  yield* go(c, 10.5, { tol: 4 });
  yield* until(c, () => lift().x / TILE > 8.9 && lift().y / TILE > 19.9, 0, FOREVER, 'the lift in its alcove');
  yield* until(c, () => c.tx < 9.6, IN_LEFT, 120, 'onto the lift');
  yield* until(c, () => c.bottom <= 3 * TILE + 1 && c.me.grounded === 1, 0, 900, 'up to the quarry');
}

const traps = {
  'Air drops through a crag ledge with the stone': {
    ...N,
    air: function* (c) {
      yield* takeFromShelf(c);
      yield* go(c, 12.5, { tol: 2 });
      yield* hop(c, 30, toward(10.5, 6));   // L2
      yield* until(c, () => c.bottom > 15 * TILE, IN_DOWN, 60, 'the mistake: Down on L2');
      yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing on the bottom ledge');
      if (onHead(c)) throw new Error('the mistake did not happen: she still has the stone');
      // straight up underneath it from the bottom ledge: it is on her head again, on L2
      yield* go(c, sx(c) + 0.47 - 0.5, { tol: 2 });
      yield* hop(c, 30, () => 0);
      if (!onHead(c)) throw new Error('air did not take the stone again on L2');
      yield* go(c, 10.6, { tol: 2 });
      yield* hop(c, 30, toward(12.5, 6));   // L3
      yield* go(c, 12.4, { tol: 2 });
      yield* hop(c, 30, toward(10.5, 6));   // L4
      yield* go(c, 10.6, { tol: 2 });
      yield* hop(c, 30, toward(12.5, 4));   // L5
      yield* go(c, 12.9, { tol: 3 });
      yield* hop(c, 30, () => 0);
      yield* unload(c, 1);
      yield* takeFromShelf(c);
      yield* climb(c);
      yield* unload(c, 2);
      yield* airHome(c);
    },
  },
  'Air falls short of a crag ledge and jumps again': {
    ...N,
    air: function* (c) {
      yield* takeFromShelf(c);
      yield* go(c, 12.5, { tol: 2 });
      yield* hop(c, 8, toward(10.5, 4));    // the mistake: a half-hearted jump
      if (c.bottom < 16 * TILE) throw new Error('the mistake did not happen: she reached L2');
      // her head pushed the stone up through L2 and she fell back without it: it lies on L2 now
      yield* until(c, () => c.me.grounded === 1, 0, 200, 'back on the bottom ledge');
      if (onHead(c) || !(sy(c) > 12.9 && sy(c) < 13.2)) throw new Error('the stone is not lying on L2');
      yield* go(c, sx(c) + 0.47 - 0.5, { tol: 2 });
      yield* hop(c, 30, () => 0);           // a full jump up under it: it is on her head again, on L2
      if (!onHead(c)) throw new Error('air did not take the stone again on L2');
      yield* go(c, 10.6, { tol: 2 });
      yield* hop(c, 30, toward(12.5, 6));   // L3
      yield* go(c, 12.4, { tol: 2 });
      yield* hop(c, 30, toward(10.5, 6));   // L4
      yield* go(c, 10.6, { tol: 2 });
      yield* hop(c, 30, toward(12.5, 4));   // L5
      yield* go(c, 12.9, { tol: 3 });
      yield* hop(c, 30, () => 0);
      yield* unload(c, 1);
      yield* takeFromShelf(c);
      yield* climb(c);
      yield* unload(c, 2);
      yield* airHome(c);
    },
  },
  'Fire dawdles on the shelf and the stone lands on his head': {
    ...N,
    fire: function* (c) {
      yield* go(c, 17);
      c.flag('braking');
      yield* until(c, () => sx(c) > 15.5 && sx(c) < 17 && c.ent('stone').s.vx === 0, 0, FOREVER, 'the stone against him');
      yield* wait(c, 20);
      yield* until(c, () => c.tx > 18.4, IN_RIGHT, 60, 'stepping off');
      yield* until(c, () => c.me.grounded === 0, 0, 30, 'off the edge');
      yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing in the slot');
      yield* go(c, 19.3, { tol: 2 });       // the mistake: he stands where the stone comes down
      yield* until(c, () => onHead(c), 0, 300, 'the stone landing on his head');
      c.flag('fireOff');
      yield* go(c, 12.5, { tol: 3 });       // carries it off along the walkway...
      yield* toFloor(c);                    // ...and leaves it on the bottom ledge
      yield* fireHome(c);
    },
    air: function* (c) {
      yield* until(c, () => c.has('fireOff'), 0, FOREVER, 'Fire off the lip');
      yield* airTakeFromL1(c);
      yield* climb(c, true);
      yield* unload(c, 1);
      yield* takeFromShelf(c);
      yield* climb(c);
      yield* unload(c, 2);
      yield* airHome(c);
    },
  },
  'The wasted catch: long, long into the pool, then the short throw after all': {
    fire: function* (c) {
      yield* go(c, 12.6, { tol: 3 });       // out of the stone's way, down the hatch
      yield* toFloor(c);
      yield* waitAt(c, 16, () => c.has('released'), 'the catch to be undone');
      yield* rideLiftUp(c);                 // back up to the quarry for the short throw
      yield* go(c, 13, { tol: 3 });
      yield* fireBrake(c);
      yield* fireDown(c);
      yield* fireHome(c);
    },
    earth: function* (c) {
      yield* until(c, () => c.player('fire').y > 10 * TILE, 0, FOREVER, 'Fire out of the quarry');
      yield* throwIt(c);                                                         // long
      yield* until(c, () => stoneOnHatch(c) && c.has('unloaded1') && c.has('catching'), 0, FOREVER, 'stone back, Water in her pool');
      yield* throwIt(c);                                                         // long, caught: gate 2 only
      yield* until(c, () => stoneOnHatch(c) && c.has('unloaded2') && c.has('braking'), 0, FOREVER, 'stone back, Fire on the lip');
      yield* throwIt(c);                                                         // short at last
      yield* until(c, () => stoneOnHatch(c) && c.has('unloaded3') && c.has('catching2'), 0, FOREVER, 'stone back, Water in her pool');
      yield* throwIt(c);                                                         // long, caught
      yield* until(c, () => exitsOpen(c), 0, FOREVER, 'the exit gates');
      yield* earthHome(c);
    },
    air: function* (c) {
      for (const n of [1, 2, 3]) {
        yield* takeFromShelf(c);
        yield* climb(c, n === 1);
        yield* unload(c, n);
      }
      yield* airHome(c);
    },
    water: function* (c) {
      yield* waterRoad(c);
      yield* intoPool(c);
      yield* until(c, () => gateOpen(c, 'gate2') && !gateOpen(c, 'gate3'), 0, FOREVER, 'the useless catch');
      yield* wait(c, 30);
      yield* hop(c, 20, toward(27.4, 0));   // step out: the stone rolls on, down the drop
      c.flag('released');
      yield* until(c, () => c.has('unloaded3'), 0, FOREVER, 'the stone back up after the short throw');
      yield* hop(c, 14, toward(25, 0));
      yield* go(c, 25);
      c.flag('catching2');
      yield* waterHome(c);
    },
  },
  'Water waits on the far slope instead of in her pool': {
    ...N,
    water: function* (c) {
      yield* waterRoad(c);
      yield* hop(c, 14, toward(25, 0));
      yield* go(c, 23.6, { tol: 3 });       // the mistake: up on the slope
      c.flag('catching');
      yield* until(c, () => sx(c) > 21.5 && sx(c) < 23 && c.ent('stone').s.vx === 0 && sy(c) > 9, 0, FOREVER, 'the stone parked above her');
      if (gateOpen(c, 'gate2')) throw new Error('the mistake did not happen: gate 2 opened');
      yield* wait(c, 30);
      yield* go(c, 25);                     // down into the pool: it follows her onto the plate
      yield* until(c, () => gateOpen(c, 'gate2'), 0, 300, 'gate 2');
      yield* waterHome(c);
    },
  },
  'Water walks up the far slope into the gale': {
    ...N,
    water: function* (c) {
      yield* waterRoad(c);
      yield* hop(c, 14, toward(25, 0));
      yield* go(c, 25);
      // the mistake: up the slope towards the top, where the stone lands
      yield* until(c, () => c.tx < 22.3 || c.bottom < 11 * TILE, IN_LEFT, 200, 'up the slope');
      yield* wait(c, 90);                   // the gale has her: she cannot stand up there
      if (c.me.grounded === 1 && c.tx < 23) throw new Error('Water is standing in the gale');
      yield* until(c, () => c.me.grounded === 1 && c.tx > 24.5, IN_RIGHT, 600, 'back down into the pool');
      yield* go(c, 25);
      c.flag('catching');
      yield* waterHome(c);
    },
  },
  'Earth drops through the hatch and rides the lift back up': {
    ...N,
    earth: function* (c) {
      yield* until(c, () => c.has('braking'), 0, FOREVER, 'Fire on the lip');
      yield* throwIt(c);
      yield* go(c, 12.6, { tol: 3 });       // the mistake: Down through the hatch
      yield* toFloor(c);
      yield* rideLiftUp(c);
      yield* go(c, 11.5, { tol: 3 });
      yield* until(c, () => stoneOnHatch(c) && c.has('unloaded1') && c.has('fireOff'), 0, FOREVER, 'the stone back');
      yield* throwIt(c);
      yield* until(c, () => stoneOnHatch(c) && c.has('unloaded2') && c.has('catching'), 0, FOREVER, 'the stone back');
      yield* throwIt(c);
      yield* until(c, () => exitsOpen(c), 0, FOREVER, 'the exit gates');
      yield* earthHome(c);
    },
  },
  'Water falls into the drop and goes round again': {
    ...N,
    water: function* (c) {
      yield* waterRoad(c);
      yield* go(c, 26.4, { tol: 2 });        // the mistake: walks off the deck into the drop
      yield* until(c, () => c.bottom > 16 * TILE && c.me.grounded === 1, IN_LEFT, 300, 'down the drop');
      yield* until(c, () => c.tx < 20.5 && c.me.grounded === 1, 0, 300, 'carried to the shelf');
      yield* go(c, 19.2, { tol: 3 });
      yield* toFloor(c);
      yield* waterRoad(c, false);
      yield* intoPool(c);
      yield* waterHome(c);
    },
  },
};

let failed = 0;
const only = process.argv[2];
for (const [name, scripts] of Object.entries(traps)) {
  if (only && !name.toLowerCase().includes(only.toLowerCase())) continue;
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  const onTick = only ? () => {
    const st = d.state;
    if (st.tick % 10) return;
    const b = st.ents[0];
    console.log(st.tick, st.players.map((p) => p.element[0] + (p.x / TILE).toFixed(1) + ',' + ((p.y) / TILE).toFixed(1)).join(' '), 'stone', (b.x / TILE).toFixed(2), (b.y / TILE).toFixed(2));
  } : undefined;
  try { d.run(scripts, { maxTicks: 12000, onTick }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.players.some((p) => p.dead)) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => p.element[0] + (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
