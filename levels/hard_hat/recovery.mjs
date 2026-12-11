// Recovery proofs for Hard Hat: `node levels/hard_hat/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, checks that the mistake really happened, then hands over to the
// level's own companion steps (which pick up from wherever the players are), and must still win.
// Nothing in the level can kill, and the stone can never leave the foot of the shaft, so every
// mistake costs time in place, never a restart. Exits non-zero if any fails.
//
// 1. Earth steps off the stone before Fire has lit the torch: the lift takes Fire back up with
//    the torch unlit. Earth climbs back on the stone and calls it again.
// 2. Fire tries to call the lift for Earth by standing on the stone: he is light, nothing comes.
//    He drops into the pocket and puts the stone on instead.
// 3. Fire walks out from under the stone while Earth is still on the lift: the low roof takes
//    the stone off, it falls beside the shaft, and the lift carries Earth back up. Fire picks the
//    stone up again from the pocket, wherever it fell.
// 4. Earth goes home before Fire is through the gate: the gate shuts in front of Fire. Earth
//    steps back onto the scale.
// 5. Fire rides the lift back up after lighting the torch, instead of waiting in the niche: he
//    walks down the stairwell while Earth climbs it.
import fs from 'node:fs';
import { Director, companionScript, go, until, TILE } from '../../kit.mjs';
import {
  solutions, lit, liftUp, liftDown, onLift, inPocket, stoneWorn, scaleOn, inTopHall, inWestNiche,
  intoTunnel, toFoot, hop,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const T = TILE;
const P = (c, el) => c.player(el);

/** Play the companion steps until `stop` holds, then return (the rest is the mistake). */
function* stepsUntil(c, el, stop) {
  const g = companionScript(set.companions[el])(c);
  for (;;) {
    if (stop(c)) return;
    const r = g.next();
    if (r.done) return;
    yield r.value;
  }
}
const then = (mistake, el) => function* (c) { yield* mistake(c); yield* companionScript(set.companions[el])(c); };
const normal = (el) => companionScript(set.companions[el]);
const wait = function* (c, n) { for (let i = 0; i < n; i++) yield 0; };

const traps = {
  'Earth steps off the stone before the torch is lit': {
    earth: then(function* (c) {
      // the lift is halfway down with Fire aboard when Earth gets off the stone
      yield* stepsUntil(c, 'earth', (c) => c.ent('lift').s.y > 12 * T && onLift(P(c, 'fire'), c));
      yield* intoTunnel(c);
      yield* until(c, () => liftUp(c), 0, 600, 'the lift to go back up');
      if (lit(c)) throw new Error('the mistake did not happen: the torch was already lit');
      if (!inTopHall(P(c, 'fire'))) throw new Error('the mistake did not happen: Fire got off');
      yield* toFoot(c);
    }, 'earth'),
    fire: normal('fire'),
  },
  'Fire stands on the stone to call the lift for Earth': {
    fire: then(function* (c) {
      yield* stepsUntil(c, 'fire', (c) => inPocket(c.me) && onLift(P(c, 'earth'), c) && liftUp(c));
      yield* toFoot(c);
      yield* go(c, 19, { noHop: true });
      yield* hop(c, 1); // up onto the stone
      yield* wait(c, 240);
      if (!liftUp(c)) throw new Error('the mistake did not happen: the lift came down');
      yield* intoTunnel(c);
    }, 'fire'),
    earth: normal('earth'),
  },
  'Fire walks out from under the stone while Earth is still on the lift': {
    fire: then(function* (c) {
      yield* stepsUntil(c, 'fire', (c) => stoneWorn(c) && liftDown(c));
      yield* intoTunnel(c); // the low roof takes the stone off; down the grating
      yield* until(c, () => liftUp(c), 0, 600, 'the lift to go back up');
      if (!onLift(P(c, 'earth'), c)) throw new Error('the mistake did not happen: Earth got off');
      if (stoneWorn(c)) throw new Error('the stone is still worn');
    }, 'fire'),
    earth: then(function* (c) {
      yield* stepsUntil(c, 'earth', (c) => liftDown(c) && onLift(c.me, c));
      yield* wait(c, 150); // dawdles on the lift
    }, 'earth'),
  },
  'Earth goes home before Fire is through the gate': {
    earth: then(function* (c) {
      yield* stepsUntil(c, 'earth', (c) => scaleOn(c) && inTopHall(P(c, 'fire')) && P(c, 'fire').x < 26 * T);
      yield* go(c, 25, { noHop: true });
      yield* wait(c, 200);
      if (c.ent('gate').s.open > 0) throw new Error('the mistake did not happen: the gate is open');
      if (P(c, 'fire').inDoor) throw new Error('the mistake did not happen: Fire is home');
    }, 'earth'),
    fire: normal('fire'),
  },
  'Fire rides the lift back up instead of waiting in the niche': {
    fire: then(function* (c) {
      yield* stepsUntil(c, 'fire', (c) => lit(c));
      yield* go(c, 20, { noHop: true }); // steps out of the niche back onto the lift
      yield* until(c, () => liftUp(c), 0, 900, 'the ride back up');
      if (!inTopHall(c.me) || inWestNiche(c.me)) throw new Error('the mistake did not happen');
    }, 'fire'),
    earth: normal('earth'),
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['fire', 'earth']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
