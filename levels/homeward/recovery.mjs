// Recovery proofs for Homeward: `node levels/homeward/recovery.mjs` from the repo root.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. Exits non-zero if any case fails.
//
// 1. Fire rides through the gate first. Nobody east can lift Earth (only Air rises in the thermal
//    with him), so he cannot get home. Earth climbs to the landing, takes Fire on his head and
//    goes back west through the upper gate, which passes Earth only with a rider; then Air first.
// 2. Air first, then Fire second. Earth is east again with Fire, but Air is shut in the loft until
//    Water sits in her seat, and Water is still west: no lift. Back west through the upper gate
//    with Fire, then Water second, Fire last.
// 3. Air follows Earth west through the loft's west door after the first lift (it is open while
//    Fire sits in his seat). Everybody is west again; Earth simply carries Air across a second time.
// 4. Water rides through first. As in 1: back through the upper gate with her, then Air first.
import fs from 'node:fs';
import { Director, FOREVER, IN_LEFT, IN_RIGHT, TILE, climbOnto, go, jump, until } from '../../kit.mjs';
import {
  P, tileX, feetRow, onHeadOf, grounded, earthThroughK, rideThroughK, earthGoesHome, airLiftsEarth,
  airComesDown, intoSeat, outOfSeat, earth, air, water, fire,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));

/** From the east hall up the step (x=21) and over the tunnel mouth onto the landing (x=19). */
function* upToTheLanding(c, x) {
  yield* go(c, 22);
  yield* jump(c, -1, { steerUntil: 21.5 });
  yield* jump(c, -1, { steerUntil: 19.5 });
  yield* go(c, x);
}

/** Earth: back west through the upper gate with `rider` on his head, down off its ledge. */
function* earthBackWest(c, rider) {
  yield* until(c, () => !onHeadOf(c, rider, 'earth') && tileX(P(c, rider)) > 22.6, 0, FOREVER, `${rider} off my head`);
  yield* upToTheLanding(c, 16);
  c.flag(`earthOnLanding_${rider}`);
  yield* until(c, () => onHeadOf(c, rider, 'earth') && grounded(c, rider), 0, FOREVER, `${rider} aboard`);
  yield* go(c, 13, { noHop: true });
  yield* until(c, () => c.ent('bOut').s.open >= 60, 0, 600, 'the upper gate west to open');
  yield* until(c, () => feetRow(c.me) > 19.5 && c.me.grounded === 1 && c.tx < 10, IN_LEFT, 600, 'off the ledge into the west hall');
  c.flag(`earthBack_${rider}`);
}

/** A rider who came east by mistake: off Earth's head, up to the landing, aboard, back west. */
function* riderBackWest(c) {
  yield* go(c, 24);
  const el = c.me.element;
  yield* until(c, () => c.has(`earthOnLanding_${el}`), 0, FOREVER, 'Earth on the landing');
  yield* upToTheLanding(c, 18);
  yield* climbOnto(c, 'earth', 1);
  yield* until(c, () => c.has(`earthBack_${el}`), 0, FOREVER, 'back west');
  yield* go(c, el === 'fire' ? 3 : 5);
}

/** Wait for a flag, then play a player's normal script. */
const after = (flag, script) => function* (c) {
  yield* until(c, () => c.has(flag), 0, FOREVER, flag);
  yield* script(c);
};

/** Air waits on the upper gate's ledge, out of the way, until Earth is back west; then her script. */
const airOnTheLedgeThen = (script) => function* (c) {
  yield* go(c, 9);
  yield* until(c, () => c.me.grounded === 1 && feetRow(c.me) < 17.5, IN_RIGHT | 16, 120, 'up onto the ledge');
  yield* go(c, 10.5);
  yield* until(c, () => c.has('earthOnLanding_fire') || c.has('earthOnLanding_water'), 0, FOREVER, 'Earth on the landing');
  yield* until(c, () => c.me.grounded === 1 && feetRow(c.me) > 19.5, IN_LEFT, 240, 'down off the ledge');
  yield* go(c, 7);
  yield* until(c, () => c.has('reset'), 0, FOREVER, 'Earth back west');
  yield* script(c);
};

const traps = {
  'Fire rides through the gate first': {
    earth: function* (c) {
      yield* earthThroughK(c, 'fire');
      yield* earthBackWest(c, 'fire');
      c.flag('reset');
      yield* earth(c);
    },
    fire: function* (c) {
      c.flag('fireFirst');
      yield* rideThroughK(c, 'fireFirst');
      yield* riderBackWest(c);
      yield* fire(c);
    },
    air: airOnTheLedgeThen(air),
    water: water,
  },
  'Water rides through the gate first': {
    earth: function* (c) {
      yield* earthThroughK(c, 'water');
      yield* earthBackWest(c, 'water');
      c.flag('reset');
      yield* earth(c);
    },
    water: function* (c) {
      c.flag('waterFirst');
      yield* rideThroughK(c, 'waterFirst');
      yield* riderBackWest(c);
      yield* water(c);
    },
    air: function* (c) {
      yield* go(c, 4);                                  // out of Water's way, between Fire and her
      yield* until(c, () => c.has('reset'), 0, FOREVER, 'Earth back west');
      yield* air(c);
    },
    fire: fire,
  },
  'Fire rides through second, after Air': {
    earth: function* (c) {
      yield* earthThroughK(c, 'air');
      yield* earthGoesHome(c, 1);
      yield* earthThroughK(c, 'fire');                 // the mistake
      yield* earthBackWest(c, 'fire');
      yield* earthThroughK(c, 'water');
      yield* earthGoesHome(c, 2);
      yield* earthThroughK(c, 'fire');
      yield* until(c, () => tileX(P(c, 'fire')) > 24.5, 0, FOREVER, 'Fire off my head');
      yield* go(c, 23);
    },
    fire: function* (c) {
      yield* go(c, 3);
      yield* until(c, () => c.has('airLanded1'), 0, FOREVER, 'Earth in the loft');
      yield* intoSeat(c, -1);
      yield* until(c, () => c.has('earthHome1'), 0, FOREVER, 'Earth home');
      yield* outOfSeat(c, -1, 3);
      yield* rideThroughK(c, 'earthHome1');            // the mistake: Fire, not Water
      yield* riderBackWest(c);
      c.flag('fireBack');
      yield* until(c, () => c.has('airLanded2'), 0, FOREVER, 'Earth in the loft again');
      yield* intoSeat(c, -1);
      yield* until(c, () => c.has('earthHome2'), 0, FOREVER, 'Earth home again');
      yield* outOfSeat(c, -1, 3);
      yield* rideThroughK(c, 'earthHome2');
      yield* go(c, 31);
    },
    water: function* (c) {
      yield* go(c, 5);
      yield* rideThroughK(c, 'earthBack_fire');
      yield* intoSeat(c, 1);
      yield* until(c, () => c.has('airDown2'), 0, FOREVER, 'Air down for good');
      yield* outOfSeat(c, 1, 35);
    },
    air: air,
  },
  'Air follows Earth west out of the loft': {
    earth: function* (c) {
      yield* earthThroughK(c, 'air');
      yield* earthGoesHome(c, 1);
      yield* go(c, 10);                                 // out from under the drop
      yield* until(c, () => c.has('airWest'), 0, FOREVER, 'Air down in the west hall');
      c.flag('reset');
      yield* earthThroughK(c, 'air');
      yield* earthGoesHome(c, 'b');
      yield* earthThroughK(c, 'water');
      yield* earthGoesHome(c, 2);
      yield* earthThroughK(c, 'fire');
      yield* until(c, () => tileX(P(c, 'fire')) > 24.5, 0, FOREVER, 'Fire off my head');
      yield* go(c, 23);
    },
    air: function* (c) {
      c.flag('start');
      yield* rideThroughK(c, 'start');
      yield* airLiftsEarth(c, 1);
      yield* until(c, () => c.has('earthHome1'), 0, FOREVER, 'Earth gone down');
      yield* until(c, () => c.ent('loftWest').s.open >= 60, 0, FOREVER, 'the loft door');
      // the mistake: after him, through the west door and down the drop
      yield* until(c, () => feetRow(c.me) > 19.5 && c.me.grounded === 1, IN_LEFT, 600, 'down into the west hall');
      yield* go(c, 7);
      c.flag('airWest');
      yield* rideThroughK(c, 'reset');
      yield* airLiftsEarth(c, 'b');
      yield* airComesDown(c);
      yield* airLiftsEarth(c, 2);
      yield* airComesDown(c);
      c.flag('airDown2');
      yield* go(c, 33);
    },
    fire: function* (c) {
      yield* go(c, 3);
      yield* until(c, () => c.has('airLanded1'), 0, FOREVER, 'Earth in the loft');
      yield* intoSeat(c, -1);
      yield* until(c, () => c.has('airWest'), 0, FOREVER, 'Air down too');
      yield* outOfSeat(c, -1, 3);
      yield* until(c, () => c.has('airLandedb'), 0, FOREVER, 'Earth in the loft again');
      yield* intoSeat(c, -1);
      yield* until(c, () => c.has('earthHomeb'), 0, FOREVER, 'Earth home');
      yield* outOfSeat(c, -1, 3);
      yield* until(c, () => c.has('airLanded2'), 0, FOREVER, 'Earth in the loft a third time');
      yield* intoSeat(c, -1);
      yield* until(c, () => c.has('earthHome2'), 0, FOREVER, 'Earth home again');
      yield* outOfSeat(c, -1, 3);
      yield* rideThroughK(c, 'earthHome2');
      yield* go(c, 31);
    },
    water: function* (c) {
      yield* go(c, 5);
      yield* rideThroughK(c, 'earthHomeb');
      yield* intoSeat(c, 1);
      yield* until(c, () => c.has('airDown2'), 0, FOREVER, 'Air down for good');
      yield* outOfSeat(c, 1, 35);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  const tr = process.env.TRACE === name;
  try {
    d.run(scripts, {
      maxTicks: 15000,
      onTick: (t) => { if (tr && t % 30 === 0) console.log(t, d.state.players.map((p) => p.element[0] + (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '), [...d.flags].slice(-3).join(',')); },
    });
  } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.players.some((p) => p.dead)) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => p.element[0] + (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
