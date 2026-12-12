// Recovery proofs for Kicked Upstairs: `node levels/kicked_upstairs/recovery.mjs` from the kit
// folder. Each case plays a plausible mistake, then hands over to the level's own companion steps,
// which must still win. Nobody can die in this level (it has no liquid at all), so every mistake
// costs time only: a clock that runs out is pressed again, and every fall lands on the hall floor.
// Exits non-zero if any case fails.
//
// 1. Air waits in the middle of the hall, not at the foot of the draught, when Fire presses the
//    first clock: he is thrown into an empty column and falls to the floor. They wait out the
//    clock and go again.
// 2. Air presses the first clock herself: she is thrown up the wind alone, glides to the shelf and
//    cannot light the torch, so the hatch stays shut. She comes back down through the grating and is Fire's ladder after all.
// 3. The first glide falls short (Air lets go of Jump): the pair land on the hall floor. They wait
//    out the clock and go again.
// 4. After the first run Air flies on up to her nook and waits there, home. Fire goes down to his
//    trapdoor; she drops out of her nook past the turbine to let him in, and then needs a clock of
//    her own to get home again.
// 5. Air presses the second clock before Fire is on his trapdoor: the trapdoor opens with nobody
//    on it. She drops out of her nook for him and presses a third clock to get home.
// 6. The second glide falls short: Air lands on the hall floor and presses again.
// 7. Fire walks off the shelf through the grating before the torch is lit: he is back at the
//    start, the hatch is still shut, and the first run is done again.
import fs from 'node:fs';
import { Director, companionScript, go, until, wait, TILE, IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT } from '../../kit.mjs';
import { solutions, FOOT, BUTTON, SHAFT, clockOn, plugGone, upstairs, onHatch, inPocket, jumpIntoPocket, dropDown, ownStepsUntil, fire, air } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const steps = (el) => set.companions[el];
const then = (mistake, el) => function* (c) {
  yield* mistake(c);
  const g = companionScript(steps(el))(c);
  for (;;) { const r = g.next(); if (r.done) return; yield r.value; }
};
const normal = (el) => companionScript(steps(el));
const firstRunOver = (c) => !clockOn(c);

// ---- 1 ----------------------------------------------------------------------------------------
function* airWaitsMidHall(c) {
  yield* ownStepsUntil(c, air, 'Carrying you up', (x) => clockOn(x) || (Math.abs(x.player('fire').y - 14 * TILE) < 20 && x.player('fire').x < 7 * TILE));
  yield* go(c, 16);                                    // wanders off to look at the shelf
  yield* until(c, () => clockOn(c), 0, 1200, 'Fire to press');
  yield* until(c, () => c.player('fire').y > 16.5 * TILE && c.player('fire').grounded === 1, 0, 300, 'Fire on the floor');
  if (plugGone(c) || upstairs(c.player('fire'))) throw new Error('Fire should have fallen');
  yield* until(c, () => firstRunOver(c), 0, 900, 'the clock to run out');
}

// ---- 2 ----------------------------------------------------------------------------------------
function* airPressesFirst(c) {
  yield* go(c, FOOT, { tol: 4 });
  yield* wait(c, 3, 0);
  yield* jumpIntoPocket(c);
  yield* until(c, () => c.tx < BUTTON + 0.6, IN_LEFT, 300, 'the button');
  yield* until(c, () => clockOn(c), IN_INTERACT, 10, 'the clock');
  yield* until(c, () => c.me.x >= FOOT * TILE + 4 || c.me.y < 11 * TILE, IN_RIGHT, 120, 'out of the mouth');
  yield* until(c, () => c.me.y < 3.5 * TILE, 0, 400, 'the top');
  yield* until(c, () => upstairs(c.me) && c.me.grounded === 1, IN_RIGHT | IN_JUMP, 400, 'the shelf');
  yield* until(c, () => firstRunOver(c), 0, 900, 'the clock to run out');
  if (plugGone(c)) throw new Error('Air alone opened the hatch?');
}
function* fireWatches(c) {
  yield* until(c, () => inPocket(c.player('air')), 0, 600, 'Air in the pocket');
  yield* go(c, FOOT + 2);
  yield* until(c, () => clockOn(c), 0, 900, 'the clock');
  yield* until(c, () => firstRunOver(c), 0, 900, 'the clock to run out');
}

// ---- 3 ----------------------------------------------------------------------------------------
function* airGlidesShort(c) {
  yield* ownStepsUntil(c, air, 'Carrying you up', (x) => clockOn(x));
  yield* until(c, () => c.me.y < 3.5 * TILE, 0, 400, 'the top');
  yield* until(c, () => c.tx > 10, IN_RIGHT | IN_JUMP, 120, 'off the draught');
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 300, 'the floor');   // no glide: drops short
  if (upstairs(c.me)) throw new Error('she should have come down short');
}

// ---- 4 ----------------------------------------------------------------------------------------
function* airGoesHomeEarly(c) {
  yield* ownStepsUntil(c, air, 'Dropping out of my nook', (x) => plugGone(x));
  yield* until(c, () => c.me.y < 2.2 * TILE || !clockOn(c), 0, 300, 'the top of the shaft');
  yield* until(c, () => c.me.inDoor === 1, IN_RIGHT, 120, 'her nook');
}

// ---- 5 ----------------------------------------------------------------------------------------
function* fireDawdles(c) {
  yield* ownStepsUntil(c, fire, 'Standing on my trapdoor', (x) => plugGone(x) && x.ent('fire_gem').s.gone === 1 && !upstairs(x.me) && x.me.grounded === 1);
  yield* go(c, 20);                                    // wanders under the shelf instead
  yield* until(c, () => clockOn(c) && c.player('air').y < 3 * TILE && c.player('air').x > 20 * TILE, 0, 2400, 'Air at the top');
  yield* until(c, () => c.player('air').inDoor === 1, 0, 300, 'Air home');
}
function* airPressesEarly(c) {
  yield* ownStepsUntil(c, air, 'Pressing the clock myself', (x) => plugGone(x) && x.ent('air_gem').s.gone === 1 && !upstairs(x.me) && x.me.grounded === 1);
  if (!inPocket(c.me)) { yield* go(c, FOOT, { tol: 4 }); yield* wait(c, 3, 0); yield* jumpIntoPocket(c); }
  yield* until(c, () => c.tx < BUTTON + 0.6, IN_LEFT, 300, 'the button');
  yield* until(c, () => clockOn(c), IN_INTERACT, 10, 'the clock');     // without waiting for Fire
}

// ---- 6 ----------------------------------------------------------------------------------------
function* airMissesTheSecondGlide(c) {
  yield* ownStepsUntil(c, air, 'Flying up past the turbine', (x) => clockOn(x) && plugGone(x) && x.me.x < 8 * TILE);
  yield* until(c, () => c.me.x >= FOOT * TILE + 4 || c.me.y < 11 * TILE, IN_RIGHT, 120, 'out of the mouth');
  yield* until(c, () => c.me.y < 3.5 * TILE, 0, 400, 'the top');
  yield* until(c, () => c.tx > 10, IN_RIGHT | IN_JUMP, 120, 'off the draught');
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 300, 'the floor');
  if (upstairs(c.me)) throw new Error('she should have come down short');
}

// ---- 7 ----------------------------------------------------------------------------------------
function* fireLeavesTooSoon(c) {
  yield* ownStepsUntil(c, fire, 'Riding your head', (x) => clockOn(x));
  yield* until(c, () => upstairs(c.me) && c.me.grounded === 1 && c.player('air').grounded === 1, 0, 600, 'the shelf');
  yield* until(c, () => c.me.y > 10.5 * TILE || c.tx < 22, IN_LEFT, 120, 'off her head');
  yield* dropDown(c);
  if (plugGone(c)) throw new Error('the hatch should still be shut');
}
function* airLandsAndWaits(c) {
  yield* ownStepsUntil(c, air, 'Riding the shaft', (x) => upstairs(x.me) && x.me.grounded === 1);
  yield* until(c, () => !upstairs(c.player('fire')), 0, 600, 'Fire gone down');
}

const cases = {
  'Air waits mid-hall when Fire presses the first clock': { fire: normal('fire'), air: then(airWaitsMidHall, 'air') },
  'Air presses the first clock herself': { fire: then(fireWatches, 'fire'), air: then(airPressesFirst, 'air') },
  'The first glide falls short': { fire: normal('fire'), air: then(airGlidesShort, 'air') },
  'Air flies on to her nook after the first run': { fire: normal('fire'), air: then(airGoesHomeEarly, 'air') },
  'Air presses the second clock before Fire is on his trapdoor': { fire: then(fireDawdles, 'fire'), air: then(airPressesEarly, 'air') },
  'The second glide falls short': { fire: normal('fire'), air: then(airMissesTheSecondGlide, 'air') },
  'Fire walks off the shelf before the torch is lit': { fire: then(fireLeavesTooSoon, 'fire'), air: then(airLandsAndWaits, 'air') },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (err) failed++;
  const dead = d.state.players.some((p) => p.dead);
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)${dead ? ' WITH A DEATH' : ''}`}`);
}
process.exit(failed ? 1 : 0);
