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
// 4. Air glides over alone in the first flight (Earth lets go, she lands in the tower with nobody
//    to bring). She walks back out onto the landing, which stays shut while Earth is off the
//    plate, jumps for home, and the low breeze over the sludge by the start room carries her into
//    Earth's corridor doorway. She climbs the stairwell, Fire climbs on, and they fly properly.
// 5. Air glides over alone in the second flight (Earth left in the launch room). She walks back
//    out onto the far landing (Fire is off his seat, so it is a floor), jumps east, and the low
//    breeze by the tower carries her into the bottom room; she climbs back up and takes Earth.
// 6. Earth steps off his plate in the far room before Air and Fire have jumped for the third
//    flight: the gate shuts in front of them; he steps back on and they go.
// 7. Air flies the third crossing without Fire and Earth lets her go: she lands in the far room,
//    climbs to the high opening again, glides home to the tower and fetches Fire properly.
// Letting go too late in either flight is NOT recoverable: the glider falls into the sludge (a
// death). That is the motor challenge itself; checkpoints stand before both flights.
import fs from 'node:fs';
import { Director, IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait } from '../../kit.mjs';
import { P, air, airScript, airFromLaunchRoom2, airBackToTower, airFromBottomRoom, earth, earthScript, fire, fireScript, dropThrough, fly, hopUp, open } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const notes = {};


/** Air's jump for home off the end of a landing, gliding toward `dir` until she lands. */
function* jumpHome(c, dir) {
  yield 0; yield 0;
  for (let t = 0; t < 500; t++) {
    if (t > 5 && c.me.grounded === 1) return;
    yield (dir > 0 ? IN_RIGHT : IN_LEFT) | IN_JUMP;
  }
  throw new Error('Air never came down');
}

const loneAir1 = function* (c) {
  yield* go(c, 8, { tol: 3 });
  yield* until(c, () => c.ent('g1').s.open >= 96, 0, 600, 'the gate');
  yield* fly(c, 1);                                   // alone: nobody on her head
  yield* go(c, 28, { tol: 3 });
  notes.lone1 = c.state.tick;
  yield* go(c, 19, { tol: 3 });                       // back out to the west end of the landing
  yield* jumpHome(c, -1);
  notes.home1 = c.me.x < 11.2 * TILE && c.me.y < 8 * TILE ? c.state.tick : 0;
  // up the stairwell into the launch room
  yield* go(c, 2, { tol: 4 });
  yield* hopUp(c, 2);
  for (let t = 0; t < 16; t++) yield IN_RIGHT | IN_JUMP;
  yield* until(c, () => c.me.grounded === 1 && c.me.y < 5 * TILE, IN_RIGHT, 120, 'into the launch room');
  yield* airScript(c);
};
const earthKeysLone1 = function* (c) {
  yield* go(c, 3, { tol: 3 });
  yield* until(c, () => P(c, 'air').x > 12.5 * TILE && P(c, 'air').grounded === 0, 0, 600, 'Air away');
  yield* go(c, 5, { tol: 3 });                        // off the plate: the landing shuts under her
  yield* until(c, () => notes.home1 > 0 && P(c, 'air').y < 5 * TILE, 0, 3000, 'Air back');
  yield* earthScript(c);
};

const loneAir2 = function* (c) {
  const g = airScript(c);
  for (;;) { const r = g.next(); if (r.done) return; yield r.value; if (c.me.y > 13 * TILE && c.me.grounded === 1) break; }
  yield* go(c, 29, { tol: 3 });                       // past Earth, and out alone
  yield* until(c, () => c.ent('g2').s.open >= 96, 0, 900, 'the second gate');
  yield* fly(c, -1);
  notes.lone2 = c.state.tick;
  yield* go(c, 15, { tol: 3 });
  yield* jumpHome(c, 1);
  notes.home2 = c.me.x > 26 * TILE && c.me.y > 17 * TILE ? c.state.tick : 0;
  yield* go(c, 31, { tol: 3 });
  yield* hopUp(c, 31);
  yield* hopUp(c, 31);
  yield* airFromLaunchRoom2(c);
};
const fireLetsTheLoneOneGo = (c) => fireScript(c, undefined, null, function* (c) {
  yield* until(c, () => P(c, 'air').x < 24.5 * TILE && P(c, 'air').grounded === 0, 0, 3000, 'Air away alone');
  yield* go(c, 35, { tol: 3 });                       // up: the landing shuts under her
  yield* until(c, () => notes.home2 > 0 && P(c, 'air').y < 15 * TILE && P(c, 'air').grounded === 1, 0, 3000, 'Air back');
  yield* go(c, 37, { tol: 4 });
});

const earthLetsGoEarly3 = (c) => earthScript(c, undefined, null, undefined, function* (c) {
  yield* until(c, () => c.has('airBack'), 0, 4000, 'Air back for Fire');
  yield* go(c, 3, { tol: 3 });
  yield* wait(c, 60);
  notes.early3 = c.ent('g2').s.open === 0 && P(c, 'air').grounded === 1 ? c.state.tick : 0;
  yield* go(c, 5, { tol: 3 });
});

const loneAir3 = function* (c) {
  const g = airScript(c);
  for (;;) { const r = g.next(); if (r.done) return; yield r.value; if (c.me.x > 26 * TILE && c.me.y > 17 * TILE && c.me.grounded === 1) break; }
  // back in the tower's bottom room the first time: up, and off again without Fire
  yield* go(c, 31, { tol: 3 });
  yield* hopUp(c, 31);
  yield* hopUp(c, 31);
  yield* go(c, 33, { tol: 3 });
  yield* until(c, () => c.ent('g2').s.open >= 96, 0, 900, 'the gate');
  yield* until(c, () => c.tx <= 28.8, IN_LEFT, 120, 'run-up');
  yield* fly(c, -1);
  notes.lone3 = c.state.tick;
  yield* go(c, 7, { tol: 3 });
  yield* airBackToTower(c);
  notes.home3 = c.state.tick;
  yield* airFromBottomRoom(c);
};
const earthLetsTheLoneOneGo3 = (c) => earthScript(c, undefined, null, undefined, function* (c) {
  yield* until(c, () => P(c, 'air').x < 24.5 * TILE && P(c, 'air').grounded === 0 && P(c, 'air').vx < 0 && !c.has('fireOnAir3'), 0, 4000, 'Air away alone');
  yield* go(c, 3, { tol: 3 });
  yield* until(c, () => notes.home3 > 0, 0, 4000, 'Air back again');
  yield* go(c, 5, { tol: 3 });
});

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
  {
    name: 'Air glides over alone in the first flight, comes home by the low breeze, and they fly again',
    scripts: { fire, earth: earthKeysLone1, air: loneAir1 },
    check: () => notes.lone1 && notes.home1 ? true : `lone ${notes.lone1}, home ${notes.home1}`,
  },
  {
    name: 'Air glides over alone in the second flight, comes back by the low breeze, and takes Earth',
    scripts: { fire: fireLetsTheLoneOneGo, earth, air: loneAir2 },
    check: () => notes.lone2 && notes.home2 ? true : `lone ${notes.lone2}, home ${notes.home2}`,
  },
  {
    name: 'Earth steps off his plate before the third flight has jumped, the gate shuts, he steps back on',
    scripts: { fire, air, earth: earthLetsGoEarly3 },
    check: () => notes.early3 ? true : 'the gate never shut',
  },
  {
    name: 'Air flies the third crossing without Fire, comes home by the high opening, and fetches him',
    scripts: { fire, air: loneAir3, earth: earthLetsTheLoneOneGo3 },
    check: () => notes.lone3 && notes.home3 ? true : `lone ${notes.lone3}, home ${notes.home3}`,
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
