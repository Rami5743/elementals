// Recovery proofs for Kite Bridge: `node levels/kite_bridge/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, then carries on with the plan, and must still win with no
// deaths. Exits non-zero if any fails.
//
// 1. Fire leaves his seat before Water has taken over the wind. The breeze stops, the kite drops,
//    the bridge goes out, and Fire walks into the pit. He climbs the grating ladder back into the
//    near hall, sits down again, Air rides up again and the plan goes on.
// 2. Earth pushes the stone into the crawl before the ice column is melted. The stone stops against
//    the ice; Fire melts the column from the shelf (he never needs the crawl), and Earth pushes on.
// 3. Water slides off the wind tile while Fire is still crossing. The kite drops under Fire, the
//    bridge goes out and he falls into the pit; he climbs back and sits down, Water sits back on
//    both tiles, and he crosses again.
// 4. Earth shoves the stone onto the pool before Water has frozen it. It floats on the first water
//    tile; once Water sits on her pad it stands on ice and Earth pushes it on from the landing.
// 5. Earth gets east of the stone and shoves it back west. It stalls at the foot of the slope down
//    from the tunnel (a step there would have trapped it for good); Earth hops back over it onto the
//    slope and pushes it east.
import fs from 'node:fs';
import { Director, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait } from '../../kit.mjs';
import { solutions, parts } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const set = solutions.sets[0];
const { fire, water, earth, air, bridgeUp, waterSeated, fireSeated, keel, on, iceGone, onShelf, tileX, landingToShelf, overTheIce, P, FOREVER } = parts;
const notes = {};
const inPit = (c) => c.bottom >= 18 * TILE - 2 && c.me.grounded === 1;

// From the pit floor: west to the ladder, up its three gratings, back into the lava seat.
function* pitToSeat(c) {
  yield* go(c, 16.5);
  yield* go(c, 16);
  for (const row of [16, 14, 12]) {
    yield* jump(c, 0);
    if (c.bottom > row * TILE + 2) throw new Error(`fire missed the grating at row ${row}`);
  }
  yield* go(c, 1);
}

// Fire's own plan from the moment he leaves the seat, with a fall into the pit allowed for.
function* fireCrossing(c) {
  yield* jump(c, 1, { hold: 14, steerUntil: 3 });
  yield* until(c, () => bridgeUp(c), 0, FOREVER, 'the bridge');
  yield* landingToShelf(c);
  yield* go(c, 28);
  yield* until(c, () => iceGone(c), IN_RIGHT, 600, 'the ice column to melt');
  yield* until(c, () => !onShelf(P(c, 'earth')) && tileX(P(c, 'earth')) < 29.2, 0, FOREVER, 'Earth down in the crawl');
  yield* jump(c, 1, { hold: 20, steerUntil: 30 });
  yield* go(c, 32);
}
// Walks east until he is on the far side of the bridge or has fallen into the pit.
function* fireTriesToCross(c) {
  yield* jump(c, 1, { hold: 14, steerUntil: 3 });
  yield* go(c, 14); // hops anyone still waiting in the hall
  yield* until(c, () => inPit(c) || c.tx >= 22.5, IN_RIGHT, 900, 'the far side or the pit');
}

const cases = [
  {
    name: 'Fire leaves his seat before Water takes over; he falls into the pit and climbs back',
    scripts: {
      air,
      earth,
      fire: function* (c) {
        yield* go(c, 1);
        yield* until(c, () => on(c, 'scale'), 0, FOREVER, 'Earth on the scale');
        yield* fireTriesToCross(c);
        notes.fell = inPit(c) ? c.state.tick : 0;
        yield* pitToSeat(c);
        notes.backInSeat = c.state.tick;
        yield* until(c, () => waterSeated(c), 0, FOREVER, 'Water to take over the wind');
        yield* fireCrossing(c);
      },
      water: function* (c) {
        yield* until(c, () => notes.backInSeat > 0 && bridgeUp(c) && on(c, 'scale'), 0, FOREVER, 'Fire back in his seat');
        yield* landingToShelf(c);
        yield* overTheIce(c);
        yield* go(c, 36.5);
        yield* until(c, () => keel(c), 0, FOREVER, 'the stone in the keel');
        yield* go(c, 36.9);
        yield* until(c, () => onShelf(P(c, 'air')) && tileX(P(c, 'air')) > 29, 0, FOREVER, 'Air on the shelf');
        yield* jump(c, -1, { hold: 14, steerUntil: 34.5 });
        yield* go(c, 33);
      },
    },
    check: () => (notes.fell && notes.backInSeat) ? true : 'Fire never fell into the pit',
  },
  {
    name: 'Earth pushes the stone before the ice column is gone; it waits against the ice',
    scripts: {
      air, fire, water,
      earth: function* (c) {
        yield* until(c, () => bridgeUp(c), 0, FOREVER, 'the bridge');
        yield* go(c, 23);
        yield* jump(c, 1, { hold: 20, steerUntil: 25 });
        yield* upToShelfAgain(c);
        yield* overTheIce(c);
        yield* go(c, 34);
        yield* until(c, () => waterSeated(c), 0, FOREVER, 'Water seated');
        yield* go(c, 30.5);
        yield* jump(c, -1, { hold: 20, steerUntil: 28 }); // back over the ice column
        yield* go(c, 26);
        yield* until(c, () => c.tx <= 25.4, IN_LEFT, 120, 'off the shelf');
        yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
        yield* jump(c, -1, { hold: 20, steerUntil: 23 });
        yield* go(c, 23);
        yield* until(c, () => c.ent('stone').s.x >= 27.9 * TILE, IN_RIGHT, 900, 'the stone against the ice');
        notes.wedged = iceGone(c) ? 0 : c.state.tick;
        yield* until(c, () => keel(c) || c.tx >= 29.6, IN_RIGHT, 2400, 'pushing the stone on once the ice melts');
        yield* until(c, () => keel(c), 0, 300, 'the stone to settle');
        yield* go(c, 29);
        yield* jump(c, 1, { hold: 30, steerUntil: 31 });
        yield* go(c, 31);
      },
    },
    check: () => notes.wedged ? true : 'the stone never waited against the ice',
  },
  {
    name: 'Water lets the kite down while Fire is crossing; he falls, climbs back, crosses again',
    scripts: {
      air, earth,
      fire: function* (c) {
        yield* go(c, 1);
        yield* until(c, () => waterSeated(c), 0, FOREVER, 'Water to take over the wind');
        yield* fireTriesToCross(c);
        notes.fell = inPit(c) ? c.state.tick : 0;
        if (notes.fell) {
          yield* pitToSeat(c);
          notes.backInSeat = c.state.tick;
          yield* until(c, () => on(c, 'waterSeat'), 0, FOREVER, 'Water back on the wind tile');
        }
        yield* fireCrossing(c);
      },
      water: function* (c) {
        yield* until(c, () => bridgeUp(c) && on(c, 'scale'), 0, FOREVER, 'the bridge and the seat door');
        yield* landingToShelf(c);
        yield* overTheIce(c);
        yield* go(c, 36.5);
        yield* until(c, () => !fireSeated(c), 0, FOREVER, 'Fire to leave his seat');
        yield* go(c, 36.9); // too soon: the wind drops under Fire
        notes.slid = c.state.tick;
        yield* until(c, () => notes.backInSeat > 0, 0, FOREVER, 'Fire back in his seat');
        yield* go(c, 36.5);
        yield* until(c, () => keel(c), 0, FOREVER, 'the stone in the keel');
        yield* go(c, 36.9);
        yield* until(c, () => onShelf(P(c, 'air')) && tileX(P(c, 'air')) > 29, 0, FOREVER, 'Air on the shelf');
        yield* jump(c, -1, { hold: 14, steerUntil: 34.5 });
        yield* go(c, 33);
      },
    },
    check: () => (notes.slid && notes.fell && notes.backInSeat) ? true : 'the kite never dropped under Fire',
  },
  {
    name: 'Earth shoves the stone onto the pool before it is frozen; it floats until Water freezes it',
    scripts: {
      air, water,
      fire: function* (c) {
        yield* go(c, 6);
        yield* jump(c, 0);
        yield* go(c, 1);
        yield* until(c, () => waterSeated(c), 0, FOREVER, 'Water to take over the wind');
        yield* jump(c, 1, { hold: 14, steerUntil: 3 });
        yield* until(c, () => bridgeUp(c), 0, FOREVER, 'the bridge');
        yield* landingToShelf(c);
        yield* go(c, 28);
        yield* until(c, () => iceGone(c), IN_RIGHT, 600, 'the ice column to melt');
        yield* jump(c, 1, { hold: 20, steerUntil: 30 });
        yield* go(c, 32);
      },
      earth: function* (c) {
        yield* until(c, () => bridgeUp(c), 0, FOREVER, 'the bridge');
        yield* go(c, 23);
        yield* until(c, () => c.tx >= 25.58, IN_RIGHT, 600, 'the stone onto the pool');
        notes.floating = !on(c, 'pool') && c.ent('stone').s.x >= 25.98 * TILE ? c.state.tick : 0;
        yield* go(c, 25);
        yield* parts.upToShelf(c, 26.5);
        yield* overTheIce(c);
        yield* go(c, 34);
        yield* until(c, () => waterSeated(c) && iceGone(c) && P(c, 'fire').inDoor === 1, 0, FOREVER, 'Water seated, the ice gone, Fire home');
        yield* go(c, 30.6);
        yield* jump(c, -1, { hold: 20, steerUntil: 28 }); // back over the hole the ice left
        yield* go(c, 26);
        yield* until(c, () => c.tx <= 25.4, IN_LEFT, 120, 'off the shelf, west of the floating stone');
        yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
        yield* until(c, () => keel(c) || c.tx >= 29.6, IN_RIGHT, 900, 'pushing the stone over the ice into the keel');
        notes.sx = +(c.ent('stone').s.x / TILE).toFixed(2); notes.sy = +(c.ent('stone').s.y / TILE).toFixed(2); notes.ex = +c.tx.toFixed(2);
        yield* until(c, () => keel(c), 0, 300, 'the stone to settle');
        yield* go(c, 29);
        yield* jump(c, 1, { hold: 30, steerUntil: 31 });
        yield* go(c, 31);
      },
    },
    check: () => notes.floating ? true : 'the stone never floated',
  },
  {
    name: 'Earth gets east of the stone and shoves it back west; it stalls at the foot of the slope',
    scripts: {
      air, fire, water,
      earth: function* (c) {
        yield* until(c, () => bridgeUp(c), 0, FOREVER, 'the bridge');
        yield* go(c, 23);
        yield* jump(c, 1, { hold: 20, steerUntil: 25.6 }); // over the stone
        yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
        yield* wait(c, 150, IN_LEFT); // shoving west
        notes.stoneX = +(c.ent('stone').s.x / TILE).toFixed(2);
        notes.atFoot = c.ent('stone').s.x >= 23.9 * TILE && c.ent('stone').s.y >= 12 * TILE ? c.state.tick : 0;
        yield* jump(c, -1, { hold: 20, steerUntil: 23 }); // back over it, onto the slope
        yield* earth(c); // and on with the plan
      },
    },
    check: () => notes.atFoot ? true : 'the stone did not stall at the foot of the slope',
  },
];

function* upToShelfAgain(c) { yield* parts.upToShelf(c, 26.5); }

let bad = 0;
for (const k of cases) {
  for (const key of Object.keys(notes)) delete notes[key];
  const d = new Director(level, set.elements);
  let err = null;
  try { d.run(k.scripts, { maxTicks: 12000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths) err = `deaths: ${d.state.deaths}`;
  if (!err && k.check) { const v = k.check(d); if (v !== true) err = v; }
  if (err) bad++;
  console.log(`${err ? '✗' : '✓'} ${k.name}: ${err ?? `won at ${(d.state.tick / 60).toFixed(1)} s`}  ${JSON.stringify(notes)}`);
}
process.exit(bad ? 1 : 0);
