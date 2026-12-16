// Recovery proofs for Crossed Lids: `node levels/crossed_lids/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake (or the other order), recovers in place, and must still win
// with nobody dead. Exits non-zero if any case fails.
//
// A. Water stays on her plate when Fire knocks the crate off the pillar: it lands on her head. She
//    walks into the one-tile crawl towards her stairwell, which scrapes it off into the water on
//    the well side of her, and floats it to the seam gate as usual.
// B. Water steps off her plate while Fire is still out on the lava lid: it opens under him and he
//    drops into his own lava (safe). He climbs out up his stairwell and they start again.
// C. The other order: Fire is the pier and Water the walker. She knocks the crate into the lava
//    well, waits on the pillar until Fire has floated it onto his plate (which shuts her lid again),
//    walks home and down into her own well, and Fire floats it through the seam gate.
// D. As C, but Fire hops over the fallen crate and shoves it the wrong way, home along his crawl,
//    until it jams on the slope at the foot of his stairwell. He goes out up the stairwell, comes
//    back down behind it, pushes it off the slope and all the way back to the seam gate.
import fs from 'node:fs';
import { Director, go, jump, until, wait, waitFlag, TILE, IN_LEFT, IN_RIGHT, IN_DOWN, IN_JUMP } from '../../kit.mjs';
import {
  solutions, BANK, shut, crate, crateDown, onSeam, downStairs, upStairs,
  fireToPillar, fireKnock, fireBackDown, fireHome, waterPier, waterClear, waterPush, waterHome,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const gate = (c) => c.ent('seamGate').s.open >= 32;

/** Water floats a crate lying anywhere in her well (and on her side of it) onto the seam. */
function* waterFloat(c) {
  yield* until(c, () => crate(c).x < 17.2 * TILE, IN_LEFT, 600, 'the crate against the seam gate');
  yield* until(c, () => gate(c), 0, 3000, 'the seam gate');
  yield* until(c, () => c.me.x <= 16 * TILE + 30, IN_LEFT, 600, 'the crate onto the seam');
}
/** Fire floats a crate lying in his well (on his side of it) onto his plate, then onto the seam. */
function* fireFloat(c) {
  yield* until(c, () => c.me.x + 22 >= 15 * TILE + 10, IN_RIGHT, 600, 'the crate onto his plate');
  yield* until(c, () => gate(c), 0, 3000, 'the seam gate');
  yield* until(c, () => c.me.x + 22 >= 16 * TILE + 3, IN_RIGHT, 600, 'the crate onto the seam');
  yield* go(c, 13);
}
/** Water, the walker in the other order: over her lid (Fire shuts it), knocks the crate left. */
function* waterKnocksLeft(c) {
  yield* go(c, 26);
  yield* until(c, () => shut(c, 'lidW'), 0, 3000, 'the water lid');
  yield* go(c, 17.3, { tol: 4 });
  yield* until(c, () => crate(c).y > 13.5 * TILE, IN_LEFT, 300, 'the crate to fall');
  c.flag('knocked');
  // stranded on the pillar until Fire's crate holds her lid shut again
  yield* until(c, () => shut(c, 'lidW'), 0, 3000, 'the crate on Fire’s plate');
  yield* downStairs(c, 23, IN_LEFT);
  yield* go(c, 17);
  yield* until(c, () => onSeam(c) && shut(c, 'lidL'), 0, 3000, 'the crate on the seam');
  yield* upStairs(c, 25.1, 26, IN_RIGHT);
  yield* until(c, () => c.player('fire').x > 26 * TILE, 0, 3000, 'Fire to hop past');
  yield* go(c, 2);
}
function* firePiers(c) {
  yield* downStairs(c, 9, IN_RIGHT);
  yield* go(c, 15);                                             // his plate: shuts the water lid for Water
  // he cannot step aside while she is still on her lid, so the crate lands on his head
  yield* until(c, () => c.has('knocked') && crate(c).y > 16.5 * TILE, 0, 3000, 'the crate on his head');
  yield* go(c, 10.5);                                           // into the crawl: it scrapes the crate off
  yield* until(c, () => crate(c).y > 18 * TILE, 0, 120, 'the crate in the lava');
}
const cases = {
  'A. the crate lands on Water’s head': {
    fire: function* (c) {
      yield* fireToPillar(c);
      yield* waitFlag(c, 'waterClear');
      yield* until(c, () => crate(c).y > 13.5 * TILE, IN_RIGHT, 300, 'the crate to fall');
      yield* fireBackDown(c);
      yield* fireHome(c);
    },
    water: function* (c) {
      yield* waterPier(c);
      yield* waitFlag(c, 'fireOnPillar');
      c.flag('waterClear');                                     // the mistake: she stays put
      yield* until(c, () => crate(c).y > 15 * TILE && crate(c).y < 17 * TILE, 0, 300, 'the crate on her head');
      yield* go(c, 22);                                         // into the crawl: it scrapes the crate off
      yield* until(c, () => crateDown(c), 0, 120, 'the crate in the water');
      yield* waterFloat(c);
      yield* waterHome(c);
    },
  },
  'B. Water steps off her plate under Fire’s feet': {
    fire: function* (c) {
      yield* go(c, 10);
      yield* until(c, () => shut(c, 'lidL'), 0, 3000, 'the lava lid');
      yield* go(c, 13.5);
      c.flag('onLid');
      yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * TILE, 0, 300, 'the fall into the lava');
      yield* upStairs(c, 6.85, 6, IN_LEFT);
      c.flag('fireOut');
      yield* fireToPillar(c);
      yield* fireKnock(c);
      yield* fireBackDown(c);
      yield* fireHome(c);
    },
    water: function* (c) {
      yield* waterPier(c);
      yield* waitFlag(c, 'onLid');
      yield* go(c, 19.5);                                       // the mistake
      yield* waitFlag(c, 'fireOut');
      yield* go(c, 17);
      yield* waterClear(c);
      yield* waterPush(c);
      yield* waterHome(c);
    },
  },
  'C. the other order: Fire piers, Water knocks the crate into the lava': {
    fire: function* (c) {
      yield* firePiers(c);
      yield* fireFloat(c);
      yield* until(c, () => shut(c, 'lidL') && shut(c, 'lidW'), 0, 600, 'both lids');
      yield* upStairs(c, 6.85, 6, IN_LEFT);
      yield* go(c, 37);
    },
    water: waterKnocksLeft,
  },
  'D. Fire shoves the crate home into his stairwell': {
    fire: function* (c) {
      yield* firePiers(c);
      // the mistake: nudge the crate out into the open well, hop over it there, and push it home
      yield* until(c, () => crate(c).x >= 13.3 * TILE, IN_RIGHT, 300, 'the crate out into the well');
      for (let t = 0; t < 40 && !(c.me.grounded === 1 && t > 4); t++) {
        yield (t < 14 ? IN_JUMP : 0) | (c.cx < crate(c).x + 28 + 14 ? IN_RIGHT : 0);
      }
      yield* until(c, () => c.me.grounded === 1, 0, 60, 'landing past the crate');
      let last = -1, still = 0;
      yield* until(c, () => { const x = crate(c).x; still = x === last ? still + 1 : 0; last = x; return still > 20; }, IN_LEFT, 900, 'the crate to jam');
      // recover: out up the stairwell over the jammed crate, back down behind it
      yield* go(c, 8.85, { tol: 2 });                           // right under the stairwell, clear of the crawl's roof
      yield* until(c, () => c.me.grounded === 1 && c.bottom < 19 * TILE - 20, IN_LEFT | IN_JUMP, 120, 'up onto the jammed crate');
      yield* until(c, () => c.me.grounded === 1 && c.tx < 7.6, IN_LEFT, 120, 'over it onto the landing behind it');
      yield* fireFloat(c);
      yield* until(c, () => shut(c, 'lidL') && shut(c, 'lidW'), 0, 600, 'both lids');
      yield* upStairs(c, 6.85, 6, IN_LEFT);
      yield* go(c, 37);
    },
    water: waterKnocksLeft,
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water']);
  let err = null;
  const trace = process.env.TRACE && name.startsWith(process.env.TRACE) ? (t) => {
    if (t % 10) return;
    const e = (id) => d.state.ents[d.world.ents.findIndex((x) => x.id === id)];
    console.log(t, d.state.players.map((p) => `${p.element[0]} ${(p.x / TILE).toFixed(2)},${(p.y / TILE).toFixed(2)}`).join(' '),
      'lidL', e('lidL').open, 'lidW', e('lidW').open, 'gate', e('seamGate').open, 'crate', (e('crate').x / TILE).toFixed(2), (e('crate').y / TILE).toFixed(2));
  } : undefined;
  try { d.run(scripts, { maxTicks: 12000, onTick: trace }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
