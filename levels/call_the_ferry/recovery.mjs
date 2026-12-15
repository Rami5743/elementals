// Recovery proofs for Call the Ferry: `node levels/call_the_ferry/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Nothing in the level is ever spent: every plate opens its door again when it is pressed again,
// Air can always fly back into the key cell, and anyone who falls into the pit walks back up the
// steps on the near side. Nobody can walk into water by accident: both of Water's pools lie under a
// one-way ledge that only a deliberate Down drops through. Exits non-zero if any case fails.
//
// 1. Air steps off the key before Water is out: her gate shuts again. Air steps back on.
// 2. Water, once free, runs to the lip instead of calling: Air is still shut in. She goes to her call.
// 3. Water climbs out of her call before Air is through the crawl door: it shuts in Air's face.
//    Water drops back in.
// 4. Air shuts herself in the second time before Water is in her post: Earth's gate stays shut until
//    Water drops into the post.
// 5. Water leaves her post before Earth is out: his gate shuts again. She drops back in.
// 6. Earth, once free, heads straight for the lip: Air is still shut in. He goes back to the call plate.
// 7. Earth steps off the call plate before Air is through the trapdoor: it shuts under her. He steps
//    back on.
// 8. Earth walks into the pit while the ferry comes home, and climbs back out by the steps.
// 9. Air drops short into the pit on the first crossing, and climbs back out by the steps.
import fs from 'node:fs';
import { Director, go, until, wait, waitFlag, climbOnto, jump, drop, TILE, IN_LEFT, IN_RIGHT, IN_JUMP } from '../../kit.mjs';
import {
  wgateOpen, egateOpen, trapOpen, sideOpen, ride, ferryOver, intoTheKeyCell, homeOverThePit,
  outThroughTheCrawl, outThroughTheTrap, intoHerCall, upFromThePit, climbOut,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const inPost = (c) => c.player('water').y + 30 >= 15 * TILE && c.player('water').x > 37 * TILE;

function scripts(m) {
  const water = function* (c) {
    yield* until(c, () => wgateOpen(c) || c.has('r1-back'), 0, 3000, 'water\'s gate');
    if (m.r1) yield* until(c, () => c.has('r1-back') && wgateOpen(c), 0, 3000, 'the gate again');
    if (m.r2) {
      yield* go(c, 12, { noHop: true });                       // the mistake: to the lip
      yield* wait(c, 90);
    }
    yield* intoHerCall(c);
    if (m.r3) {
      yield* until(c, () => sideOpen(c), 0, 1200, 'the crawl door');
      yield* climbOut(c);                                      // the mistake: out too soon
      yield* until(c, () => c.ent('side').s.open === 0, 0, 300, 'the door to shut');
      yield* wait(c, 30);
      yield* drop(c);
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE, 0, 120, 'water back in her call');
    }
    c.flag('water-calls');
    yield* until(c, () => c.has('air-past-door'), 0, 3000, 'air through the crawl door');
    yield* upFromThePit(c);
    yield* until(c, () => c.has('air-home'), 0, 3000, 'air home');
    yield* climbOnto(c, 'air');
    c.flag('water-aboard');
    yield* ride(c);
    yield* go(c, 38, { noHop: true });
    if (m.r4) yield* until(c, () => c.has('air-in-2'), 0, 3000, 'air shut in first');
    yield* drop(c);
    yield* until(c, () => c.me.grounded === 1 && c.bottom >= 15 * TILE, 0, 120, 'water in her post');
    c.flag('water-on-post');
    if (m.r5) {
      yield* until(c, () => egateOpen(c), 0, 3000, 'earth\'s gate');
      yield* climbOut(c);                                      // the mistake: out before Earth
      yield* until(c, () => c.ent('egate').s.open === 0, 0, 300, 'the gate to shut');
      yield* drop(c);
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= 15 * TILE, 0, 120, 'water back in her post');
    }
    yield* until(c, () => c.player('earth').x > 5 * TILE, 0, 4000, 'earth out of the cell');
    yield* climbOut(c);
    yield* go(c, 27, { noHop: true });
  };
  const earth = function* (c) {
    yield* until(c, () => egateOpen(c), 0, 9000, 'earth\'s gate');
    if (m.r6) {
      yield* go(c, 12, { noHop: true });                       // the mistake: to the lip
      yield* wait(c, 90);
    }
    yield* go(c, 7, { noHop: true });
    c.flag('earth-calls');
    if (m.r7) {
      yield* until(c, () => trapOpen(c), 0, 600, 'the trapdoor');
      yield* go(c, 5, { noHop: true });                        // the mistake: off too soon
      yield* until(c, () => c.ent('trap').s.open === 0, 0, 300, 'the trapdoor to shut');
      yield* wait(c, 30);
      yield* go(c, 7, { noHop: true });
    }
    yield* until(c, () => c.has('air-out-2'), 0, 3000, 'air out through the trapdoor');
    if (m.r8) {
      yield* go(c, 14, { noHop: true });                       // the mistake: into the pit
      yield* go(c, 17, { noHop: true });
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= 18 * TILE, 0, 200, 'earth in the pit');
      yield* go(c, 16, { noHop: true });
      for (const x of [15, 14, 13]) {
        yield* jump(c, -1, { steerUntil: x + 0.5 });
        yield* go(c, x, { noHop: true });
      }
      yield* go(c, 7, { noHop: true });
    }
    yield* waitFlag(c, 'air-home-2');
    yield* climbOnto(c, 'air');
    c.flag('earth-aboard');
    yield* ride(c);
    yield* go(c, 24, { noHop: true });
    c.flag('earth-off');
  };
  const air = function* (c) {
    if (m.r9) {
      yield* go(c, 12.6, { noHop: true });
      yield* until(c, () => c.me.grounded !== 1, IN_RIGHT | IN_JUMP, 60, 'air to take off');
      yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 300, 'air to drop into the pit');
      yield* go(c, 16, { noHop: true });
      for (const x of [15, 14, 13]) {
        yield* jump(c, -1, { steerUntil: x + 0.5 });
        yield* go(c, x, { noHop: true });
      }
    }
    yield* ferryOver(c, 25);
    yield* intoTheKeyCell(c);
    if (m.r1) {
      yield* go(c, 33, { noHop: true });                       // the mistake: off the key at once
      yield* wait(c, 40);
      yield* go(c, 31, { noHop: true });
      c.flag('r1-back');
    }
    yield* outThroughTheCrawl(c);
    yield* homeOverThePit(c);
    c.flag('air-home');
    yield* waitFlag(c, 'water-aboard');
    yield* ferryOver(c, 25);
    if (!m.r4) yield* until(c, () => c.has('water-on-post'), 0, 1200, 'water to her post');
    yield* intoTheKeyCell(c);
    c.flag('air-in-2');
    yield* outThroughTheTrap(c);
    c.flag('air-out-2');
    yield* homeOverThePit(c);
    yield* go(c, 8.2, { noHop: true, tol: 4 });
    yield* go(c, 12.6, { noHop: true });
    c.flag('air-home-2');
    yield* waitFlag(c, 'earth-aboard');
    yield* ferryOver(c, 25.4);
    yield* until(c, () => c.has('earth-off'), 0, 300, 'earth off');
    yield* go(c, 25, { noHop: true });
  };
  return { water, earth, air };
}

const cases = {
  'Air steps off the key before Water is out': { r1: 1 },
  'Water runs to the lip instead of calling': { r2: 1 },
  'Water climbs out of her call too soon': { r3: 1 },
  'Air shuts herself in before Water is in her post': { r4: 1 },
  'Water leaves her post before Earth is out': { r5: 1 },
  'Earth heads for the lip instead of calling': { r6: 1 },
  'Earth steps off the call plate too soon': { r7: 1 },
  'Earth walks into the pit and climbs back': { r8: 1 },
  'Air drops short into the pit and climbs back': { r9: 1 },
  'no mistake (the plain solution)': {},
};

let failed = 0;
for (const [name, m] of Object.entries(cases)) {
  const d = new Director(level, ['water', 'earth', 'air']);
  try {
    const r = d.run(scripts(m), { maxTicks: 12000 });
    const dead = d.state.players.some((p) => p.dead) || (d.state.deaths ?? 0) > 0;
    const won = d.state.phase === 'won' || r?.won;
    if (!won || dead) throw new Error(`won=${won} dead=${dead} phase=${d.state.phase}`);
    console.log(`  ok   ${name} (${(d.state.tick / 60).toFixed(1)} s)`);
  } catch (e) {
    failed++;
    console.log(`  FAIL ${name}: ${e.message}`);
  }
}
process.exit(failed ? 1 : 0);
