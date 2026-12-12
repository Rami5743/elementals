// Recovery proofs for Borrowed Wind: `node levels/borrowed_wind/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, then the players put it right, and the level must still be
// won with nobody dying (the Director throws on a death and on a level not completed). Exits
// non-zero if any case fails.
//
// 1. Too slow on the round trip: Air dawdles after winding the turbine, the borrowed wind dies
//    with her and Earth over the chasm, and both drop to its floor. They climb the west stairs,
//    Earth takes his plate again, and the whole round goes again. Costs a round, never the level.
// 2. Earth lets go of his plate while Fire is still over the chasm: Fire drops to the floor,
//    climbs out, Earth steps back on, and Fire crosses again.
// 3. Fire steps off the hold while Air is in the nook: the inner door shuts and Air is shut in
//    with the turbine. Fire steps back on, Air touches the turbine again and comes out.
// 4. Earth climbs on Air beside his plate before anyone has wound the turbine (the first plan
//    everyone tries): the wind dies under them, they drop into the chasm and climb out.
// 5. After the carry, Air flies back west and the wind dies behind her: Air is stranded on the
//    west bank and Earth on the east. Earth jumps into the chasm, walks back up the west stairs
//    and makes the wind again: nothing is ever stranded for good.
import fs from 'node:fs';
import { Director, IN_LEFT, IN_RIGHT, TILE, climbOnto, go, until, wait } from '../../kit.mjs';
import { climbWest } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const ELS = ['fire', 'earth', 'air'];
const X = (p) => (p.x + 11) / TILE;
const on = (c, id) => c.ent(id).s.on === 1;
const grounded = (p) => p.grounded === 1;
const inChasm = (p) => p.y > 15.2 * TILE;
const east = (p) => X(p) > 26.8 && !inChasm(p);
const notes = {};

/** Cross east on whatever wind is blowing (hopping Earth on the plate first). */
function* crossEast(c, what) {
  yield* until(c, () => on(c, 'gale'), 0, 3000, `the gale for ${what}`);
  yield* go(c, 10.4);
  yield* until(c, () => grounded(c.me) && X(c.me) > 27.3, IN_RIGHT, 900, what);
}

/** Air at the nook: wait for both doors, touch the turbine, come out, fly back west, land. */
function* airRound(c, sfx, dawdle = 0) {
  yield* go(c, 32);
  c.flag('airAtDoor' + sfx);
  yield* until(c, () => c.ent('door_out').s.open >= 90 && c.ent('door_in').s.open >= 90, 0, 3000, 'both nook doors');
  yield* go(c, 37);
  yield* go(c, 32.5);
  c.flag('airOut' + sfx);
  yield* wait(c, dawdle);
  yield* go(c, 27.3);
  yield* until(c, () => X(c.me) < 10.35, IN_LEFT, 900, 'Air back over the west bank');
  yield* until(c, () => grounded(c.me) && c.me.y > 13 * TILE, 0, 300, 'Air to land beside the plate');
  c.flag('airBack' + sfx);
}

/** Air carries Earth east; returns true on landing east, false on dropping into the chasm. */
function* carry(c, stopAt = 27.6) {
  for (let t = 0; t < 900; t++) {
    if (grounded(c.me) && east(c.me)) return true;
    if (grounded(c.me) && inChasm(c.me)) return false;
    yield X(c.me) < stopAt ? IN_RIGHT : 0;
  }
  throw new Error('the carry never ended');
}

/** Fire: hold the inner door for round `sfx` until Air is out, then home. */
function* fireHolds(c, sfx) {
  yield* go(c, 29);
  c.flag('fireHolds' + sfx);
  yield* until(c, () => c.has('airOut' + sfx), 0, 3000, 'Air out of the nook');
  yield* go(c, 30);
}

/** Earth: from his plate, let go once Fire holds and Air waits at the door, then ride Air over. */
function* earthRound(c, sfx) {
  yield* go(c, 9);
  c.flag('earthOnPlate' + sfx);
  yield* until(c, () => c.has('fireHolds' + sfx) && c.has('airAtDoor' + sfx), 0, 3000, 'Fire and Air ready');
  yield* go(c, 7.6);
  yield* until(c, () => c.has('airBack' + sfx), 0, 3000, 'Air back');
  yield* climbOnto(c, 'air');
  c.flag('aboard' + sfx);
}

/** Earth rides; if they drop, climb out and return true (a retry is needed). */
function* earthRides(c, sfx, home = 28) {
  for (let t = 0; t < 900; t++) {
    const a = c.player('air');
    if (grounded(a) && east(a) && grounded(c.me)) { if (home) yield* go(c, home); return false; }
    if (grounded(c.me) && inChasm(c.me)) { notes['fell' + sfx] = c.state.tick; yield* climbWest(c); return true; }
    yield 0;
  }
  throw new Error('Earth never got anywhere');
}

const cases = [
  {
    name: 'Air dawdles after winding the turbine; the wind dies over the chasm and they go again',
    scripts: {
      earth: function* (c) {
        yield* earthRound(c, '1');
        if (!(yield* earthRides(c, '1'))) throw new Error('they made it: the dawdle was not too long');
        yield* earthRound(c, '2');
        if (yield* earthRides(c, '2')) throw new Error('second try failed too');
      },
      fire: function* (c) {
        yield* until(c, () => c.has('airOver1'), 0, 900, 'Air ahead');
        yield* crossEast(c, 'Fire across');
        yield* fireHolds(c, '1');
        yield* until(c, () => c.has('earthOnPlate2'), 0, 3000, 'the second round');
        yield* fireHolds(c, '2');
      },
      air: function* (c) {
        yield* crossEast(c, 'Air across');
        c.flag('airOver1');
        yield* airRound(c, '1', 330);
        yield* until(c, () => c.has('aboard1'), 0, 600, 'Earth aboard');
        if (yield* carry(c)) throw new Error('landed anyway');
        yield* climbWest(c);
        yield* crossEast(c, 'Air across again');
        yield* airRound(c, '2');
        yield* until(c, () => c.has('aboard2'), 0, 600, 'Earth aboard again');
        if (!(yield* carry(c))) throw new Error('second carry dropped');
        yield* until(c, () => X(c.player('earth')) > 27.9 && grounded(c.player('earth')), 0, 300, 'Earth off');
        yield* go(c, 27);
      },
    },
    check: () => notes.fell1 ? true : 'they never fell',
  },
  {
    name: 'Earth lets go while Fire is over the chasm; Fire climbs out and crosses again',
    scripts: {
      earth: function* (c) {
        yield* go(c, 9);
        yield* until(c, () => X(c.player('fire')) > 15 && X(c.player('fire')) < 22, 0, 1500, 'Fire mid-chasm');
        yield* go(c, 7.6);                                    // too early
        yield* until(c, () => inChasm(c.player('fire')) && grounded(c.player('fire')), 0, 600, 'Fire to drop');
        notes.fireFell = c.state.tick;
        yield* until(c, () => X(c.player('fire')) < 10.6 && !inChasm(c.player('fire')), 0, 900, 'Fire out');
        yield* earthRound(c, '');
        yield* earthRides(c, '');
      },
      fire: function* (c) {
        yield* until(c, () => c.has('airOver'), 0, 900, 'Air ahead');
        yield* go(c, 10.4);
        for (let t = 0; t < 900 && !(grounded(c.me) && (inChasm(c.me) || X(c.me) > 27.3)); t++) yield IN_RIGHT;
        if (inChasm(c.me)) yield* climbWest(c);
        yield* crossEast(c, 'Fire across again');
        yield* fireHolds(c, '');
      },
      air: function* (c) {
        yield* crossEast(c, 'Air across');
        c.flag('airOver');
        yield* airRound(c, '');
        yield* until(c, () => c.has('aboard'), 0, 600, 'Earth aboard');
        if (!(yield* carry(c))) throw new Error('carry dropped');
        yield* until(c, () => X(c.player('earth')) > 27.9 && grounded(c.player('earth')), 0, 300, 'Earth off');
        yield* go(c, 27);
      },
    },
    check: () => notes.fireFell ? true : 'Fire never fell',
  },
  {
    name: 'Fire steps off the hold with Air in the nook; Air is shut in until he steps back',
    scripts: {
      earth: function* (c) { yield* earthRound(c, ''); yield* earthRides(c, ''); },
      fire: function* (c) {
        yield* until(c, () => c.has('airOver'), 0, 900, 'Air ahead');
        yield* crossEast(c, 'Fire across');
        yield* go(c, 29);
        c.flag('fireHolds');
        yield* until(c, () => X(c.player('air')) > 35.2, 0, 1200, 'Air in the nook');
        yield* go(c, 31);                                     // too early
        yield* until(c, () => c.ent('door_in').s.open === 0, 0, 200, 'the inner door to shut');
        notes.shut = c.state.tick;
        yield* wait(c, 120);
        yield* go(c, 29);                                     // back on
        yield* until(c, () => c.has('airOut'), 0, 1200, 'Air out');
        yield* go(c, 30);
      },
      air: function* (c) {
        yield* crossEast(c, 'Air across');
        c.flag('airOver');
        yield* go(c, 32);
        c.flag('airAtDoor');
        yield* until(c, () => c.ent('door_out').s.open >= 90 && c.ent('door_in').s.open >= 90, 0, 3000, 'both doors');
        yield* go(c, 37);
        yield* until(c, () => c.ent('door_in').s.open >= 90 && notes.shut, 0, 900, 'the inner door again');
        yield* go(c, 37);                                     // touch it again on the way out
        yield* go(c, 32.5);
        c.flag('airOut');
        yield* go(c, 27.3);
        yield* until(c, () => X(c.me) < 10.35, IN_LEFT, 900, 'Air back');
        yield* until(c, () => grounded(c.me) && c.me.y > 13 * TILE, 0, 300, 'Air to land');
        c.flag('airBack');
        yield* until(c, () => c.has('aboard'), 0, 600, 'Earth aboard');
        if (!(yield* carry(c))) throw new Error('carry dropped');
        yield* until(c, () => X(c.player('earth')) > 27.9 && grounded(c.player('earth')), 0, 300, 'Earth off');
        yield* go(c, 27);
      },
    },
    check: () => notes.shut ? true : 'the inner door never shut on Air',
  },
  {
    name: 'Earth climbs on Air before anyone has wound the turbine; they drop and climb out',
    scripts: {
      earth: function* (c) {
        yield* go(c, 9);
        yield* until(c, () => c.has('airReady'), 0, 600, 'Air beside him');
        yield* climbOnto(c, 'air');
        c.flag('aboard0');
        for (let t = 0; t < 600 && !(grounded(c.me) && (inChasm(c.me) || c.me.y > 14.6 * TILE)); t++) yield 0;
        notes.dropped = c.state.tick;
        if (c.me.y > 14.6 * TILE) yield* climbWest(c);
        yield* until(c, () => !inChasm(c.player('air')) && X(c.player('air')) < 10.6, 0, 900, 'Air out');
        yield* earthRound(c, '');
        yield* earthRides(c, '');
      },
      fire: function* (c) {
        yield* until(c, () => c.has('airOver'), 0, 3000, 'Air ahead');
        yield* crossEast(c, 'Fire across');
        yield* fireHolds(c, '');
      },
      air: function* (c) {
        yield* until(c, () => on(c, 'gale'), 0, 600, 'the gale');
        yield* go(c, 10.3);
        c.flag('airReady');
        yield* until(c, () => c.has('aboard0'), 0, 600, 'Earth aboard');
        for (let t = 0; t < 600 && !(grounded(c.me) && inChasm(c.me)); t++) yield IN_RIGHT;
        yield* climbWest(c);
        yield* crossEast(c, 'Air across');
        c.flag('airOver');
        yield* airRound(c, '');
        yield* until(c, () => c.has('aboard'), 0, 600, 'Earth aboard');
        if (!(yield* carry(c))) throw new Error('carry dropped');
        yield* until(c, () => X(c.player('earth')) > 27.9 && grounded(c.player('earth')), 0, 300, 'Earth off');
        yield* go(c, 27);
      },
    },
    check: () => notes.dropped ? true : 'they never dropped',
  },
  {
    name: 'Air flies back west after the carry and is stranded; Earth walks back through the chasm',
    scripts: {
      earth: function* (c) {
        yield* earthRound(c, '1');
        yield* earthRides(c, '1', 31.5);                      // lands, steps off past Fire
        yield* until(c, () => c.has('stranded'), 0, 1500, 'Air stranded');
        yield* go(c, 26.4);                                   // off the east lip into the chasm
        yield* until(c, () => grounded(c.me) && inChasm(c.me), IN_LEFT, 300, 'Earth down');
        yield* climbWest(c);
        yield* earthRound(c, '2');
        yield* earthRides(c, '2');
      },
      fire: function* (c) {
        yield* until(c, () => c.has('airOver1'), 0, 900, 'Air ahead');
        yield* crossEast(c, 'Fire across');
        yield* fireHolds(c, '1');
        yield* until(c, () => c.has('earthOnPlate2'), 0, 3000, 'the second round');
        yield* fireHolds(c, '2');
      },
      air: function* (c) {
        yield* crossEast(c, 'Air across');
        c.flag('airOver1');
        yield* airRound(c, '1');
        yield* until(c, () => c.has('aboard1'), 0, 600, 'Earth aboard');
        if (!(yield* carry(c, 29.3))) throw new Error('carry dropped');
        yield* until(c, () => X(c.player('earth')) > 30.8 && grounded(c.player('earth')), 0, 300, 'Earth off');
        yield* go(c, 27.3);
        yield* until(c, () => X(c.me) < 10.35 || (grounded(c.me) && inChasm(c.me)), IN_LEFT, 900, 'Air back west for nothing'); // the mistake
        yield* until(c, () => grounded(c.me) && !on(c, 'gale'), 0, 900, 'the wind to die');
        if (inChasm(c.me)) yield* climbWest(c);              // she dropped short: up the west stairs
        notes.stranded = c.state.tick;
        c.flag('stranded');
        yield* go(c, 6);                                      // out of Earth's way
        yield* until(c, () => c.has('earthOnPlate2'), 0, 3000, 'Earth back on his plate');
        yield* crossEast(c, 'Air across again');
        yield* airRound(c, '2');
        yield* until(c, () => c.has('aboard2'), 0, 600, 'Earth aboard');
        if (!(yield* carry(c))) throw new Error('second carry dropped');
        yield* until(c, () => X(c.player('earth')) > 27.9 && grounded(c.player('earth')), 0, 300, 'Earth off');
        yield* go(c, 27);
      },
    },
    check: () => notes.stranded ? true : 'Air was never stranded',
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
