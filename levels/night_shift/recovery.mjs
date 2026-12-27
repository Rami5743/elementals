// Recovery proofs for Night Shift: `node levels/night_shift/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. There is no liquid anywhere a walker can reach (the two seats are pockets under gratings,
// entered only with Down), and every gate's hole drops into a crawl that leads back up into the
// first room, so a misstep costs a walk. Exits non-zero if any case fails.
//
// 1. Earth stays behind to throw the lever: he is shut in, and Water cannot get to her seat (G2
//    opens only from his plate or Fire's seat). He throws it on again and comes through; Fire walks
//    back into the first room and throws it off instead.
// 2. Water stays behind to throw the lever: nobody else can open G1 from beyond (only her own seat
//    does). She throws it on again and comes through; Fire goes back instead.
// 4. Earth walks into G1's hole at the start: the crawl brings him back up into the first room
//    (Earth climbs the ramp and hops the grating as well as anyone), and the run carries on.
// 3. Fire, crossing the hush in the silence, walks into its hole: he drops into the crawl and comes
//    up in the first room. Water sits down again and Earth steps back on his plate to bring him
//    through G1 and G2; then they make the silence again.
import fs from 'node:fs';
import { Director, go, interact, jump, until, wait, waitFlag, TILE, IN_RIGHT, IN_LEFT } from '../../kit.mjs';
import { cross, sit, stand, isOpen, fire, water, earth } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const forever = (c) => until(c, () => false, 0, 9000, 'the end');
const leverOn = (c) => c.ent('lever').s.on === 1;

const cases = {
  'Earth stays behind to throw the lever': {
    earth: function* (c) {
      yield* waitFlag(c, 'r_fw');
      yield* go(c, 4); yield* interact(c);                           // the mistake: G1 shuts on him
      yield* until(c, () => c.ent('g1').s.open === 0, 0, 120, 'G1 to shut');
      c.flag('r_shut');
      yield* waitFlag(c, 'r_tried');                                 // Water finds G2 shut
      yield* interact(c);                                            // on again
      c.flag('r_back');
      yield* earth(c);                                               // the run as written
    },
    water: function* (c) {
      yield* cross(c, 'g1'); yield* go(c, 15); c.flag('r_w');
      yield* waitFlag(c, 'r_shut');
      yield* wait(c, 60);                                            // G2 stays shut: nobody holds a key to it
      if (isOpen(c, 'g2')) throw new Error('G2 should be shut');
      c.flag('r_tried');
      yield* waitFlag(c, 'r_back');
      yield* water(c);
    },
    fire: function* (c) {
      yield* waitFlag(c, 'r_w'); yield* cross(c, 'g1'); yield* go(c, 11); c.flag('r_fw');
      yield* waitFlag(c, 'r_back');
      yield* until(c, () => c.player('earth').x > 13.5 * TILE, 0, 900, 'Earth past');
      yield* cross(c, 'g1', -1);                                     // back into the first room, to throw it himself
      yield* fire(c);
    },
  },
  'Water stays behind to throw the lever': {
    water: function* (c) {
      yield* waitFlag(c, 'r_fe');
      yield* go(c, 4); yield* interact(c);                           // the mistake
      yield* until(c, () => c.ent('g1').s.open === 0, 0, 120, 'G1 to shut');
      yield* wait(c, 30);
      yield* interact(c);                                            // only her own seat opens it from beyond: on again
      c.flag('r_back');
      yield* water(c);
    },
    earth: function* (c) {
      yield* cross(c, 'g1'); yield* go(c, 14); c.flag('r_e');
      yield* earth(c);
    },
    fire: function* (c) {
      yield* waitFlag(c, 'r_e'); yield* cross(c, 'g1'); yield* go(c, 11); c.flag('r_fe');
      yield* waitFlag(c, 'r_back');
      yield* until(c, () => c.player('water').x > 12 * TILE, 0, 900, 'Water past');
      yield* cross(c, 'g1', -1);
      yield* fire(c);
    },
  },
  'Fire walks into the hush\'s hole in the silence': {
    water: function* (c) {
      yield* cross(c, 'g1'); yield* go(c, 15); c.flag('w_r1'); yield* waitFlag(c, 'e_on');
      yield* cross(c, 'g2'); yield* sit(c, 20); c.flag('w_seat'); yield* waitFlag(c, 'f_r2'); yield* stand(c); c.flag('w_up');
      yield* waitFlag(c, 'r_fell');
      yield* go(c, 20); yield* sit(c, 20); c.flag('r_seat');           // sits down again for him
      yield* waitFlag(c, 'r_f2'); yield* stand(c); c.flag('r_up');
      yield* waitFlag(c, 'f_r3');
      yield* cross(c, 'hush'); yield* go(c, 28); c.flag('w_r3'); yield* jump(c, 0); yield* go(c, 27);
      yield* waitFlag(c, 'f_r4'); yield* cross(c, 'g4'); yield* go(c, 33); c.flag('w_home'); yield* forever(c);
    },
    earth: function* (c) {
      yield* waitFlag(c, 'w_r1'); yield* cross(c, 'g1'); yield* go(c, 14); c.flag('e_r1'); yield* jump(c, 0);
      yield* waitFlag(c, 'lever_off'); yield* go(c, 12); c.flag('e_on');
      yield* waitFlag(c, 'w_up'); yield* go(c, 14); c.flag('e_off');
      yield* waitFlag(c, 'r_seat'); yield* go(c, 12);                  // G2 for Fire again
      yield* waitFlag(c, 'r_up'); yield* go(c, 14);                    // silence again
      yield* waitFlag(c, 'w_r3'); yield* go(c, 12); yield* waitFlag(c, 'f_seat'); yield* waitFlag(c, 'w_home'); yield* go(c, 14);
      yield* cross(c, 'g2'); yield* go(c, 22); c.flag('e_r2');
      yield* cross(c, 'hush'); yield* go(c, 28); c.flag('e_r3');
      yield* cross(c, 'g4'); yield* go(c, 32); c.flag('e_home'); yield* forever(c);
    },
    fire: function* (c) {
      yield* waitFlag(c, 'e_r1'); yield* go(c, 5); yield* jump(c, 0); yield* go(c, 4); yield* interact(c); c.flag('lever_off');
      yield* waitFlag(c, 'w_seat'); yield* cross(c, 'g1'); yield* cross(c, 'g2'); yield* go(c, 22); c.flag('f_r2');
      yield* until(c, () => isOpen(c, 'hush'), 0, 600, 'silence');
      yield* until(c, () => c.bottom > 19 * TILE, IN_RIGHT, 200, 'to fall in');   // the mistake: walks on without a hop
      c.flag('r_fell');
      yield* walkHome(c);                                              // the crawl back to the first room
      yield* waitFlag(c, 'r_seat'); yield* cross(c, 'g1'); yield* cross(c, 'g2'); yield* go(c, 22); c.flag('r_f2');
      yield* until(c, () => isOpen(c, 'hush'), 0, 600, 'silence again');
      yield* cross(c, 'hush'); yield* go(c, 29); c.flag('f_r3');
      yield* cross(c, 'g4'); yield* sit(c, 36); c.flag('f_r4'); c.flag('f_seat');
      yield* waitFlag(c, 'e_r2'); yield* stand(c); yield* waitFlag(c, 'e_r3'); yield* sit(c, 36);
      yield* waitFlag(c, 'e_home'); yield* stand(c); yield* go(c, 38); yield* forever(c);
    },
  },
  'Earth walks into the first gate\'s hole': {
    earth: function* (c) {
      yield* waitFlag(c, 'w_r1');
      yield* go(c, 7);
      yield* until(c, () => c.bottom > 19 * TILE, IN_RIGHT, 200, 'to fall in');   // the mistake: no hop
      yield* walkHome(c);
      yield* earth(c);
    },
    water, fire,
  },
};

/** From the crawl: walk west, up the ramp, and hop up through the grating into the first room. */
function* walkHome(c) {
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 21 * TILE - 1, 0, 120, 'to land in the crawl');
  yield* until(c, () => c.tx < 1.8, IN_LEFT, 1200, 'the top of the ramp');
  yield* jump(c, 1, { hold: 14, steerUntil: 3 });                     // up through the grating over the stairwell
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 17 * TILE + 1, 0, 60, 'to stand in the first room');
  yield* go(c, 5);
}

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth']);
  let err = null;
  const trace = process.env.TRACE && name.startsWith(process.env.TRACE) ? (t) => { if (t % 15) return; const e = (id) => d.state.ents[d.world.ents.findIndex((x) => x.id === id)]; console.log(t, d.state.players.map((p) => `${p.element[0]} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join(' '), 'g1', e('g1').open, 'g2', e('g2').open, 'hush', e('hush').open, 'g4', e('g4').open); } : undefined;
  try { d.run(scripts, { maxTicks: 9000, onTick: trace }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
