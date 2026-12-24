// Recovery proofs for Cross Purposes: `node levels/cross_purposes/recovery.mjs` from the kit folder.
// Each case plays a plausible mistake, recovers from it, and must still win. Nothing in the level can
// be used up: the clock can be started again from Fire's head, the pad can be stood on again, the
// breeze always brings Air home, and Fire always has his own way back (the hatch in the far hall's
// floor, the lava tunnel, the gale beside the niche). Exits non-zero if any case fails.
//
// 1. Fire flies first (the obvious plan: the ladder is right there under Air). Then nobody can stand
//    in the niche for the second press. Fire drops through the hatch in the far hall's floor, walks
//    home through the lava tunnel and rides the gale up beside the niche; then Earth flies, and Fire
//    flies last. No deaths.
// 2. Air walks off the lip without jumping (a missed glide) with Earth aboard, and both fall into the
//    sludge. In checkpoint mode they come back on the near side, where the flight starts, and simply
//    fly again: nothing else in the level has moved. Two deaths, then a win.
// 3. Air dawdles in the pocket with Earth aboard and the clock runs out: the door shuts in front of
//    them. Earth hops off, Fire comes out to carry Air into the niche again, she starts the clock
//    again and they fly. No deaths.
// 4. Air scouts the crossing alone first. She lands on the ice, Water steps off to let the breeze
//    take her home, and the real flights follow. No deaths.
import fs from 'node:fs';
import { Director, stepGame, go, jump, until, wait, waitFlag, climbOnto, pound, TILE, IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN } from '../../kit.mjs';
import { rides, clockOn, doorOpen, press, fly } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const inPocket = (c, who) => c.player(who).grounded === 1 && Math.abs(c.player(who).x / TILE - 7.2) < 0.6;
const inHall = (c, who) => c.player(who).x > 31 * TILE && c.player(who).grounded === 1;
const inVault = (c) => c.me.grounded === 1 && c.me.y > 12 * TILE;

// Air comes home by the breeze (Water steps off her pad when she sees Air waiting at the foot).
function* airHome(c, tag) {
  yield* go(c, 31);
  c.flag('waiting' + tag);
  yield* until(c, () => c.me.y < 1.5 * TILE, 0, 900, 'the breeze');
  yield* until(c, () => c.tx <= 7.5, IN_LEFT, 600, 'the corridor');
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 8 * TILE, 0, 200, 'the drop');
  c.flag('home' + tag);
}
// Water: on the pad unless Air is waiting to go home.
function* waterFor(c, tags, endFlag) {
  for (const tag of tags) {
    yield* waitFlag(c, 'waiting' + tag);
    yield* go(c, 3);
    yield* waitFlag(c, 'home' + tag);
    yield* go(c, 2);
  }
  yield* waitFlag(c, endFlag);
  yield* go(c, 1);
}
// Fire carries Air into the niche for a press.
function* ladder(c, tag) {
  yield* go(c, 6.2);
  yield* waitFlag(c, 'carry' + tag);
  yield* go(c, 4);
}
// Fire, in the niche after a press, comes out and climbs onto Air, and hops off over Earth.
function* fireBoards(c, tag) {
  yield* until(c, () => clockOn(c) && c.player('air').x > 5 * TILE, 0, 400, 'air off my head');
  yield* go(c, 6.2);
  yield* waitFlag(c, 'mount' + tag);
  yield* climbOnto(c, 'air', -1);
  yield* until(c, () => c.player('air').x / TILE >= 31.6 && c.player('air').grounded === 1, 0, 900, 'the far hall');
  yield* jump(c, 1, { hold: 20, steerUntil: 35 });
}
function* earthMounts(c, tag) {
  yield* waitFlag(c, 'mount' + tag);
  yield* climbOnto(c, 'air', 1);
}
function* earthBoards(c, tag) {
  yield* earthMounts(c, tag);
  yield* until(c, () => c.player('air').x / TILE >= 32.6 && c.player('air').grounded === 1, 0, 900, 'the far hall');
  yield* jump(c, 1, { hold: 12, steerUntil: 35 });
  yield* go(c, 35);
}
function* earthFinishes(c) {
  yield* until(c, () => c.player('air').y < 4 * TILE, 0, 3000, 'air going home');
  yield* go(c, 33);                                  // the scale: the nook door opens
  yield* until(c, () => c.player('fire').inDoor === 1 && c.player('air').inDoor === 1, 0, 6000, 'fire and air home');
  c.flag('smashed');
  yield* go(c, 32);
}
function* dropHome(c, x) {
  yield* until(c, () => c.ent('nookdoor').s.open >= 60, 0, 3000, 'the nook door');
  yield* go(c, x);
}
function* airTrip(c, rider, tag, stopX = 33) {
  yield* go(c, 7.5);
  yield* press(c, 'carry' + tag);
  yield* go(c, 7.5);
  c.flag('mount' + tag);
  yield* until(c, () => rides(c, rider, 'air'), 0, 600, rider + ' aboard');
  yield* fly(c, rider, false, stopX);
  yield* until(c, () => !rides(c, rider, 'air') && c.player(rider).grounded === 1, 0, 200, rider + ' off');
}
function* airEnd(c) {
  yield* until(c, () => c.player('fire').inDoor === 1, 0, 900, 'fire home');
  yield* go(c, 38);
}

const cases = {
  'Fire flies first, and walks home through the lava': {
    air: function* (c) {
      yield* airTrip(c, 'fire', 'A');
      yield* airHome(c, 'A');
      yield* until(c, () => c.has('fireHome'), 0, 3000, 'fire home');
      yield* airTrip(c, 'earth', 'B');
      yield* airHome(c, 'B');
      yield* airTrip(c, 'fire', 'C', 32);
      yield* airEnd(c);
    },
    fire: function* (c) {
      yield* ladder(c, 'A');
      yield* fireBoards(c, 'A');
      // the mistake is plain now: nobody can stand in the niche. Home through the lava.
      yield* go(c, 34);
      yield* until(c, () => c.me.y > 14 * TILE, IN_DOWN, 60, 'through the hatch');
      yield* until(c, () => c.me.grounded === 1, 0, 200, 'into the lava tunnel');
      yield* until(c, () => c.tx <= 5.6, IN_LEFT, 1200, 'the gale');
      yield* until(c, () => c.me.y < 9 * TILE, IN_LEFT, 300, 'up the gale');
      yield* until(c, () => c.me.grounded === 1 && c.tx >= 6.2, IN_RIGHT, 300, 'out of the gale');
      c.flag('fireHome');
      yield* ladder(c, 'B');
      yield* waitFlag(c, 'homeB');
      yield* ladder(c, 'C');
      yield* fireBoards(c, 'C');
      yield* dropHome(c, 37);
    },
    earth: function* (c) {
      yield* go(c, 9.2);
      // out of the flight's way: back over the pair, into the pocket behind them
      yield* waitFlag(c, 'mountA');
      yield* until(c, () => rides(c, 'fire', 'air'), 0, 3000, 'fire aboard');
      yield* go(c, 6.2);
      yield* until(c, () => c.player('air').x > 14 * TILE, 0, 600, 'the flight to leave');
      yield* go(c, 9.2);
      yield* earthBoards(c, 'B');
      yield* earthFinishes(c);
    },
    water: function* (c) { yield* waterFor(c, ['A', 'B'], 'smashed'); },
  },

  'Air walks off the lip without jumping (checkpoint mode)': {
    checkpoint: true,
    first: {
      air: function* (c) {
        yield* go(c, 7.5);
        yield* press(c, 'carry1');
        yield* go(c, 7.5);
        c.flag('mount1');
        yield* until(c, () => rides(c, 'earth', 'air'), 0, 600, 'earth aboard');
        yield* until(c, () => doorOpen(c), 0, 300, 'the lip door');
        yield* until(c, () => c.me.dead === 1, IN_RIGHT, 600, 'the fall');   // no jump: straight down
      },
      fire: function* (c) { yield* ladder(c, '1'); },
      earth: function* (c) { yield* go(c, 9.2); yield* earthMounts(c, '1'); },
      water: function* (c) {},
    },
    then: {
      air: function* (c) {
        yield* airTrip(c, 'earth', '2');
        yield* airHome(c, '2');
        yield* airTrip(c, 'fire', '3', 32);
        yield* airEnd(c);
      },
      fire: function* (c) {
        yield* ladder(c, '2');
        yield* waitFlag(c, 'home2');
        yield* ladder(c, '3');
        yield* fireBoards(c, '3');
        yield* dropHome(c, 37);
      },
      earth: function* (c) {
        yield* go(c, 9.2);
        yield* earthBoards(c, '2');
        yield* earthFinishes(c);
      },
      water: function* (c) { yield* waterFor(c, ['2'], 'smashed'); },
    },
  },

  'Air dawdles and the clock runs out': {
    air: function* (c) {
      yield* go(c, 7.5);
      yield* press(c, 'carry1');
      yield* go(c, 7.5);
      c.flag('mount1');
      yield* until(c, () => rides(c, 'earth', 'air'), 0, 600, 'earth aboard');
      yield* until(c, () => !clockOn(c) && c.ent('lipdoor').s.open === 0, 0, 900, 'the door to shut');
      c.flag('late');
      yield* until(c, () => !rides(c, 'earth', 'air'), 0, 300, 'earth off');
      yield* airTrip(c, 'earth', '2');
      yield* airHome(c, '2');
      yield* airTrip(c, 'fire', '3', 32);
      yield* airEnd(c);
    },
    fire: function* (c) {
      yield* ladder(c, '1');
      yield* waitFlag(c, 'late');
      yield* ladder(c, '2');
      yield* waitFlag(c, 'home2');
      yield* ladder(c, '3');
      yield* fireBoards(c, '3');
      yield* dropHome(c, 37);
    },
    earth: function* (c) {
      yield* go(c, 9.2);
      yield* earthMounts(c, '1');
      yield* waitFlag(c, 'late');
      yield* jump(c, 1, { hold: 10, steerUntil: 9.2 });
      yield* go(c, 9.2);
      yield* earthBoards(c, '2');
      yield* earthFinishes(c);
    },
    water: function* (c) { yield* waterFor(c, ['2'], 'smashed'); },
  },

  'Air scouts the crossing alone first': {
    air: function* (c) {
      yield* go(c, 7.5);
      yield* press(c, 'carry1');
      yield* go(c, 8.2);
      yield* fly(c, 'nobody');
      yield* airHome(c, '1');
      yield* airTrip(c, 'earth', '2');
      yield* airHome(c, '2');
      yield* airTrip(c, 'fire', '3', 32);
      yield* airEnd(c);
    },
    fire: function* (c) {
      yield* ladder(c, '1');
      yield* waitFlag(c, 'home1');
      yield* ladder(c, '2');
      yield* waitFlag(c, 'home2');
      yield* ladder(c, '3');
      yield* fireBoards(c, '3');
      yield* dropHome(c, 37);
    },
    earth: function* (c) {
      yield* go(c, 9.2);
      // out of the way of Air's solo flight: west, into the pocket, once Fire is in the niche
      yield* waitFlag(c, 'carry1');
      yield* until(c, () => c.player('fire').x / TILE < 4.4, 0, 300, 'fire in the niche');
      yield* go(c, 6.2);
      yield* waitFlag(c, 'waiting1');
      yield* go(c, 9.2);
      yield* earthBoards(c, '2');
      yield* earthFinishes(c);
    },
    water: function* (c) { yield* waterFor(c, ['1', '2'], 'smashed'); },
  },
};

let failed = 0;
const ELS = ['fire', 'water', 'earth', 'air'];
for (const [name, { checkpoint, ...scripts }] of Object.entries(cases)) {
  let d = new Director(level, ELS);
  let err = null;
  if (checkpoint) {
    // The Director stops at a death, so this case runs in two parts: up to the fall, then (after the
    // checkpoint mode's respawn, played with nobody pressing anything) the rest, from that state.
    d.state.difficulty = 'checkpoint';
    try { d.run(scripts.first, { maxTicks: 3000 }); err = 'nobody fell'; } catch (e) { if (!/died/.test(e.message)) err = e.message; }
    if (!err) {
      let st = d.state;
      for (let t = 0; t < 600 && (t < 5 || st.players.some((p) => p.dead)); t++) st = stepGame(d.world, st, ELS.map(() => 0));
      const deaths = st.deaths;
      const d2 = new Director(level, ELS);
      d2.state = st;
      try { d2.run(scripts.then, { maxTicks: 15000 }); } catch (e) { err = e.message; }
      d = d2;
      if (!err) console.log(`  (${deaths} died in the fall and came back on the near side)`);
    }
  } else {
    const trace = process.env.TRACE === name.slice(0, 8);
    try { d.run(scripts, { maxTicks: 15000, onTick: trace ? (t) => { if (t % 10 === 0) console.log(t, d.state.players.map((p) => `${p.element[0]}${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join(' '), 'door', d.state.ents[1].open, 'clock', d.state.ents[0].on); } : undefined }); } catch (e) { err = e.message; }
  }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (!err && !checkpoint && d.state.deaths > 0) err = 'somebody died';
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => `${p.element} ${(p.x / TILE).toFixed(1)},${(p.y / TILE).toFixed(1)}`).join('  '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick} (${(d.state.tick / 60).toFixed(1)} s), ${d.state.deaths} death(s)`}`);
}
process.exit(failed ? 1 : 0);
