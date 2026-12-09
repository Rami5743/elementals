// Recovery proofs for Down by the Door: `node levels/down_by_the_door/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, then hands over to the level's own companion steps (which pick
// up from wherever the players are), and must still win. Exits non-zero if any fails.
//
// 1. Air steps off her plate at once, before anyone is in shaft 1: the door shuts with Fire and
//    Earth still in the crawl. She goes back to the plate and it goes on.
// 2. Fire rides up shaft 3 the moment it first opens (Earth on the scale for Air's descent), before
//    Air is down. Nothing is lost: the gale of shaft 3 carries him clear of its mouth, so the door
//    shuts under him, not on him, and he waits in the loft.
// 3. Earth leaves the scale for the foot of shaft 3 before Air has gone up and pulled the loft
//    lever (the plan "Air carries me up now"): shaft 3 is shut. He goes back to the scale.
// 4. Fire stands on the loft plate as soon as he is up, so shaft 4 is open when Air crosses it on
//    her way to the lever: she drops into its gale and Fire sends her down before the lever is
//    pulled. Earth is still on the scale, so shaft 3 is open: she rides up again, pulls the lever,
//    and Fire sends her down again.
import fs from 'node:fs';
import { Director, companionScript, go, until, TILE, IN_RIGHT } from '../../kit.mjs';
import { solutions } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const T = TILE;
const P = (c, el) => c.player(el);
const open = (c, id) => c.ent(id).s.open;
const wound = (c) => c.ent('lever3').s.on === 1;
const below = (c, el) => P(c, el).y > 12.5 * T;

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
  'Air steps off her plate before anyone is in shaft 1': {
    air: then(function* (c) {
      yield* go(c, 21);
      yield* until(c, () => open(c, 'door1') >= 200, 0, 300, 'shaft 1 opening');
      yield* go(c, 15);
      yield* wait(c, 120);
      if (below(c, 'earth')) throw new Error('the mistake did not happen: Earth was already down');
    }, 'air'),
    fire: normal('fire'),
    earth: normal('earth'),
  },
  'Fire rides up shaft 3 while Earth is only holding the scale for Air': {
    fire: then(function* (c) {
      yield* stepsUntil(c, 'fire', (c) => open(c, 'door3') >= 250);
      if (below(c, 'air')) throw new Error('the mistake did not happen: Air was already down');
      yield* until(c, () => P(c, 'fire').y < 4.6 * T, IN_RIGHT, 600, 'up shaft 3');
      yield* until(c, () => P(c, 'fire').y < 5 * T && c.me.grounded === 1, 0x1, 300, 'out into the loft');
    }, 'fire'),
    earth: normal('earth'),
    air: normal('air'),
  },
  'Earth leaves the scale for the foot of shaft 3 too early': {
    earth: then(function* (c) {
      yield* stepsUntil(c, 'earth', (c) => c.ent('scale').s.on === 1 && below(c, 'air') && P(c, 'air').grounded === 1 && P(c, 'air').x > 30 * T);
      yield* go(c, 35);
      yield* wait(c, 240);
      if (open(c, 'door3') > 0) throw new Error('the mistake did not happen: shaft 3 is open');
    }, 'earth'),
    fire: normal('fire'),
    air: normal('air'),
  },
  'Fire stands on the loft plate early and sends Air down before she has pulled the lever': {
    fire: then(function* (c) {
      yield* stepsUntil(c, 'fire', (c) => P(c, 'fire').y < 5 * T && P(c, 'fire').x > 28.5 * T && c.me.grounded === 1);
      yield* go(c, 35);
      yield* until(c, () => P(c, 'air').y > 5.5 * T && P(c, 'air').y < 12 * T && P(c, 'air').x > 28.5 * T && P(c, 'air').x < 30 * T, 0, 6000, 'Air dropping into shaft 4');
      yield* go(c, 37);
      yield* until(c, () => below(c, 'air'), 0, 600, 'Air sent down');
      if (wound(c)) throw new Error('the mistake did not happen: the lever was already pulled');
    }, 'fire'),
    air: normal('air'),
    earth: normal('earth'),
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['fire', 'earth', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' ') + ' lever ' + d.state.ents[level.entities.findIndex((e) => e.id === 'lever3')].on; }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
