// Recovery proofs for Freight Order: `node levels/freight_order/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, then hands over to the level's own companion steps (which pick up
// from wherever the players are), and must still win. Exits non-zero if any fails.
//
// 1. The obvious first move: the stone is already standing on the lift, so Air sends it up at once.
//    Nobody is upstairs to push it off, so when the turbine runs down it rides back down and is left
//    on the grating. Nothing is lost but a ride; then Earth takes it off to the belt and goes first.
// 2. Earth sets the stone on its plate as soon as it is upstairs, before Air has flown up. The draught
//    stops with Air still downstairs. Earth jumps over the stone, pushes it back off the plate, the
//    draught blows again, Air flies up, and Earth sets it down again from the other side.
// 3. Water waits for the lift standing on the grating while it is still up. The lift comes down on
//    her and presses her through the grating into the slot underneath, where it rests on her head.
//    Air spins the turbine again, the lift rises off her, she jumps back up through the grating,
//    and the ride goes on.
// 4. Water starts the belt before Earth has gone up. The stone comes straight back to the lift and
//    Earth cannot board. Water throws the lever back, Earth pushes the stone off to the belt again,
//    rides up, and Water starts the belt for real.
import fs from 'node:fs';
import { Director, IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, companionScript, go, until, wait } from '../../kit.mjs';
import { earthUp, ent, hopTo, liftDown, liftTop, onGrating, pinned, solutions, spin, stone, stoneUp, up, vaultLeft, waterUp } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const notes = {};

/** Play the companion, but the first time `cond` holds, play `detour` first, then carry on. */
const wrap = (el, cond, detour) => function* (c) {
  let done = false;
  for (;;) {
    if (!done && cond(c)) { done = true; yield* detour(c); }
    const g = companionScript(set.companions[el])(c);
    let r = g.next();
    while (!r.done) {
      if (!done && cond(c)) break;
      yield r.value;
      r = g.next();
    }
    if (r.done) return;
  }
};
const normal = (el) => companionScript(set.companions[el]);

/** Earth: over the stone to the right without pushing it. */
function* vaultRight(c) {
  yield* go(c, (stone(c).x - 2 * TILE) / TILE, { tol: 4 });
  const sx = stone(c).x;
  for (let t = 0; t < 120; t++) {
    if (c.me.grounded === 1 && c.me.x > sx + 34) return;
    yield IN_RIGHT | (c.me.x + 26 > sx - 40 && t < 60 ? IN_JUMP : 0);
  }
  throw new Error('earth could not get over the stone');
}

const cases = [
  {
    name: 'Air sends the stone up first, with nobody upstairs; it rides back down',
    scripts: {
      water: normal('water'),
      earth: normal('earth'),
      air: wrap('air', (c) => c.state.tick === 0, function* (c) {
        yield* spin(c, () => stoneUp(c) && liftTop(c));
        notes.stoneSentUp = c.state.tick;
        yield* until(c, () => liftDown(c) && stone(c).y > 15 * TILE, 0, 900, 'the stone back down');
        notes.stoneBack = c.state.tick;
      }),
    },
    check: () => (notes.stoneSentUp && notes.stoneBack) ? true : 'the stone never went up and back',
  },
  {
    name: 'Earth sets the stone on its plate before Air is up, stilling her draught, and takes it off again',
    scripts: {
      water: normal('water'),
      air: normal('air'),
      earth: wrap('earth', (c) => stoneUp(c) && stone(c).x <= 15.6 * TILE && waterUp(c) && c.player('water').x < 13 * TILE && !up(c.player('air')),
        function* (c) {
          yield* until(c, () => ent(c, 'scale').on === 1, IN_LEFT, 300, 'the plate');
          yield* wait(c, 90);
          notes.stilled = ent(c, 'breeze').on === 0 ? c.state.tick : 0;
          yield* vaultLeft(c);
          yield* until(c, () => ent(c, 'scale').on === 0 && stone(c).x >= 15 * TILE, IN_RIGHT, 300, 'the stone off the plate');
          yield* vaultRight(c);
          yield* until(c, () => up(c.player('air')), 0, 1500, 'Air to fly up');
          yield* until(c, () => ent(c, 'scale').on === 1, IN_LEFT, 600, 'the plate again');
        }),
    },
    check: () => notes.stilled ? true : 'the draught never stopped',
  },
  {
    name: 'Water waits on the grating while the lift is up, is pressed into the slot, and climbs out',
    scripts: {
      earth: normal('earth'),
      air: normal('air'),
      water: wrap('water', (c) => ent(c, 'lever').on === 1 && stoneUp(c) && liftTop(c) && c.me.x > 28 * TILE,
        function* (c) {
          yield* hopTo(c, 22);
          for (let t = 0; t < 200; t++) { const x = c.me.x; if (x >= 641 && x <= 650 && Math.abs(c.me.vx) < 0.1) break; yield x < 641 ? IN_RIGHT : x > 650 ? IN_LEFT : 0; }
          yield* until(c, () => pinned(c.me), 0, 900, 'the lift to come down on me');
          notes.pinned = c.state.tick;
        }),
    },
    check: () => notes.pinned ? true : 'Water was never pressed into the slot',
  },
  {
    name: 'Water starts the belt before Earth is up; she stops it, Earth unloads the lift again',
    scripts: {
      air: normal('air'),
      // Water follows Earth through as soon as the stone is on the belt, and starts it at once
      water: wrap('water', (c) => c.state.tick === 0, function* (c) {
        yield* until(c, () => stone(c).x >= 25 * TILE && c.player('earth').x >= 27 * TILE, 0, 900, 'the stone on the belt');
        yield* hopTo(c, 33);
        yield IN_INTERACT; yield 0;
        notes.early = c.state.tick;
        // the stone goes straight back to the lift; once it is there, stop the belt again
        yield* until(c, () => onGrating(stone(c), 30) && stone(c).x + 30 <= 21 * TILE, 0, 1500, 'the stone back on the lift');
        yield IN_INTERACT; yield 0;
        notes.stopped = c.state.tick;
        yield* until(c, () => earthUp(c), 0, 3000, 'Earth upstairs');
      }),
      // Earth had stepped round the stone to let her by; now he is on the wrong side of it. He pushes
      // it back off the lift into the start hall, jumps over it, and starts again.
      earth: wrap('earth', (c) => stone(c).x >= 25 * TILE && !up(c.me), function* (c) {
        yield* hopTo(c, 28);
        yield* until(c, () => notes.stopped > 0, 0, 1800, 'Water to stop the belt');
        yield* go(c, 21.6, { tol: 4 });
        yield* until(c, () => stone(c).x <= 15 * TILE, IN_LEFT, 900, 'the stone back into the start hall');
        yield* go(c, 17.8, { tol: 4 });
        const sx = stone(c).x;
        for (let t = 0; t < 120; t++) {
          if (c.me.grounded === 1 && c.me.x + 26 < sx - 4) break;
          yield IN_LEFT | (c.me.x < sx + 30 + 40 && t < 60 ? IN_JUMP : 0);
        }
        notes.over = c.state.tick;
      }),
    },
    check: () => (notes.early && notes.stopped) ? true : 'the belt was never started early',
  },
];

let bad = 0;
for (const k of cases) {
  for (const key of Object.keys(notes)) delete notes[key];
  const d = new Director(level, set.elements);
  let err = null;
  try { d.run(k.scripts, { maxTicks: 9000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && k.check) { const v = k.check(d); if (v !== true) err = v; }
  if (err) bad++;
  const E = (id) => d.state.ents[d.world.ents.findIndex((e) => e.id === id)];
  console.log(`${err ? "✗" : "✓"} ${k.name}: ${err ?? `won at ${(d.state.tick / 60).toFixed(1)} s`}  ${JSON.stringify(notes)}${err ? ` stone ${(E("stone").x / TILE).toFixed(2)},${(E("stone").y / TILE).toFixed(2)} scale ${E("scale").on} lift ${E("lift").d}` : ""}`);
}
process.exit(bad ? 1 : 0);
