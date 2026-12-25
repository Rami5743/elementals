// Recovery proofs for Brake Line: `node levels/brake_line/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers in play (no restart), and must still win with
// nobody dead. Exits non-zero if any case fails.
//
// A. Air lifts the stone off its lock before Fire is through gate X (the obvious first move).
//    X shuts in Fire's face. Air drops back through the grating: the stone stays on the lock, X
//    opens again, Fire goes through, and Air takes the stone a second time.
// B. Water steps off her post the moment the stone reaches her, before Earth is in the bay: the
//    hatch shuts on an empty bay. Fire lets the stone go on home, and the whole round is played
//    again: Air fetches it again, Water and Fire drop back onto their posts from their niches.
// C. Fire steps off his post as soon as the inner door opens, before Earth is through it: Earth is
//    shut in the bay. He lets himself out with the bay's own buttons, the stone has rolled home,
//    and the round is played again.
import fs from 'node:fs';
import { Director, go, until, wait, interact, TILE, IN_LEFT, IN_RIGHT, IN_DOWN } from '../../kit.mjs';
import {
  solutions, settleUnder, toTunnel, intoNiche, repost,
  fireToPost, fireStepAside, fireHome, waterToPost, waterStepAside, waterHome,
  airDown, airTake, airUp, airFetch, airHome, earthPush, earthHome,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const stone = (c) => c.ent('stone').s;
const onLock = (c) => stone(c).y >= 15.9 * TILE && stone(c).x < 17 * TILE && Math.abs(stone(c).vx || 0) < 0.01;
const doorOpen = (c, id) => c.ent(id).s.open >= c.ent(id).def.h - 2;
const pl = (c, e) => c.player(e);
const FOREVER = 20000;

/** Earth pushes once the stone is on the shelf again (round 2) with both brakes back. */
function* earthPush2(c) {
  yield* until(c, () => c.has('stone-on-shelf-2') && pl(c, 'air').x < 26 * TILE && c.has('water-at-post-2') && c.has('fire-at-post-2'), 0, FOREVER, 'round 2');
  yield* go(c, 32.6);
  yield* until(c, () => stone(c).x < 26.6 * TILE || c.tx <= 28.2, IN_LEFT, 600, 'push again');
  yield* until(c, () => stone(c).x < 26 * TILE, 0, 120, 'the stone to roll');
}
/** Air fetches the stone a second time, from the tunnel. */
function* airRound2(c) {
  yield* until(c, () => onLock(c), 0, FOREVER, 'the stone home on its lock');
  yield* airDown(c);
  yield* airTake(c);
  yield* airUp(c);
  c.flag('stone-on-shelf-2');
}

const cases = {
  A: {
    fire: function* (c) {
      yield* until(c, () => stone(c).y < 15.5 * TILE, 0, FOREVER, 'Air to lift the stone');   // Fire dawdled
      yield* until(c, () => doorOpen(c, 'gateX') && onLock(c), 0, FOREVER, 'the stone back on its lock');
      yield* fireToPost(c); yield* fireStepAside(c); yield* fireHome(c);
    },
    air: function* (c) {
      yield* airDown(c);
      yield* airTake(c);                                    // too early: X shuts
      yield* until(c, () => !doorOpen(c, 'gateX'), 0, 60, 'X to shut');
      for (let t = 0; t < 20; t++) yield IN_DOWN;           // drop back through: the stone stays on its lock
      yield* until(c, () => c.has('fire-past-x'), 0, FOREVER, 'Fire past gate X');
      yield* airTake(c);
      yield* airUp(c);
      yield* airHome(c);
    },
    water: N.water, earth: N.earth,
  },
  B: {
    fire: function* (c) {
      yield* fireToPost(c);
      yield* until(c, () => doorOpen(c, 'inner'), 0, FOREVER, 'the stone at L');
      yield* until(c, () => pl(c, 'earth').x < 35 * TILE, 0, 10, 'Earth outside');
      yield* intoNiche(c, 12, 17);                          // round lost: let it roll home
      yield* until(c, () => onLock(c), 0, FOREVER, 'home');
      yield* repost(c, 18); c.flag('fire-at-post-2');
      yield* until(c, () => pl(c, 'earth').inDoor === 1, 0, FOREVER, 'Earth home');
      yield* intoNiche(c, 12, 17);
      yield* fireHome(c);
    },
    water: function* (c) {
      yield* waterToPost(c);
      yield* until(c, () => doorOpen(c, 'hatch'), 0, FOREVER, 'the stone at H');
      yield* intoNiche(c, 7, 21);                           // too early: Earth is nowhere near the bay
      yield* until(c, () => onLock(c), 0, FOREVER, 'home');
      yield* repost(c, 22); c.flag('water-at-post-2');
      yield* until(c, () => pl(c, 'earth').x >= 36 * TILE, 0, FOREVER, 'Earth in the bay');
      yield* intoNiche(c, 7, 21);
      yield* waterHome(c);
    },
    air: function* (c) { yield* airFetch(c); yield* airRound2(c); yield* airHome(c); },
    earth: function* (c) {
      yield* earthPush(c);
      yield* go(c, 34, { tol: 4 });
      yield* earthPush2(c);
      yield* earthHome(c);
    },
  },
  C: {
    fire: function* (c) {
      yield* fireToPost(c);
      yield* until(c, () => doorOpen(c, 'inner'), 0, FOREVER, 'the stone at L');
      yield* intoNiche(c, 12, 17);                          // too early: Earth is not through yet
      yield* until(c, () => onLock(c), 0, FOREVER, 'home');
      yield* repost(c, 18); c.flag('fire-at-post-2');
      yield* until(c, () => pl(c, 'earth').inDoor === 1, 0, FOREVER, 'Earth home');
      yield* intoNiche(c, 12, 17);
      yield* fireHome(c);
    },
    water: function* (c) {
      yield* waterToPost(c); yield* waterStepAside(c);
      yield* until(c, () => onLock(c), 0, FOREVER, 'home');
      yield* repost(c, 22); c.flag('water-at-post-2');
      yield* until(c, () => c.has('earth-in-bay-2'), 0, FOREVER, 'Earth in the bay again');
      yield* intoNiche(c, 7, 21);
      yield* waterHome(c);
    },
    air: function* (c) { yield* airFetch(c); yield* airRound2(c); yield* airHome(c); },
    earth: function* (c) {
      yield* earthPush(c);
      yield* until(c, () => doorOpen(c, 'hatch'), IN_RIGHT, 900, 'the hatch');
      yield* go(c, 36);
      yield* until(c, () => !doorOpen(c, 'inner') && c.ent('inner').s.open === 0 && pl(c, 'fire').y < 13 * TILE, 0, FOREVER, 'shut in');
      yield* interact(c);                                   // the bay's buttons let him out
      yield* until(c, () => doorOpen(c, 'hatch'), 0, 60, 'the hatch from inside');
      yield* go(c, 34, { tol: 4 });
      yield* earthPush2(c);
      yield* until(c, () => doorOpen(c, 'hatch'), IN_RIGHT, 900, 'the hatch');
      yield* go(c, 36); c.flag('earth-in-bay-2');
      yield* until(c, () => doorOpen(c, 'inner'), 0, FOREVER, 'the inner door');
      yield* go(c, 38, { tol: 4 });
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 15000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
