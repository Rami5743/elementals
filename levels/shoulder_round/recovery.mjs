// Recovery proofs for Shoulder Round: `node levels/shoulder_round/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, then hands over to the level's own companion steps (which pick
// up from wherever the players are), and must still win. Exits non-zero if any fails.
//
// 1. Water swims to the far hall first, meaning to freeze the ford: she cannot reach her pad
//    without Fire's shoulders, and Earth cannot weigh the scale without hers. She swims back.
// 2. Fire rides Water to the scale (the wrong rider): he is not heavy, the door stays shut. He
//    gets off and the right pair goes in.
// 3. The pad pair walks out the moment Earth sets foot on the ice: it holds three seconds after
//    Water leaves the pad, and Earth needs about one to cross, so he arrives anyway.
// 4. After the torch, Water goes home first to be ready at the scale: Earth is stranded in the
//    far hall, and the scale needs him. She swims back and the pad round goes ahead.
// 5. After the torch, Fire goes into the lava road to wait at the door home before carrying Water
//    to the pad: nobody can freeze the ford without him. He walks back out of the road.
import fs from 'node:fs';
import { Director, companionScript, go, until, TILE, climbOnto } from '../../kit.mjs';
import { solutions } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const T = TILE;
const P = (c, el) => c.player(el);
const WID = { fire: 22, water: 22, earth: 26 };
const cx = (c, el) => (P(c, el).x + WID[el] / 2) / T;
const open = (c, id) => c.ent(id).s.open;
const lit = (c) => c.ent('torch').s.on === 1;
const frozen = (c) => c.ent('ford').s.on === 1;
const far = (c, el) => cx(c, el) > 18.7;
const onHead = (c, top, under) => Math.abs(cx(c, top) - cx(c, under)) < 0.8 && Math.abs(P(c, top).y + 30 - P(c, under).y) < 4;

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
const after = (flag, el) => function* (c) { yield* until(c, () => c.has(flag), 0, 6000, flag); yield* normal(el)(c); };

const traps = {
  'Water swims to the far hall first, to freeze the ford herself': {
    water: then(function* (c) {
      yield* go(c, 24);
      yield* wait(c, 180);
      if (open(c, 'door') > 0 || frozen(c)) throw new Error('the mistake did not happen');
    }, 'water'),
    fire: normal('fire'),
    earth: normal('earth'),
  },
  'Fire rides Water to the scale instead of Earth': {
    fire: then(function* (c) {
      yield* climbOnto(c, 'water', 1);
      c.flag('fire-on');
      yield* until(c, () => c.has('tried'), 0, 900, 'the try');
      yield* until(c, () => !onHead(c, 'fire', 'water') && c.me.grounded === 1, 0x2 /* right */, 120, 'off Water');
      yield* go(c, 10);
      c.flag('fire-off');
    }, 'fire'),
    water: then(function* (c) {
      yield* until(c, () => c.has('fire-on'), 0, 600, 'Fire aboard');
      yield* go(c, 2);
      yield* wait(c, 120);
      if (open(c, 'door') > 0) throw new Error('the mistake did not happen: the door opened for Fire');
      yield* go(c, 7);
      c.flag('tried');
      yield* until(c, () => c.has('fire-off'), 0, 600, 'Fire off');
    }, 'water'),
    earth: after('fire-off', 'earth'),
  },
  'The pad pair walks out as soon as Earth is on the ice': {
    fire: then(function* (c) {
      yield* stepsUntil(c, 'fire', (c) => frozen(c) && cx(c, 'earth') > 16.6 && !far(c, 'earth'));
      // walk off the pad at once: Water leaves it with Earth still in the tunnel
      yield* until(c, () => cx(c, 'water') < 31.6, 0x1 /* left */, 60, 'Water off the pad');
      if (far(c, 'earth')) throw new Error('the mistake did not happen: Earth was already over');
      yield* go(c, 29);
    }, 'fire'),
    water: normal('water'),
    earth: normal('earth'),
  },
  'After the torch, Water goes home first to be ready at the scale': {
    water: then(function* (c) {
      yield* stepsUntil(c, 'water', (c) => lit(c));
      yield* go(c, 8);
      yield* wait(c, 240);
      if (!far(c, 'earth')) throw new Error('the mistake did not happen: Earth was already home');
    }, 'water'),
    fire: normal('fire'),
    earth: normal('earth'),
  },
  'After the torch, Fire waits in the lava road before the pad': {
    fire: then(function* (c) {
      yield* stepsUntil(c, 'fire', (c) => lit(c) && !onHead(c, 'fire', 'earth') && P(c, 'fire').grounded === 1 && cx(c, 'fire') < 29.9);
      yield* go(c, 18.5);
      yield* wait(c, 300);
      if (open(c, 'door') > 0 || !far(c, 'earth')) throw new Error('the mistake did not happen');
    }, 'fire'),
    water: normal('water'),
    earth: normal('earth'),
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['fire', 'water', 'earth']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
