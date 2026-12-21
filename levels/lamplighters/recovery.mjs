// Recovery proofs for Lamplighters: `node levels/lamplighters/recovery.mjs` from the kit folder.
// Each case plays a plausible wrong roster to the point where it is plainly stuck, recovers in
// place, and must still win with nobody dead. Nothing in the level is ever spent: the posts can be
// taken up again, a lit torch only ever adds, the stone only ever falls, and the gale in the east
// shaft carries Fire, Water and Air from the bottom back up to the top storey (never Earth, and
// never down), so whoever is on the wrong storey can always be re-dealt. Exits non-zero on failure.
//
// 1. The roster the plates suggest: Earth holds the top hatch from the heavy plate up there, Air the
//    middle one. Fire and Water reach the bottom with the stone and nobody can move it. Water rides
//    the gale back up; Earth steps off his plate so the top hatch closes and she can walk over it to
//    her seat; then Earth drops all the way (Air still holds the middle hatch). From there it plays
//    as intended.
// 2. Water seats correctly, but Earth takes the middle scale and Air drops to the bottom with Fire.
//    Air rides the gale up, drops through the top hatch (Water still holds it) to the middle turbine,
//    and Earth leaves the scale and drops.
import fs from 'node:fs';
import { Director, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';
import { parts } from './solution.mjs';

const { bound, hopOnto, down, clearToFloor, stone, open, lit, stoneOn, TOP, MID, BOT } = parts;
const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
level.entities = level.entities.filter((e) => e.type !== 'gem'); // gems are not the point here

/** From the bottom storey up the gale and out onto the top storey floor. */
function* rideGale(c) {
  yield* until(c, () => c.tx >= 37.2 || c.me.y < 14 * TILE, IN_RIGHT, 400, 'the gale');
  yield* until(c, () => c.me.y < 5 * TILE, IN_RIGHT, 600, 'the top of the gale');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === TOP, IN_LEFT, 300, 'the top storey');
}
/** Hop up onto the raised east end of the bottom floor, then into the shaft. */
function* toGale(c) {
  yield* bound(c, 33);
  yield* rideGale(c);
}
/** From the floor right of a hatch's bump: one jump left into the open hatch, and land below. */
function* jumpIn(c) {
  yield* go(c, 22.5);
  yield* jump(c, -1, { steerUntil: 19.5 });
}
/** Down a held hatch from the storey above, out of the stone's column. */
function* dropTo(c, aside) {
  yield* bound(c, aside < 19 ? 18 : 20);
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing');
  yield* bound(c, aside);
}
/** The intended ending once Fire and Earth are at the bottom and Air holds the middle turbine. */
function* earthEnding(c) {
  yield* until(c, () => c.me.grounded === 1 && c.bottom === BOT, IN_LEFT, 300, 'the bottom floor');
  yield* until(c, () => c.me.x + 26 >= 30 * TILE + 1, IN_RIGHT, 900, 'the stone under the middle torch');
  yield* go(c, 28.6, { noHop: true });
  yield* hopOnto(c, 30, 28.6);
  c.flag('pedestal_mid');
  yield* until(c, () => lit(c, 'torch_mid'), 0, 900, 'the middle torch');
  yield* wait(c, 30);
  yield* down(c, 27);
  yield* go(c, 7);
  c.flag('e_at_8');
  yield* until(c, () => lit(c, 'torch_top'), 0, 1500, 'the top torch');
  yield* wait(c, 60);
  yield* go(c, 24);
}
function* fireEnding(c) {
  yield* waitFlag(c, 'pedestal_mid');
  yield* go(c, 27);
  yield* hopOnto(c, 30, 28.7);
  for (let i = 0; i < 6 && !lit(c, 'torch_mid'); i++) { yield* jump(c, 0); yield* wait(c, 4); }
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 19 * TILE && c.tx >= 31.6, IN_RIGHT, 120, 'the raised east end');
  yield* waitFlag(c, 'a_on_e');
  yield* go(c, 11);
  yield* hopOnto(c, 7, 8.7);
  for (let i = 0; i < 6 && !lit(c, 'torch_top'); i++) { yield* jump(c, 0); yield* wait(c, 4); }
  yield* down(c, 11);
  yield* go(c, 22);
}
function* airEnding(c) {
  yield* bound(c, 30);
  c.flag('a_vane');
  yield* until(c, () => lit(c, 'torch_mid'), 0, 6000, 'the middle torch');
  yield* bound(c, 19);
  yield* clearToFloor(c, -1);
  yield* go(c, 12);
  yield* waitFlag(c, 'e_at_8');
  yield* hopOnto(c, 7, 8.6);
  c.flag('a_on_e');
  yield* until(c, () => lit(c, 'torch_top'), 0, 1200, 'the top torch');
  yield* wait(c, 20);
  yield* down(c, 10);
  yield* go(c, 25);
}
function* waterEnding(c) {
  yield* until(c, () => lit(c, 'torch_top'), 0, 6000, 'the top torch');
  yield* bound(c, 19);
  yield* clearToFloor(c, 1);
  yield* go(c, 23);
}
/** Earth's mistake: the middle scale. He leaves it once Air holds the middle turbine. */
function* earthOnScale(c) {
  yield* until(c, () => open(c, 'hatch_top') && stoneOn(c, MID), 0, 900, 'the top hatch');
  yield* waitFlag(c, 'lights_down');
  yield* dropTo(c, 13);
  yield* go(c, 12);
  yield* jump(c, -1, { steerUntil: 10 }); // up the step onto the scale
  yield* go(c, 10, { noHop: true });
  c.flag('e_scale');
  yield* waitFlag(c, 'a_ready');
  yield* go(c, 13); // off the scale: the middle hatch closes, so Air can land on it
  c.flag('e_off');
  yield* waitFlag(c, 'a_vane');
  yield* bound(c, 15);
  yield* bound(c, 18); // down the middle hatch, which Air now holds
  yield* earthEnding(c);
}

const cases = {
  'the roster the plates suggest (Earth on the top plate, Air in the middle)': {
    earth: function* (c) {
      yield* go(c, 31); // the heavy plate in the top storey
      c.flag('e_top');
      yield* waitFlag(c, 'w_top');
      yield* go(c, 28); // off the plate: the top hatch closes so Water can walk over it to her seat
      yield* waitFlag(c, 'w_seat');
      yield* until(c, () => open(c, 'hatch_top'), 0, 300, 'the top hatch (Water holds it)');
      yield* bound(c, 19.6); // down both hatches: Air holds the middle one
      yield* earthEnding(c);
    },
    air: function* (c) {
      yield* waitFlag(c, 'lights_down');
      yield* jumpIn(c);
      yield* airEnding(c);
    },
    water: function* (c) {
      yield* waitFlag(c, 'e_top');
      yield* until(c, () => open(c, 'hatch_top') && stoneOn(c, MID), 0, 900, 'the top hatch');
      yield* dropTo(c, 24);
      c.flag('lights_down');
      yield* until(c, () => open(c, 'hatch_mid') && stoneOn(c, BOT), 0, 900, 'the middle hatch');
      yield* bound(c, 20);
      yield* clearToFloor(c, 1);
      yield* go(c, 27);
      yield* wait(c, 120); // nobody here can move the stone: stuck
      yield* toGale(c);
      c.flag('w_top');
      yield* until(c, () => c.ent('hatch_top').s.open === 0, 0, 300, 'the top hatch to close');
      yield* bound(c, 2);
      yield* go(c, 1);
      c.flag('w_seat');
      yield* waterEnding(c);
    },
    fire: function* (c) {
      yield* waitFlag(c, 'lights_down');
      yield* wait(c, 40);
      yield* dropTo(c, 23);
      yield* until(c, () => open(c, 'hatch_mid') && stoneOn(c, BOT), 0, 900, 'the middle hatch');
      yield* wait(c, 90);
      yield* bound(c, 20);
      yield* clearToFloor(c, -1);
      yield* go(c, 13);
      yield* fireEnding(c);
    },
  },
  'Earth on the scale while Water holds the top, Air at the bottom': {
    water: function* (c) {
      yield* bound(c, 2);
      yield* go(c, 1);
      yield* waterEnding(c);
    },
    air: function* (c) {
      yield* until(c, () => open(c, 'hatch_top') && stoneOn(c, MID), 0, 900, 'the top hatch');
      yield* dropTo(c, 24);
      c.flag('lights_down');
      yield* until(c, () => open(c, 'hatch_mid') && stoneOn(c, BOT), 0, 900, 'the middle hatch');
      yield* bound(c, 20);
      yield* clearToFloor(c, 1);
      yield* go(c, 27);
      yield* wait(c, 120); // stuck: nobody can move the stone
      yield* toGale(c);
      c.flag('a_ready');
      yield* until(c, () => c.has('e_off') && c.ent('hatch_mid').s.open === 0, 0, 600, 'the middle hatch to close');
      yield* dropTo(c, 26); // the top hatch is still held by Water
      yield* airEnding(c);
    },
    earth: earthOnScale,
    fire: function* (c) {
      yield* waitFlag(c, 'lights_down');
      yield* wait(c, 40);
      yield* dropTo(c, 23);
      yield* until(c, () => open(c, 'hatch_mid') && stoneOn(c, BOT) && c.has('e_scale'), 0, 900, 'the middle hatch');
      yield* wait(c, 90);
      yield* bound(c, 20);
      yield* clearToFloor(c, -1);
      yield* go(c, 13);
      yield* fireEnding(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  try {
    const trace = process.env.TRACE ? +process.env.TRACE : 0;
    const si = level.entities.findIndex((e) => e.id === 'stone');
    d.run(scripts, { maxTicks: 9000, onTick: (t) => {
      if (trace && t % trace === 0) console.log(t, d.state.players.map((p) => `${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join(' '), 'stone', (d.state.ents[si].x / TILE).toFixed(1), (d.state.ents[si].y / TILE).toFixed(1));
    } });
    const dead = d.state.players.filter((p) => p.dead).length;
    if (dead) throw new Error(`${dead} dead`);
    console.log(`ok   ${name}: won at tick ${d.state.tick}`);
  } catch (e) {
    failed++;
    console.log(`FAIL ${name}: ${e.message}`);
  }
}
process.exit(failed ? 1 : 0);
