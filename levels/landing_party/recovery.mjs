// Recovery proofs for Landing Party: `node levels/landing_party/recovery.mjs` from the kit folder.
// Each plays a plausible mistake inside the real solution scripts, then carries on, and must still
// win with no deaths. Exits non-zero if any fails.
//
// 1. Earth lets go of the plate before Air and Fire have jumped (he steps off on the stairwell
//    side and drops to the ledge). The gate shuts in front of the stack, which simply waits; Earth
//    climbs back onto the plate, the gate opens again and the flight goes as normal.
// 2. After the first flight Fire goes straight down to the second lava seat, forgetting that Earth
//    is still in the start room. Nothing is lost: he climbs the ledges in the shaft back up to the
//    first seat, runs out Earth's drawbridge, and the rest follows.
// 3. Fire stands up from the second seat while Earth is climbing onto Air, before they have run
//    for the gate. The gate shuts and the landing stays open; Fire sits down again and they go.
// 4. Earth lets go too late in the first flight is NOT recoverable: Air and Fire glide past where
//    the landing should be and fall into the sludge (a death, so the level restarts). That is the
//    motor challenge itself; the window is about 100 ticks (scratch measurement in NOTES.md).
import fs from 'node:fs';
import { Director, IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait } from '../../kit.mjs';
import { P, air, earth, earthScript, fire, fireScript, dropThrough, hopUp } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const notes = {};

const cases = [
  {
    name: 'Earth lets go before the take-off, the gate shuts, he climbs back onto the plate',
    scripts: {
      fire, air,
      earth: (c) => earthScript(c, undefined, function* (c) {
        yield* wait(c, 25);
        // off the plate on the wrong side: down onto the stairwell ledge
        yield* until(c, () => c.me.y > 5 * TILE && c.me.grounded === 1, IN_LEFT, 120, 'down to the ledge');
        notes.gateShut = c.ent('g1').s.open;
        yield* wait(c, 40);
        notes.shutBeforeTakeoff = c.ent('g1').s.open === 0 && P(c, 'air').grounded === 1 ? c.state.tick : 0;
        // back up: jump from the ledge onto the room floor and walk onto the plate
        for (let t = 0; t < 16; t++) yield IN_RIGHT | IN_JUMP;
        yield* until(c, () => c.me.grounded === 1 && c.me.y < 5 * TILE, IN_RIGHT, 120, 'back up');
        yield* go(c, 3, { tol: 3 });
      }),
    },
    check: () => notes.shutBeforeTakeoff ? true : 'the gate never shut before the take-off',
  },
  {
    name: 'Fire goes down to the second seat first, then climbs back to run out Earth\'s drawbridge',
    scripts: {
      earth, air,
      fire: (c) => fireScript(c, undefined, function* (c) {
        yield* go(c, 35, { tol: 3 });
        while (c.me.y < 13 * TILE) yield* dropThrough(c);
        yield* go(c, 37, { tol: 4 });
        yield* wait(c, 120);
        notes.wrongSeat = c.ent('g2').s.on === 1 ? c.state.tick : 0;
        // climb the shaft ledges back to the mid room
        for (let i = 0; i < 4 && c.me.y > 7 * TILE; i++) yield* hopUp(c, 35);
      }),
    },
    check: () => notes.wrongSeat ? true : 'Fire never sat in the wrong seat',
  },
  {
    name: 'Fire stands up from the second seat too early, the gate shuts, he sits down again',
    scripts: {
      earth, air,
      fire: (c) => fireScript(c, undefined, null, function* (c) {
        yield* until(c, () => c.has('airReady2'), 0, 3000, 'Air in the launch room');
        yield* go(c, 35, { tol: 3 });
        yield* wait(c, 60);
        notes.earlyStand = c.ent('g2').s.on === 0 ? c.state.tick : 0;
        yield* go(c, 37, { tol: 4 });
      }),
    },
    check: () => notes.earlyStand ? true : 'the gate never shut',
  },
];

let bad = 0;
for (const k of cases) {
  const d = new Director(level, ['fire', 'earth', 'air']);
  let err = null;
  try { d.run(k.scripts, { maxTicks: 9000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && k.check) { const v = k.check(d); if (v !== true) err = v; }
  if (err) bad++;
  console.log(`${err ? '✗' : '✓'} ${k.name}: ${err ?? `won at ${(d.state.tick / 60).toFixed(1)} s`}`);
}
console.log(`  (notes: ${JSON.stringify(notes)})`);
process.exit(bad ? 1 : 0);
