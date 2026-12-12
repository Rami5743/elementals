// Recovery proofs for Ground Crew: `node levels/ground_crew/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, then the players put it right, and the level must still be
// won with nobody dying (the Director throws on a death and on a level not completed). Exits
// non-zero if any case fails.
//
// 1. The obvious plan: Earth ferries both partners over and holds his plate, and Fire flies Water
//    up the lava gale. Water lands in the gallery, where there is no way to the loft. She drops
//    down the gallery chute to the east bank, Fire ferries her back over the lava, and Earth throws
//    her up the mud gale from its east lip. Costs a round trip, never the level.
// 2. Earth steps off his plate while Fire is rising the first time: the wind dies, Fire drops back
//    into his own lava, Earth steps on again and Fire goes up again.
// 3. Water steps out of her pocket while Fire is carrying Earth up: the wind dies under them and
//    they fall back into the lava together, Earth still on Fire's head. She steps back in and the
//    wind lifts them again from where they landed.
// 4. Earth throws Fire up the mud gale instead of Water: Fire lands in the loft, where he can do
//    nothing (the pocket is Water's), drops down the loft chute, and the right order follows.
import fs from 'node:fs';
import { Director, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait } from '../../kit.mjs';
import { climbOnto, rideAlong } from '../_lib.mjs';
import { grounded, hopTheChute, inGallery, inHall, inLoft, on, rideThenStepOff, rideUpAndRight } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const ELS = ['fire', 'water', 'earth'];
const notes = {};
const earthX = (c) => (c.player('earth').x + 13) / TILE;

// ---- pieces of the intended solution ----

/** Stay in the lava gale's column, steering right only near its top, until standing in the gallery. */
function* holdThenLand(c, max, what) {
  for (let t = 0; t < max; t++) {
    if (inGallery(c.me)) return;
    yield c.me.y < 6.2 * TILE ? IN_RIGHT : 0;
  }
  throw new Error(`${c.me.element} never reached the gallery: ${what}`);
}

/** Fire: ferried over the still mud on Earth's head. */
function* fireFerried(c) {
  yield* until(c, () => c.has('earthAtWestLip'), 0, 600, 'Earth in the mud');
  yield* go(c, 4);
  yield* climbOnto(c, 'earth');
  c.flag('fireAboard');
  yield* rideThenStepOff(c, 'earth', () => earthX(c) > 14.3, IN_RIGHT, 'Fire off east');
  c.flag('fireOff');
}
/** Earth: ferry Fire over, then stand on the heavy plate. */
function* earthFerriesFire(c) {
  yield* go(c, 5);
  c.flag('earthAtWestLip');
  yield* until(c, () => c.has('fireAboard'), 0, 600, 'Fire aboard');
  yield* go(c, 14, { noHop: true });
  yield* until(c, () => c.has('fireOff'), 0, 600, 'Fire off');
}
/** Fire: fly up on Earth's wind, light the torch, come down the chute, walk back to the lava lip. */
function* fireTorchRound(c) {
  yield* go(c, 22);
  yield* until(c, () => on(c, 'lava_gale'), 0, 1200, 'the lava gale');
  yield* go(c, 26.5, { noHop: true });
  yield* holdThenLand(c, 900, 'Fire, on the first flight');
  yield* go(c, 31);
  c.flag('torch');
  yield* go(c, 38);
  yield* until(c, () => inHall(c.me), 0, 600, 'Fire down the chute');
  yield* until(c, () => !on(c, 'lava_gale'), 0, 1200, 'the lava gale to stop');
  yield* go(c, 22);
  c.flag('fireAtLip');
}
/** Water: climb onto Earth at a lip (`from` is the bank tile she climbs from), be thrown, take her pocket. */
function* waterThrown(c, from, sfx = '') {
  yield* until(c, () => c.has('earthAtMud' + sfx), 0, 3000, 'Earth at the mud');
  yield* go(c, from);
  yield* climbOnto(c, 'earth');
  c.flag('waterAboard' + sfx);
  yield* rideAlong(c, 'earth', () => !grounded(c.me) && c.me.y < 15 * TILE, 1800);
  yield* until(c, () => c.me.y < 5 * TILE, 0, 600, 'the mud gale to carry Water up');
  yield* rideUpAndRight(c, inLoft, 'Water into the loft');
  c.flag('waterUp' + sfx);
  yield* hopTheChute(c);
  yield* go(c, 17);
}
/** Earth: to a lip of the mud, wait for Water, wade into the gale, wait for her to be up. */
function* earthThrows(c, lip, sfx = '') {
  yield* go(c, lip, { noHop: true });
  c.flag('earthAtMud' + sfx);
  yield* until(c, () => c.has('waterAboard' + sfx), 0, 1800, 'Water aboard');
  yield* go(c, 9.5, { noHop: true });
  yield* until(c, () => c.has('waterUp' + sfx), 0, 1200, 'Water up');
}
/** Earth: to the lava lip, onto Fire, ride up, home. */
function* earthRidesFire(c) {
  yield* go(c, 21);
  yield* until(c, () => c.has('fireAtLip'), 0, 3000, 'Fire at the lava lip');
  yield* climbOnto(c, 'fire');
  c.flag('earthAboard');
  yield* rideThenStepOff(c, 'fire', () => inGallery(c.player('fire')), IN_RIGHT, 'Earth off Fire');
  yield* go(c, 35);
  c.flag('earthHome');
}
/** Fire: carry Earth up on Water's wind, home. */
function* fireCarries(c) {
  yield* until(c, () => c.has('earthAboard') && on(c, 'lava_gale'), 0, 3000, 'Earth aboard and the wind');
  yield* go(c, 26.5, { noHop: true });
  yield* holdThenLand(c, 900, 'Fire and Earth');
  c.flag('fireUp');
  yield* until(c, () => c.has('earthHome'), 0, 1200, 'Earth home');
  yield* go(c, 33);
}
/** Water: wait in her pocket until both are home, then go home. */
function* waterWaits(c) {
  yield* until(c, () => c.has('earthHome') && c.has('fireUp'), 0, 3000, 'Fire and Earth up');
  yield* go(c, 19);
}

const cases = [
  {
    name: 'Fire flies Water up the lava gale; she drops back down, is ferried over the lava and thrown',
    scripts: {
      earth: function* (c) {
        yield* earthFerriesFire(c);
        yield* go(c, 5, { noHop: true });                          // back for Water: ferry her too
        c.flag('earthBack');
        yield* until(c, () => c.has('waterAboard0'), 0, 600, 'Water aboard');
        yield* go(c, 14, { noHop: true });
        yield* until(c, () => c.has('waterOff0'), 0, 600, 'Water off');
        yield* go(c, 19);                                          // the heavy plate
        yield* until(c, () => c.has('torch'), 0, 3000, 'the torch');
        yield* earthThrows(c, 14, '1');                            // from the east lip this time
        yield* earthRidesFire(c);
      },
      fire: function* (c) {
        yield* fireFerried(c);
        yield* go(c, 22);
        c.flag('fireWaiting');
        yield* until(c, () => c.has('waterOnFire') && on(c, 'lava_gale'), 0, 3000, 'Water aboard and the wind');
        yield* go(c, 26.5, { noHop: true });
        yield* rideUpAndRight(c, inGallery, 'Fire and Water into the gallery');
        yield* until(c, () => c.has('waterOffGallery'), 0, 600, 'Water off');
        yield* go(c, 31);
        c.flag('torch');
        yield* until(c, () => c.has('waterDown'), 0, 1200, 'Water down the chute');
        yield* go(c, 38);
        yield* until(c, () => inHall(c.me), 0, 600, 'Fire down the chute');
        yield* until(c, () => !on(c, 'lava_gale'), 0, 1200, 'the lava gale to stop');
        yield* go(c, 31);                                          // the east lip of the lava
        c.flag('fireAtEastLip');
        yield* until(c, () => c.has('waterOnFire2'), 0, 600, 'Water aboard again');
        yield* go(c, 22, { noHop: true });                         // ferry her west over the lava
        yield* until(c, () => c.has('waterOff2'), 0, 600, 'Water off west');
        c.flag('fireAtLip');
        yield* fireCarries(c);
      },
      water: function* (c) {
        yield* until(c, () => c.has('earthBack'), 0, 1200, 'Earth back for her');
        yield* go(c, 4);
        yield* climbOnto(c, 'earth');
        c.flag('waterAboard0');
        yield* rideThenStepOff(c, 'earth', () => earthX(c) > 14.3, IN_RIGHT, 'Water off east');
        c.flag('waterOff0');
        yield* go(c, 21);
        yield* until(c, () => c.has('fireWaiting'), 0, 1200, 'Fire in the lava');
        yield* climbOnto(c, 'fire');
        c.flag('waterOnFire');
        yield* rideThenStepOff(c, 'fire', () => inGallery(c.player('fire')), IN_RIGHT, 'Water into the gallery');
        c.flag('waterOffGallery');
        notes.stuckInGallery = c.state.tick;
        yield* go(c, 38);                                          // no way to the loft: down the chute
        yield* until(c, () => inHall(c.me), 0, 600, 'Water down the chute');
        yield* go(c, 34);
        c.flag('waterDown');
        yield* until(c, () => c.has('fireAtEastLip'), 0, 1800, 'Fire at the east lip');
        yield* go(c, 32);
        yield* climbOnto(c, 'fire');
        c.flag('waterOnFire2');
        yield* rideThenStepOff(c, 'fire', () => (c.player('fire').x + 11) / TILE < 22.6, IN_LEFT, 'Water off west');
        c.flag('waterOff2');
        yield* waterThrown(c, 15, '1');
        yield* waterWaits(c);
      },
    },
    check: () => notes.stuckInGallery ? true : 'Water never reached the gallery',
  },
  {
    name: 'Earth steps off his plate while Fire is rising; Fire drops into the lava and goes again',
    scripts: {
      earth: function* (c) {
        yield* earthFerriesFire(c);
        yield* go(c, 19);
        yield* until(c, () => c.player('fire').y < 11 * TILE, 0, 1200, 'Fire half way up');
        yield* go(c, 17);                                          // too early
        yield* until(c, () => inHall(c.player('fire')), 0, 600, 'Fire to drop');
        notes.dropped = c.state.tick;
        yield* go(c, 19);
        yield* until(c, () => c.has('torch'), 0, 1800, 'the torch');
        yield* earthThrows(c, 5);
        yield* earthRidesFire(c);
      },
      fire: function* (c) {
        yield* fireFerried(c);
        yield* go(c, 22);
        yield* until(c, () => on(c, 'lava_gale'), 0, 1200, 'the lava gale');
        yield* go(c, 26.5, { noHop: true });
        yield* holdThenLand(c, 2400, 'Fire, at the second lift');
        yield* go(c, 31);
        c.flag('torch');
        yield* go(c, 38);
        yield* until(c, () => inHall(c.me), 0, 600, 'Fire down the chute');
        yield* until(c, () => !on(c, 'lava_gale'), 0, 1200, 'the lava gale to stop');
        yield* go(c, 22);
        c.flag('fireAtLip');
        yield* fireCarries(c);
      },
      water: function* (c) { yield* waterThrown(c, 4); yield* waterWaits(c); },
    },
    check: () => notes.dropped ? true : 'Fire never dropped',
  },
  {
    name: 'Water steps out of her pocket during the carry; Fire and Earth drop into the lava together',
    scripts: {
      earth: function* (c) {
        yield* earthFerriesFire(c);
        yield* go(c, 19);
        yield* until(c, () => c.has('torch'), 0, 1800, 'the torch');
        yield* earthThrows(c, 5);
        yield* go(c, 21);
        yield* until(c, () => c.has('fireAtLip'), 0, 3000, 'Fire at the lava lip');
        yield* climbOnto(c, 'fire');
        c.flag('earthAboard');
        yield* rideThenStepOff(c, 'fire', () => inGallery(c.player('fire')), IN_RIGHT, 'Earth off Fire');
        yield* go(c, 35);
        c.flag('earthHome');
      },
      fire: function* (c) {
        yield* fireFerried(c);
        yield* fireTorchRound(c);
        yield* until(c, () => c.has('earthAboard') && on(c, 'lava_gale'), 0, 3000, 'Earth aboard and the wind');
        yield* go(c, 26.5, { noHop: true });
        yield* holdThenLand(c, 2400, 'Fire and Earth, at the second lift');
        c.flag('fireUp');
        yield* until(c, () => c.has('earthHome'), 0, 1200, 'Earth home');
        yield* go(c, 33);
      },
      water: function* (c) {
        yield* waterThrown(c, 4);
        yield* until(c, () => c.player('fire').y < 11 * TILE && c.has('earthAboard'), 0, 3000, 'the carry half way');
        yield* go(c, 18.6);                                        // out of her pocket: the wind dies
        yield* until(c, () => inHall(c.player('fire')), 0, 600, 'Fire to land in the lava');
        const e = c.player('earth');
        if (e.y + 30 !== c.player('fire').y) throw new Error('Earth did not land on Fire');
        notes.fell = c.state.tick;
        yield* wait(c, 60);
        yield* go(c, 17);                                          // back in: the wind lifts them again
        yield* waterWaits(c);
      },
    },
    check: () => notes.fell ? true : 'they never fell',
  },
  {
    name: 'Earth throws Fire up the mud gale instead of Water; Fire drops down the loft chute',
    scripts: {
      earth: function* (c) {
        yield* earthFerriesFire(c);
        yield* go(c, 19);
        yield* until(c, () => c.has('torch'), 0, 1800, 'the torch');
        yield* go(c, 14, { noHop: true });                         // the east lip: Fire climbs on
        c.flag('earthAtEastLip');
        yield* until(c, () => c.has('fireAboard2'), 0, 1800, 'Fire aboard');
        yield* go(c, 9.5, { noHop: true });                        // and the gale takes him instead
        yield* until(c, () => c.has('fireInLoft'), 0, 1200, 'Fire up');
        yield* earthThrows(c, 5);
        yield* earthRidesFire(c);
      },
      fire: function* (c) {
        yield* fireFerried(c);
        yield* fireTorchRound(c);
        yield* go(c, 15);
        yield* until(c, () => c.has('earthAtEastLip'), 0, 1200, 'Earth at the east lip');
        yield* climbOnto(c, 'earth');
        c.flag('fireAboard2');
        yield* rideAlong(c, 'earth', () => !grounded(c.me) && c.me.y < 15 * TILE, 1800);
        yield* until(c, () => c.me.y < 5 * TILE, 0, 1200, 'the mud gale to carry Fire up');
        yield* rideUpAndRight(c, inLoft, 'Fire into the loft');
        notes.inLoft = c.state.tick;
        c.flag('fireInLoft');
        yield* go(c, 15);                                          // nothing for him here: down the chute
        yield* until(c, () => inHall(c.me), 0, 600, 'Fire down the loft chute');
        yield* go(c, 22);
        c.flag('fireAtLip');
        yield* fireCarries(c);
      },
      water: function* (c) { yield* waterThrown(c, 4); yield* waterWaits(c); },
    },
    check: () => notes.inLoft ? true : 'Fire never reached the loft',
  },
];

let failed = 0;
for (const k of cases) {
  for (const key of Object.keys(notes)) delete notes[key];
  const d = new Director(level, ELS);
  try {
    const dbg = process.env.DBG && k.name.startsWith(process.env.DBG);
    d.run(k.scripts, { maxTicks: 12000, onTick: dbg ? (t) => { if (t % 60 === 0) console.log(t, d.state.players.map((p) => `${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join(' '), [...d.flags].join(',')); } : undefined });
    const ok = k.check ? k.check() : true;
    if (ok !== true) throw new Error(ok);
    console.log(`ok   ${k.name} (won at ${(d.state.tick / 60).toFixed(1)} s)`);
  } catch (e) {
    failed++;
    console.log(`FAIL ${k.name}: ${e.message}`);
  }
}
process.exit(failed ? 1 : 0);
