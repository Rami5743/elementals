// Recovery proofs for Give Way: `node levels/give_way/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it, and must still win with nobody dead.
// Nothing in the level kills anyone who keeps to their own side (the only liquids are Fire's lava
// ledge and Water's pool, and gate G keeps Fire out of the tube), and every stone that goes wrong ends up in the two-tile-high tunnel, where
// Earth hops over it and pushes it back to the hoist. Exits non-zero if any case fails.
//
// 1. Fire jumps clear too early, before the stone is through the gate: the gate shuts in front of
//    the stone, which waits in the slot. Fire drops back onto the plate and gives way properly.
// 2. Fire stands firm too long: the stone stops against him at the chute's foot, and when he does
//    jump it starts again from rest, too slowly to cross trapdoor B, and drops into the tunnel. The
//    spare is sent first instead, and Earth fetches the lost stone from the tunnel for the second run.
// 3. Water is late for the second run: the spare runs past E into the drain and down to the
//    tunnel. Earth fetches it, rides up, and the second run is made again with Water on her pool.
// 4. Fire tries to walk forward off the plate instead of jumping: G, the gate beyond the plate, is
//    shut while he stands on it (it opens only while he is up the chimney or on his ledge), so he
//    cannot walk ahead of the stone towards Water's pool. He jumps after all, still in time.
// 5. Water, home on her pool, wanders right into the drain's pocket (she is too light to work the
//    pusher, and the one-way floor holds her) and hops out again.
import fs from 'node:fs';
import { Director, go, leap, until, wait, TILE, IN_LEFT, IN_RIGHT, IN_JUMP } from '../../kit.mjs';
import {
  solutions, GALLERY, TUNNEL, L_PASSED, homesOpen,
  deckAt, hopTo, dropDown, home, runHoist, pushIntoSlot, giveWay,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const T = TILE;
const inTunnel = (c, id) => c.ent(id).s.y >= 19 * T - 2 && c.ent(id).s.x > 13 * T;
const doorWOpen = (c) => c.ent('doorW').s.open >= 32;

/** Earth in the tunnel: hop over the stone `id` lying there, push it back west, then onto the deck. */
function* fetch(c, id) {
  yield* until(c, () => c.has('airClear'), 0, 2000, 'Air out of the way');
  yield* go(c, 13);                                     // (over Air, if she is in the way)
  yield* until(c, () => c.cx >= c.ent(id).s.x - 22, IN_RIGHT, 1200, `Earth to the ${id}`);
  yield* hopTo(c, 1, 14, 0);
  yield* until(c, () => c.me.grounded === 1 && c.cx >= c.ent(id).s.x + 46, IN_RIGHT, 200, `Earth past the ${id}`);
  yield* until(c, () => c.ent(id).s.x <= 3.2 * T, IN_LEFT, 2000, `the ${id} back past the hoist`);
  yield* wait(c, 60);                                   // it rolls on a little and stops where the spare stood
  yield* leap(c, 1.5);                                  // over it, to its left
  yield* until(c, () => c.ent(id).s.x >= 4.84 * T, IN_RIGHT, 600, `the ${id} onto the deck`);
}

function* fireToPlate(c) {
  yield* go(c, 21.5, { noHop: true });
  yield* dropDown(c, 20, 14 * T, 'Fire on the plate');
}

/** Air in the tunnel: get past the stone `id` lying there, out of the way of Earth pushing it home. */
function* airPast(c, id) {
  for (let t = 0; t < 900; t++) {
    const sx = c.ent(id).s.x;
    if (c.me.grounded === 1 && c.cx >= sx + 50) return;
    yield IN_RIGHT | (c.cx >= sx - 40 && c.cx < sx + 30 ? IN_JUMP : 0);
  }
  throw new Error(`Air never got past the ${id}`);
}

/** Fire's normal second run, from the moment the first stone is in the pit. */
function* fireSecond(c, id = 'spare') {
  c.flag('run1');
  yield* dropDown(c, 20, 14 * T, 'Fire back on the plate');
  yield* until(c, () => c.ent(id).s.y < 5 * T, 0, 3000, `the ${id} in the slot`);
  yield* giveWay(c, id);
  yield* until(c, () => homesOpen(c), 0, 1200, 'the door home to open');
  yield* home(c, 38);
}

function* waterPlain(c) {
  yield* until(c, () => doorWOpen(c), 0, 4000, 'her door to open');
  yield* go(c, 25.6, { noHop: true });
  yield* dropDown(c, 25, 16 * T, 'Water on her pool');
  yield* home(c, 25);
}

const cases = {
  'Fire jumps clear before the stone is through the gate': {
    fire: function* (c) {
      yield* fireToPlate(c);
      yield* until(c, () => c.ent('L').s.open > 0, 0, 3000, 'the gate to start opening');
      yield* hopTo(c, 1, 30, 10);                         // the mistake: far too soon
      yield* wait(c, 60);
      if (c.ent('stone').s.x >= L_PASSED) throw new Error('the stone got through anyway');
      yield* dropDown(c, 20, 14 * T, 'Fire back on the plate');
      yield* giveWay(c, 'stone');
      yield* until(c, () => doorWOpen(c), 0, 600, 'the first stone in the pit');
      yield* fireSecond(c);
    },
    water: waterPlain, earth: N.earth, air: N.air,
  },

  'Fire stands firm until the stone stops against him': {
    fire: function* (c) {
      yield* fireToPlate(c);
      yield* until(c, () => c.ent('stone').s.x >= 18.5 * T, 0, 3000, 'the stone at the foot');
      yield* wait(c, 40);                                 // the mistake: it has stopped against him
      yield* hopTo(c, 1, 30, 10);
      yield* until(c, () => inTunnel(c, 'stone'), 0, 300, 'the trapdoor to drop the slow stone');
      c.flag('lost');
      yield* dropDown(c, 20, 14 * T, 'Fire back on the plate');
      yield* until(c, () => c.ent('spare').s.y < 5 * T, 0, 3000, 'the spare in the slot');
      yield* giveWay(c, 'spare');
      yield* until(c, () => doorWOpen(c), 0, 600, 'the spare in the pit');
      yield* fireSecond(c, 'stone');
    },
    earth: function* (c) {
      yield* deckAt(c, GALLERY);
      yield* pushIntoSlot(c, 'stone');
      yield* go(c, 4.5);
      c.flag('earthAboard');
      yield* deckAt(c, TUNNEL);
      yield* until(c, () => c.has('lost'), 0, 3000, 'the stone lost in the tunnel');
      yield* leap(c, 1.5);
      yield* until(c, () => c.ent('spare').s.x >= 4.84 * T, IN_RIGHT, 600, 'the spare onto the deck');
      c.flag('spareAboard');
      yield* deckAt(c, GALLERY);
      yield* pushIntoSlot(c, 'spare');
      yield* go(c, 4.5);
      c.flag('earthAboard2');
      yield* deckAt(c, TUNNEL);
      yield* until(c, () => c.has('run1'), 0, 3000, 'the spare in the pit');
      yield* fetch(c, 'stone');
      c.flag('stoneAboard');
      yield* deckAt(c, GALLERY);
      yield* pushIntoSlot(c, 'stone');
      yield* until(c, () => c.ent('doorE').s.open >= 96, 0, 3000, 'both keys held');
      yield* home(c, 2);
      c.flag('earthHome');
    },
    air: function* (c) {
      yield* runHoist(c, () => c.has('earthAboard'));
      yield* until(c, () => c.has('spareAboard'), 0, 4000, 'Earth and the spare aboard');
      yield* runHoist(c, () => c.has('earthAboard2'));
      yield* airPast(c, 'stone');                          // out of the way of the fetch
      c.flag('airClear');
      yield* until(c, () => c.has('stoneAboard'), 0, 6000, 'Earth and the stone aboard');
      yield* go(c, 9.5);
      yield* runHoist(c, () => c.has('earthHome'));
      yield* home(c, 12);
    },
    water: waterPlain,
  },

  'Water is late, and the second stone runs into the drain': {
    water: function* (c) {
      yield* until(c, () => inTunnel(c, 'spare'), 0, 6000, 'the spare to drain away');
      c.flag('drained');
      yield* waterPlain(c);
    },
    fire: function* (c) {
      yield* fireToPlate(c);
      yield* giveWay(c, 'stone');
      yield* until(c, () => doorWOpen(c), 0, 600, 'the first stone in the pit');
      c.flag('run1');
      yield* dropDown(c, 20, 14 * T, 'Fire back on the plate');
      yield* giveWay(c, 'spare');
      yield* until(c, () => c.has('drained'), 0, 600, 'the spare in the tunnel');
      yield* fireSecond(c);
    },
    earth: function* (c) {
      yield* deckAt(c, GALLERY);
      yield* pushIntoSlot(c, 'stone');
      yield* go(c, 4.5);
      c.flag('earthAboard');
      yield* deckAt(c, TUNNEL);
      yield* until(c, () => c.has('run1'), 0, 3000, 'the first run');
      yield* leap(c, 1.5);
      yield* until(c, () => c.ent('spare').s.x >= 4.84 * T, IN_RIGHT, 600, 'the spare onto the deck');
      c.flag('spareAboard');
      yield* deckAt(c, GALLERY);
      yield* pushIntoSlot(c, 'spare');
      yield* go(c, 4.5);
      c.flag('earthAboard2');
      yield* deckAt(c, TUNNEL);
      yield* until(c, () => c.has('drained'), 0, 3000, 'the spare lost down the drain');
      yield* until(c, () => c.has('waterHome') || c.state.players.find((p) => p.element === 'water').y >= 15 * T, 0, 3000, 'Water on her pool');
      yield* fetch(c, 'spare');
      c.flag('spareAboard2');
      yield* deckAt(c, GALLERY);
      yield* pushIntoSlot(c, 'spare');
      yield* until(c, () => c.ent('doorE').s.open >= 96, 0, 3000, 'both keys held');
      yield* home(c, 2);
      c.flag('earthHome');
    },
    air: function* (c) {
      yield* runHoist(c, () => c.has('earthAboard'));
      yield* until(c, () => c.has('spareAboard'), 0, 4000, 'Earth and the spare aboard');
      yield* runHoist(c, () => c.has('earthAboard2'));
      yield* until(c, () => c.has('drained'), 0, 3000, 'the spare in the tunnel');
      yield* airPast(c, 'spare');
      c.flag('airClear');
      yield* until(c, () => c.has('spareAboard2'), 0, 6000, 'Earth and the spare aboard again');
      yield* go(c, 9.5);
      yield* runHoist(c, () => c.has('earthHome'));
      yield* home(c, 12);
    },
  },

  'Fire tries to walk forward off the plate instead of jumping': {
    fire: function* (c) {
      yield* fireToPlate(c);
      yield* until(c, () => c.ent('stone').s.x >= L_PASSED, 0, 4000, 'the stone through the gate');
      for (let t = 0; t < 30; t++) yield IN_RIGHT;          // the mistake: G is shut while he stands on the plate
      if (c.tx > 20.9) throw new Error(`Fire got past G to ${c.tx.toFixed(2)}`);
      yield* hopTo(c, 1, 30, 10);
      yield* until(c, () => doorWOpen(c), 0, 600, 'the first stone in the pit');
      yield* fireSecond(c);
    },
    water: waterPlain, earth: N.earth, air: N.air,
  },

  'Water wanders over the drain and back': {
    water: function* (c) {
      yield* waterPlain(c);
      yield* until(c, () => c.me.grounded === 1 && c.bottom === 17 * T, IN_RIGHT, 200, 'Water down in the drain\'s pocket');
      yield* wait(c, 30);
      if (c.bottom !== 17 * T) throw new Error(`Water did not stay in the pocket (bottom ${c.bottom / T})`);
      yield* hopTo(c, -1, 4, 0);                          // a hop gets her out again
      yield* home(c, 25);
    },
    fire: N.fire, earth: N.earth, air: N.air,
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  const trace = process.env.TRACE && name.startsWith(process.env.TRACE) ? (t) => {
    if (t % 20) return;
    const e = (id) => d.state.ents[d.world.ents.findIndex((x) => x.id === id)];
    console.log(t, d.state.players.map((p) => `${p.element[0]} ${(p.x / T).toFixed(1)},${(p.y / T).toFixed(1)}`).join(' '),
      'stone', (e('stone').x / T).toFixed(1), (e('stone').y / T).toFixed(1), 'spare', (e('spare').x / T).toFixed(1), (e('spare').y / T).toFixed(1));
  } : undefined;
  try { d.run(scripts, { maxTicks: 12000, onTick: trace }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / T).toFixed(1)},${(p.y / T).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
