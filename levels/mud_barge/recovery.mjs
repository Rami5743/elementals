// Recovery proofs for Mud Barge: `node levels/mud_barge/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it in place, and must still win with nobody
// dead. The stone can only be pushed away from Earth, so the danger in this level is a stone left
// where Earth can never get behind it. There is no such place: every canal end is a slope that the
// rolling stone runs back down, the tunnel can always be pushed through, and the open canals always
// leave room to hop over it. Exits non-zero if any case fails.
//
// 1. Earth forgets Fire and pushes the empty stone to the tunnel mouth. He cannot get past it there
//    (the tunnel's roof), so he takes it all the way round: through the tunnel, over it in canal B,
//    back west through the tunnel to the quay, over it again, and Fire boards; then on as usual.
// 2. Earth parks the stone on the berth from the west, the obvious side, and finds himself shut in
//    behind it. He pushes it on through the tunnel, hops over it in canal B and parks it from the east.
// 3. Earth shoves the empty stone hard into the east end of canal B. It climbs the slope, rolls back
//    when he lets go, and he hops over it as usual.
import fs from 'node:fs';
import { Director, IN_DOWN, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';
import {
  solutions, barge, onBarge, fireClimbsToTheWalkway, fireIsFerriedEast, fireGoesHome,
  earthIntoTheCanal, earthHoldsTheDais, earthFerriesEast, earthParksFromTheEast, earthGoesHome,
  earthFerriesToTheMouth,
} from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const N = solutions.sets[0].scripts;
const T = (x) => x * TILE;

const cases = {
  'Earth forgets Fire and takes the empty stone to the tunnel mouth': {
    fire: function* (c) {
      yield* go(c, 3.5);
      yield* jump(c, 1, { steerUntil: 5 });
      yield* go(c, 8.4);
      yield* waitFlag(c, 'r1-back');                            // only once the stone is under the quay again
      yield* until(c, () => onBarge(c), IN_DOWN, 120, 'drop onto the stone');
      c.flag('aboard');
      yield* fireClimbsToTheWalkway(c);
      yield* fireIsFerriedEast(c);
      yield* fireGoesHome(c);
    },
    earth: function* (c) {
      yield* earthIntoTheCanal(c);
      yield* go(c, 5.5);
      yield* until(c, () => barge(c).x >= T(12), IN_RIGHT, 900, 'the mistake: push the empty stone to the mouth');
      yield* until(c, () => barge(c).x >= T(23), IN_RIGHT, 1200, 'take it on through the tunnel');
      yield* jump(c, 1, { steerUntil: 24.6 });                  // over it in canal B
      yield* until(c, () => barge(c).x <= T(8.1), IN_LEFT, 2000, 'bring it back west to the quay');
      yield* jump(c, -1, { steerUntil: 6.4 });                  // over the empty stone, to its west side
      yield* until(c, () => c.me.grounded === 1, 0, 120, 'land');
      c.flag('r1-back');
      yield* waitFlag(c, 'aboard');
      yield* until(c, () => barge(c).x >= T(12), IN_RIGHT, 900, 'push Fire to the tunnel mouth');
      c.flag('at-mouth');
      yield* earthHoldsTheDais(c);
      yield* earthFerriesEast(c);
      yield* earthParksFromTheEast(c);
      yield* earthGoesHome(c);
    },
  },

  'Earth parks the stone on the berth from the west': {
    fire: N.fire,
    earth: function* (c) {
      yield* earthFerriesToTheMouth(c);
      yield* earthHoldsTheDais(c);
      yield* earthFerriesEast(c);
      yield* jump(c, 1, { steerUntil: 30.3 });
      yield* until(c, () => barge(c).x <= T(9.5), IN_LEFT, 2000, 'push the stone back to canal A');
      yield* go(c, 10.9);
      yield* jump(c, -1, { steerUntil: 8.6 });
      yield* until(c, () => c.ent('berth').s.on === 1, IN_RIGHT, 1200, 'the mistake: park it from the west');
      yield* wait(c, 60);                                        // ...and the stone is between him and home
      yield* until(c, () => barge(c).x >= T(23), IN_RIGHT, 1200, 'push it on through the tunnel');
      yield* jump(c, 1, { steerUntil: 24.6 });
      yield* earthParksFromTheEast(c);
      yield* earthGoesHome(c);
    },
  },

  'Earth shoves the empty stone into the east end of canal B': {
    fire: N.fire,
    earth: function* (c) {
      yield* earthFerriesToTheMouth(c);
      yield* earthHoldsTheDais(c);
      yield* earthFerriesEast(c);
      yield* until(c, () => c.tx >= 29.2, IN_RIGHT, 600, 'the mistake: shove it up the end slope');
      yield* until(c, () => c.tx <= 26.5, IN_LEFT, 300, 'back off');
      yield* wait(c, 90);                                        // it rolls back down into the canal
      yield* go(c, 26.8);
      yield* earthParksFromTheEast(c);
      yield* earthGoesHome(c);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'earth']);
  let err = null;
  const trace = process.env.TRACE && name.startsWith(process.env.TRACE) ? (t) => {
    if (t % 20) return;
    const e = (id) => d.state.ents[d.world.ents.findIndex((x) => x.id === id)];
    console.log(t, d.state.players.map((p) => `${p.element[0]} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join(' '),
      'stone', (e('barge').x / TILE).toFixed(1), (e('barge').y / TILE).toFixed(1));
  } : undefined;
  try { d.run(scripts, { maxTicks: 12000, onTick: trace }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s)`}`);
}
process.exit(failed ? 1 : 0);
