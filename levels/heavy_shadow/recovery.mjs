// Recovery proofs for Heavy Shadow: `node levels/heavy_shadow/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, then recovers from it without a restart, and must still win.
// Nobody can die here (the level has no liquid, and the pit's floor is safe, with a lift that
// loops back up to the hall), and the stone can never be lost: it rests on the keeper's grating,
// out of reach from the floor, and only leaves it on the head of somebody who jumped up through it
// from a partner's head; whoever wears it can put it back the same way, dropping through the
// grating from on top. Exits non-zero if any case fails.
//
// 1. Air flies off alone, and both runners set off under her: nothing heavy is in the sky, so the
//    spans never close and Fire and Water drop into the pit. They ride the pit's lift back up to
//    the hall, Air drops into the pit from the far bank and does the same, and the party flies again
//    with Earth on Air's head.
// 2. The stone flies (Air takes it off the keeper's grating from Fire's head) and Earth, stepping off
//    the end of the ledge onto the empty grating, keeps the near span instead. Fire and Water get over; Earth can't. Air carries the stone back
//    through the pit and drops it on the grating again, Fire and Water come back through the pit
//    for the lift, and Earth rides Air over.
// 3. Water sets off along the near span before Air has taken off: she runs off its end into the pit.
//    Fire gets over. Everybody comes back through the pit and they fly again.
import fs from 'node:fs';
import { Director, go, until, wait, waitFlag, TILE, IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN } from '../../kit.mjs';
import { climbAboard, hop } from '../_lib.mjs';
import { glideEast, boardUnderTheRoof, runTheShadow, ontoTheLift, hopTheShaft, airTakesTheStone, earthStepsOntoTheGrating } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const HALL = 13 * TILE, LEDGE = 3 * TILE, PIT = 20 * TILE;
const liftUp = (c) => c.ent('lift').s.y <= LEDGE + 0.5;
const liftDown = (c) => c.ent('lift').s.y >= HALL - 0.5;
const inPit = (c) => c.me.grounded === 1 && c.bottom === PIT;

/** From anywhere east, down into the pit (off the far bank's lip if need be). */
function* intoThePit(c) {
  yield* until(c, () => inPit(c), c.tx > 22 ? IN_LEFT : IN_RIGHT, 600, 'down into the pit');
  const spot = { fire: 17.5, water: 19.5, air: 26.5, earth: 23.5 }[c.me.element];
  yield* go(c, spot);                                            // somewhere to wait for a turn on the lift
}

/** From the pit floor: onto the pit's loop lift when it is down, up, and off it into the hall. */
function* outOfThePit(c) {
  yield* go(c, 17);
  yield* until(c, () => c.ent('ladder').s.y >= PIT - 0.5, 0, 900, 'the pit lift to come down');
  yield* until(c, () => c.me.x + 11 <= 15 * TILE + 20 && c.me.grounded === 1, IN_LEFT, 120, 'onto the pit lift');
  yield* until(c, () => c.bottom <= HALL + 0.5 && c.ent('ladder').s.y <= HALL + 0.5, 0, 600, 'the ride up');
  yield* until(c, () => c.tx < 14.6 && c.me.grounded === 1 && c.bottom === HALL, IN_LEFT, 120, 'off into the hall');
  yield* go(c, { water: 11, fire: 7, air: 5, earth: 6 }[c.me.element]);   // clear of the landing
}

/** Earth: up alone, the stone over the edge onto the keeper's grating. */
function* earthClears(c) {
  yield* ontoTheLift(c);
  c.flag('trip1');
  yield* until(c, () => liftUp(c), 0, 1200, 'the lift to the ledge');
  yield* until(c, () => c.ent('stone').s.y > 3 * TILE || c.tx > 11.62, IN_RIGHT, 600, 'the stone over the edge');
  c.flag('earthUp');
  yield* until(c, () => c.ent('keep').s.on === 1, 0, 200, 'the stone onto the keeper plate');
  c.flag('stoneKept');
}

/** A hand: on the lift plate for a trip, and off again once the rider is on the ledge. */
function* handTrip(c, plate, start, done) {
  yield* waitFlag(c, start);
  yield* go(c, plate);
  yield* waitFlag(c, done);
  yield* go(c, plate === 8 ? 7 : 11);
}

/** Air: onto the launch lift and up, then onto the ledge. */
function* airUp(c, trip, onLedge) {
  yield* until(c, () => liftDown(c), 0, 1200, 'the lift down');
  yield* go(c, 2.6);
  yield* ontoTheLift(c);
  c.flag(trip);
  yield* until(c, () => liftUp(c), 0, 1200, 'the lift to the ledge');
  yield* go(c, 4.2);
  c.flag(onLedge);
}

/** The flight with Earth aboard, landing on the far bank, then home. */
function* airFliesEarth(c, go_) {
  yield* waitFlag(c, 'earthBack');
  yield* waitFlag(c, go_);
  yield* glideEast(c);
  c.flag('landed');
  yield* waitFlag(c, 'earthDown');
  yield* go(c, 32);
}
function* earthRidesHome(c) {
  yield* waitFlag(c, 'landed');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === HALL, IN_JUMP | IN_RIGHT, 120, 'off Air’s head');
  c.flag('earthDown');
  yield* go(c, 34);
}

/** Fire and Water on the near span, Water at its end, Fire behind her: then flag `go_`. */
function* toTheNearSpan(c, go_) {
  yield* go(c, 14);
  yield* hopTheShaft(c);
  if (c.me.element === 'water') {
    yield* go(c, 23);
    yield* until(c, () => c.player('fire').x / TILE > 20, 0, 900, 'fire behind her');
    c.flag(go_);
  } else yield* go(c, 21);
}

const cases = {
  'Air flies alone and both runners go under her': {
    earth: function* (c) {
      yield* earthClears(c);
      yield* until(c, () => c.me.grounded === 1 && c.bottom === HALL, IN_RIGHT, 300, 'down off the ledge');
      yield* go(c, 6);
      yield* waitFlag(c, 'airWaits');
      yield* climbAboard(c, 'air');
      c.flag('earthOn');
      yield* waitFlag(c, 'airBack');
      c.flag('earthBack');
      yield* earthRidesHome(c);
    },
    air: function* (c) {
      yield* waitFlag(c, 'earthUp');
      yield* airUp(c, 'trip2', 'onLedge');
      yield* waitFlag(c, 'ready1');
      yield* glideEast(c);                                       // the mistake: nothing on her head
      if (c.ent('span1').s.open < 96) throw new Error('the mistake did not happen: the spans closed');
      yield* intoThePit(c);
      yield* waitFlag(c, 'waterOut');
      yield* outOfThePit(c);
      c.flag('airWaits');
      yield* waitFlag(c, 'earthOn');                             // this time with Earth on her head
      yield* airUp(c, 'trip3', 'airBack');
      yield* airFliesEarth(c, 'ready2');
    },
    fire: function* (c) {
      yield* handTrip(c, 8, 'trip1', 'earthUp');
      yield* handTrip(c, 8, 'trip2', 'onLedge');
      yield* toTheNearSpan(c, 'ready1');
      yield* until(c, () => c.player('air').x / TILE > 12.5, 0, 1200, 'Air to take off');
      yield* until(c, () => inPit(c), IN_RIGHT, 400, 'the fall');
      yield* outOfThePit(c);
      c.flag('fireOut');
      yield* handTrip(c, 8, 'trip3', 'airBack');
      yield* toTheNearSpan(c, 'ready2');
      yield* runTheShadow(c, 36);
    },
    water: function* (c) {
      yield* handTrip(c, 10, 'trip1', 'earthUp');
      yield* handTrip(c, 10, 'trip2', 'onLedge');
      yield* toTheNearSpan(c, 'ready1');
      yield* until(c, () => c.player('air').x / TILE > 12.5, 0, 1200, 'Air to take off');
      yield* until(c, () => inPit(c), IN_RIGHT, 400, 'the fall');
      yield* waitFlag(c, 'fireOut');
      yield* outOfThePit(c);
      c.flag('waterOut');
      yield* handTrip(c, 10, 'trip3', 'airBack');
      yield* toTheNearSpan(c, 'ready2');
      yield* runTheShadow(c, 38);
    },
  },

  'The stone flies and Earth keeps the near span': {
    earth: function* (c) {
      yield* earthClears(c);
      yield* waitFlag(c, 'airHasTheStone');
      yield* earthStepsOntoTheGrating(c);                        // the mistake: Earth keeps the near span
      c.flag('earthKeeps');
      yield* until(c, () => c.has('fireAcross') && c.has('waterAcross'), 0, 3000, 'the runners across');
      // stranded: he gets down off the grating so the stone can come back to it
      yield* until(c, () => c.me.grounded === 1 && c.bottom === HALL, IN_RIGHT, 200, 'down off the grating');
      yield* go(c, 6);
      c.flag('earthDownWest');
      yield* waitFlag(c, 'stoneBack');
      yield* waitFlag(c, 'airWaits');
      yield* climbAboard(c, 'air');
      c.flag('earthOn');
      yield* waitFlag(c, 'onLedge2');
      c.flag('earthBack');
      yield* earthRidesHome(c);
    },
    air: function* (c) {
      yield* waitFlag(c, 'stoneKept');
      yield* airTakesTheStone(c, 'fire');                        // the stone off the keeper's grating
      c.flag('airHasTheStone');
      yield* waitFlag(c, 'earthKeeps');
      yield* airUp(c, 'trip2', 'onLedge');
      yield* waitFlag(c, 'ready1');
      yield* glideEast(c);
      // the stone is over the far bank and Earth on the near one: back through the pit with it
      yield* intoThePit(c);
      yield* waitFlag(c, 'waterOut');
      yield* outOfThePit(c);
      yield* waitFlag(c, 'earthDownWest');
      // up from Fire's head onto the keeper's grating, and down through it, leaving the stone
      yield* waitFlag(c, 'fireUnder2');
      yield* go(c, 14.5);
      yield* climbAboard(c, 'fire');
      c.flag('airOnFire2');
      yield* waitFlag(c, 'fireCarried2');
      yield* until(c, () => c.me.grounded === 1 && c.bottom === 9 * TILE, IN_JUMP, 120, 'up onto the grating');
      yield* until(c, () => c.bottom > 9 * TILE + 8, IN_DOWN, 60, 'down through it, leaving the stone');
      yield* until(c, () => c.me.grounded === 1 && c.bottom === HALL, IN_LEFT, 200, 'back on the floor');
      if (c.ent('keep').s.on !== 1) throw new Error('the stone is not back on the keeper plate');
      c.flag('stoneBack');
      yield* go(c, 4.4);
      c.flag('airWaits');
      yield* waitFlag(c, 'earthOn');
      yield* go(c, 2.6);
      yield* ontoTheLift(c);
      c.flag('trip3');
      yield* until(c, () => liftUp(c), 0, 1200, 'the lift to the ledge');
      yield* go(c, 4.2);
      c.flag('onLedge2');
      yield* airFliesEarth(c, 'ready2');
    },
    fire: function* (c) {
      yield* handTrip(c, 8, 'trip1', 'earthUp');
      yield* waitFlag(c, 'stoneKept');
      yield* go(c, 13);                                          // Air's step up to the grating
      c.flag('fireUnder');
      yield* waitFlag(c, 'airOnfire');
      yield* go(c, 12);
      c.flag('fireCarried');
      yield* waitFlag(c, 'airHasTheStone');
      yield* handTrip(c, 8, 'trip2', 'onLedge');
      yield* toTheNearSpan(c, 'ready1');
      yield* runTheShadow(c, 36);
      yield* intoThePit(c);                                      // back for the lift
      yield* outOfThePit(c);
      c.flag('fireOut');
      yield* waitFlag(c, 'earthDownWest');
      yield* go(c, 13);                                          // Air's step again, to put the stone back
      c.flag('fireUnder2');
      yield* waitFlag(c, 'airOnFire2');
      yield* go(c, 12);
      c.flag('fireCarried2');
      yield* waitFlag(c, 'stoneBack');
      yield* handTrip(c, 8, 'trip3', 'onLedge2');
      yield* toTheNearSpan(c, 'ready2');
      yield* runTheShadow(c, 36);
    },
    water: function* (c) {
      yield* handTrip(c, 10, 'trip1', 'earthUp');
      yield* handTrip(c, 10, 'trip2', 'onLedge');
      yield* toTheNearSpan(c, 'ready1');
      yield* runTheShadow(c, 38);
      yield* intoThePit(c);
      yield* waitFlag(c, 'fireOut');
      yield* outOfThePit(c);
      c.flag('waterOut');
      yield* handTrip(c, 10, 'trip3', 'onLedge2');
      yield* toTheNearSpan(c, 'ready2');
      yield* runTheShadow(c, 38);
    },
  },

  'Water sets off before Air has taken off': {
    earth: function* (c) {
      yield* earthClears(c);
      yield* go(c, 6);
      yield* waitFlag(c, 'onLedge');
      yield* boardUnderTheRoof(c);
      c.flag('earthBack');
      yield* waitFlag(c, 'landed1');
      yield* until(c, () => c.me.grounded === 1 && c.bottom === HALL, IN_JUMP | IN_RIGHT, 120, 'off Air’s head');
      yield* intoThePit(c);                                      // back for another flight
      yield* waitFlag(c, 'airOut');
      yield* outOfThePit(c);
      yield* go(c, 6);
      c.flag('earthWest');
      yield* waitFlag(c, 'airWaits');
      yield* climbAboard(c, 'air');
      c.flag('earthOn');
      yield* waitFlag(c, 'onLedge2');
      c.flag('earthBack2');
      yield* waitFlag(c, 'landed');
      yield* until(c, () => c.me.grounded === 1 && c.bottom === HALL, IN_JUMP | IN_RIGHT, 120, 'off Air’s head');
      c.flag('earthDown');
      yield* go(c, 34);
    },
    air: function* (c) {
      yield* waitFlag(c, 'earthUp');
      yield* airUp(c, 'trip2', 'onLedge');
      yield* waitFlag(c, 'earthBack');
      yield* waitFlag(c, 'ready1');
      yield* glideEast(c);
      c.flag('landed1');
      yield* wait(c, 30);
      yield* intoThePit(c);
      yield* waitFlag(c, 'waterOut');
      yield* outOfThePit(c);
      c.flag('airOut');
      yield* waitFlag(c, 'earthWest');
      yield* go(c, 4.4);
      c.flag('airWaits');
      yield* waitFlag(c, 'earthOn');
      yield* go(c, 2.6);
      yield* ontoTheLift(c);
      c.flag('trip3');
      yield* until(c, () => liftUp(c), 0, 1200, 'the lift to the ledge');
      yield* go(c, 4.2);
      c.flag('onLedge2');
      yield* waitFlag(c, 'ready2');
      yield* glideEast(c);
      c.flag('landed');
      yield* waitFlag(c, 'earthDown');
      yield* go(c, 32);
    },
    fire: function* (c) {
      yield* handTrip(c, 8, 'trip1', 'earthUp');
      yield* handTrip(c, 8, 'trip2', 'onLedge');
      yield* toTheNearSpan(c, 'ready1');
      yield* runTheShadow(c, 36);                                // Fire gets over
      yield* intoThePit(c);                                      // ...and has to come back for the lift
      yield* outOfThePit(c);
      c.flag('fireOut');
      yield* handTrip(c, 8, 'trip3', 'onLedge2');
      yield* toTheNearSpan(c, 'ready2');
      yield* runTheShadow(c, 36);
    },
    water: function* (c) {
      yield* handTrip(c, 10, 'trip1', 'earthUp');
      yield* handTrip(c, 10, 'trip2', 'onLedge');
      yield* waitFlag(c, 'earthBack');
      yield* go(c, 14);
      yield* hopTheShaft(c);
      yield* go(c, 21);
      c.flag('ready1');
      yield* until(c, () => inPit(c), IN_RIGHT, 300, 'the mistake: off the end of the near span');
      yield* waitFlag(c, 'fireOut');
      yield* outOfThePit(c);
      c.flag('waterOut');
      yield* handTrip(c, 10, 'trip3', 'onLedge2');
      yield* toTheNearSpan(c, 'ready2');
      yield* runTheShadow(c, 38);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(cases)) {
  const d = new Director(level, ['fire', 'water', 'earth', 'air']);
  let err = null;
  try { d.run(scripts, { maxTicks: 15000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && d.state.deaths) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s), no deaths`}`);
}
process.exit(failed ? 1 : 0);
