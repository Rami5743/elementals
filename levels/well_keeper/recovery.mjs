// Recovery proofs for Well Keeper: `node levels/well_keeper/recovery.mjs` from the kit folder.
// Each plays a plausible mistake, walks everyone back to where the level's own companion steps
// can pick up, and must still win. Exits non-zero if any fails.
//
// 1. Fire and Water step onto the left pan before Earth is on the right one: the rope runs off
//    with them and the right pan goes up empty. They step off at the bottom (the rope comes back
//    on its own: the right pan weighs one), ride the belt out, walk up the ramp and start again.
// 2. The obvious plan: Fire rides up with Earth and Water as the weight. Fire crosses the ice and
//    finds his door walled off. He walks back onto the right pan; Earth leaves the well (Water
//    alone ties with Fire, so nothing moves), then Water leaves, and Fire comes down.
// 3. In the final swap Earth gets on the left pan before Water is on the right one: he sinks
//    alone and the right pan goes up empty. He steps off at the bottom, the rope comes back, he
//    walks up and they swap again.
import fs from 'node:fs';
import { Director, companionScript, go, jump, until, TILE } from '../../kit.mjs';
import { solutions, boardB, hopOverB, onA, onB, feet, tileX, BLOW, BANK, HALL, POCKET } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const P = (c, el) => c.player(el);
const ropeHome = (c) => c.ent('rope').s.d === 0;
const inHallLeft = (c, el) => feet(P(c, el)) === HALL && tileX(P(c, el)) < 7;

/** The mistake, then the level's own steps from wherever that left the player. */
const then = (mistake, el) => function* (c) { yield* mistake(c); yield* companionScript(set.companions[el])(c); };

/** Out of the well: along the belt, up the ramp, up through the ledge into the hall. */
function* outOfTheWell(c) {
  yield* go(c, 8.6);
  yield* go(c, 19);
  yield* jump(c, -1, { steerUntil: 17.5 });
}

// ---- 1 -------------------------------------------------------------------------------------
function* fireSinksTooSoon(c) {
  yield* go(c, 3);
  yield* until(c, () => feet(c.me) >= POCKET - 1, 0, 900, 'Fire and Water to sink without Earth');
  yield* outOfTheWell(c);
  yield* hopOverB(c, -1);
  yield* go(c, 6);
}
function* waterSinksTooSoon(c) {
  yield* go(c, 2);
  yield* until(c, () => feet(c.me) >= POCKET - 1, 0, 900, 'Fire and Water to sink without Earth');
  yield* until(c, () => tileX(P(c, 'fire')) >= 12, 0, 900, 'Fire to be out on the ramp');
  yield* outOfTheWell(c);
  yield* hopOverB(c, -1);
  yield* go(c, 4);
}
function* earthStandsAside(c) {
  yield* go(c, 21);
  yield* until(c, () => inHallLeft(c, 'fire') && inHallLeft(c, 'water') && ropeHome(c), 0, 3000, 'the others back at the pans');
}

// ---- 2 -------------------------------------------------------------------------------------
function* fireRidesFirst(c) {
  yield* until(c, () => tileX(P(c, 'earth')) < 7 && P(c, 'earth').grounded === 1, 0, 900, 'Earth over the pan');
  yield* boardB(c);
  yield* until(c, () => feet(c.me) <= BANK + 1, 0, 900, 'the rope to lift Fire');
  yield* until(c, () => c.ent('lake').s.on === 1, 0, 600, 'the lake to freeze');
  yield* go(c, 20); // across the ice: his door is not over here
  yield* go(c, 7.5); // back onto the right pan, still up at the bank
  yield* until(c, () => feet(c.me) >= BLOW - 1, 0, 3000, 'the others to leave the well and let Fire down');
  yield* go(c, 6);
}
function* earthIsTheWeight(c) {
  yield* hopOverB(c, -1);
  yield* until(c, () => onA(P(c, 'water')), 0, 900, 'Water on the left pan');
  yield* go(c, 3);
  yield* until(c, () => feet(c.me) >= POCKET - 1, 0, 900, 'the rope to lower Earth');
  yield* until(c, () => onB(P(c, 'fire'), BANK), 0, 3000, 'Fire back on the right pan');
  yield* outOfTheWell(c); // Water alone ties with Fire: nothing moves yet
  yield* go(c, 21);
  yield* until(c, () => inHallLeft(c, 'fire') && inHallLeft(c, 'water') && ropeHome(c), 0, 3000, 'the others back at the pans');
}
function* waterIsTheWeight(c) {
  yield* until(c, () => onB(P(c, 'fire'), BLOW), 0, 900, 'Fire on the right pan');
  yield* go(c, 2);
  yield* until(c, () => feet(c.me) >= POCKET - 1, 0, 900, 'the rope to lower Water');
  yield* until(c, () => tileX(P(c, 'earth')) >= 12, 0, 3000, 'Earth out on the ramp');
  yield* outOfTheWell(c); // now the left pan is empty and Fire comes down
  yield* until(c, () => inHallLeft(c, 'fire'), 0, 900, 'Fire off the right pan');
  yield* hopOverB(c, -1);
  yield* go(c, 4);
}

// ---- 3 -------------------------------------------------------------------------------------
function* earthSinksTooSoon(c) {
  const steps = set.companions.earth;
  const idx = steps.findIndex((s) => s.say.startsWith('Getting off the pan'));
  for (;;) {
    const s = steps.slice(0, idx).find((st) => !st.done(c));
    if (!s) break;
    yield* s.run(c);
    yield 0;
  }
  yield* until(c, () => !onA(P(c, 'water')) && feet(P(c, 'water')) === HALL, 0, 900, 'Water off her pan');
  yield* go(c, 6);
  yield* go(c, 2.6); // straight onto the left pan, before Water has the right one
  yield* until(c, () => feet(c.me) >= POCKET - 1, 0, 900, 'Earth to sink alone');
  yield* outOfTheWell(c);
  yield* hopOverB(c, -1);
  yield* go(c, 6);
}

const normal = (el) => companionScript(set.companions[el]);
const traps = {
  'Fire and Water sink before Earth is on the right pan': { fire: fireSinksTooSoon, water: waterSinksTooSoon, earth: earthStandsAside },
  'Fire rides up first, with Earth and Water as the weight': { fire: fireRidesFirst, water: waterIsTheWeight, earth: earthIsTheWeight },
  'Earth sinks before Water has the right pan': { fire: normal('fire'), water: normal('water'), earth: then(earthSinksTooSoon, 'earth') },
};
// the first two hand over to the companions once everyone is back at the start
for (const name of Object.keys(traps).slice(0, 2)) {
  const t = traps[name];
  for (const el of ['fire', 'water', 'earth']) t[el] = then(t[el], el);
}

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['fire', 'water', 'earth']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (err) failed++;
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}`}`);
}
process.exit(failed ? 1 : 0);
