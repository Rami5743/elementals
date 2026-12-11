// Recovery proofs for Back of the Queue: `node levels/back_of_the_queue/recovery.mjs` from the kit
// folder. Each plays a plausible mistake to the state it leaves, checks that the mistake really
// happened, then recovers in place (nobody restarts) and must still win. Exits non-zero if any
// fails. Nothing in the level can kill (there is no liquid anywhere), every pit drains to the
// gallery and the chimney always climbs back, so a mistake costs a walk round, never the level.
//
// 1. Earth goes home the moment its trapdoor opens and waits there: Water cannot open her own
//    trapdoor without Earth's weight behind her. Earth climbs out of its home down its shaft,
//    comes round behind Water, and they finish.
// 2. Water lands on Fire's side of his trapdoor and stays in his bed: that opens Earth's trapdoor,
//    and Earth hurries home through it. Now Fire is alone in the tunnel and nothing he can stand
//    on opens. Recovered in seven moves (the shortest, by exhaustive search of the queue): Earth
//    climbs out and comes round; Fire drops through Water's trapdoor over Earth's plate and comes
//    round; Water leaves Fire's bed and comes round behind him; Fire falls home between them;
//    Earth goes round through its own home again; Water falls home; Earth goes home.
import fs from 'node:fs';
import { Director, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, until } from '../../kit.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const ROW = (r) => r * TILE;
const inGallery = (p) => p.y + 30 > ROW(17);
const fallen = (p) => p.y > ROW(10);
const P = (c, el) => c.player(el);
const fireHome = (c) => P(c, 'fire').inDoor === 1;
const wait = function* (c, n) { for (let i = 0; i < n; i++) yield 0; };

function* climb(c) {
  yield* go(c, 2, { tol: 4 });
  for (let t = 0; t < 1200 && c.bottom > ROW(10); t++) {
    if (c.me.grounded === 1) { for (let h = 0; h < 16; h++) yield IN_JUMP; } else yield 0;
  }
  if (c.bottom > ROW(10)) throw new Error(`${c.me.element} could not climb the chimney`);
}
function* round(c) {
  yield* until(c, () => inGallery(c.me), IN_RIGHT, 600, 'the shaft'); // walk on into the shaft
  yield* until(c, () => c.me.grounded === 1, 0, 600, 'the gallery floor');
  yield* climb(c);
}
function* fallAt(c, x) {
  const dir = c.tx < x ? IN_RIGHT : IN_LEFT;
  yield* until(c, () => c.me.grounded === 0, dir, 900, `the hole at ${x}`);
  yield* until(c, () => c.me.grounded === 1, 0, 600, 'landing');
}
const landed = (c) => fallen(c.me) && c.me.grounded === 1;

const traps = {
  'Earth goes home as soon as its trapdoor opens, and waits there': {
    fire: function* (c) {
      yield* go(c, 7);
      yield* until(c, () => c.has('waterRound'), 0, 3000, 'Water to drop through');
      yield* go(c, 9);
      yield* until(c, () => landed(c), 0, 3000, 'home');
    },
    water: function* (c) {
      yield* go(c, 10);
      yield* until(c, () => fallen(c.me), 0, 3000, 'Fire\'s trapdoor');
      c.flag('waterRound');
      yield* round(c);
      yield* go(c, 7);
      yield* until(c, () => P(c, 'earth').inDoor === 1, 0, 3000, 'Earth to go home');
      yield* go(c, 23);                                   // on her trapdoor: nothing holds it
      yield* wait(c, 240);
      if (fallen(c.me)) throw new Error('the mistake did not happen: Water fell home');
      c.flag('waterStuck');
      yield* until(c, () => landed(c), 0, 4000, 'Earth to come round to the heavy plate');
    },
    earth: function* (c) {
      yield* go(c, 12);
      yield* until(c, () => fireHome(c) && c.ent('trapE').s.open > 60, 0, 4000, 'Fire home');
      yield* go(c, 28);
      yield* fallAt(c, 29.45);                            // the mistake: home, and stays
      yield* until(c, () => c.has('waterStuck'), 0, 3000, 'Water stuck');
      yield* round(c);                                    // the recovery: out by its own shaft
      yield* go(c, 21);
      yield* until(c, () => fallen(P(c, 'water')), 0, 600, 'Water to fall');
      yield* go(c, 28);
      yield* fallAt(c, 29.45);
    },
  },
  'Water stays in Fire\'s bed, and Earth goes home through the trapdoor that opens': {
    fire: function* (c) {
      yield* go(c, 7);
      yield* until(c, () => c.has('earthOut'), 0, 4000, 'Earth to come round');
      yield* go(c, 24);                                   // Water's trapdoor, shaft side
      yield* until(c, () => fallen(c.me), 0, 3000, 'Earth on the heavy plate');
      yield* round(c);
      c.flag('fireBack');
      yield* go(c, 9);                                    // onto his own trapdoor
      yield* until(c, () => landed(c), 0, 4000, 'Water and Earth to hold it');
    },
    water: function* (c) {
      yield* go(c, 9);
      yield* until(c, () => landed(c), 0, 3000, 'Fire\'s trapdoor');
      // the mistake: she stays in Fire's bed, which holds Earth's trapdoor open
      yield* until(c, () => c.has('fireBack'), 0, 6000, 'Fire to come round');
      if (P(c, 'earth').inDoor === 1) throw new Error('unexpected: Earth still home');
      yield* round(c);
      yield* go(c, 7);
      yield* until(c, () => c.has('earthBehind'), 0, 4000, 'Earth to come round behind');
      yield* go(c, 23);
      yield* until(c, () => landed(c), 0, 3000, 'Earth on the heavy plate');
    },
    earth: function* (c) {
      yield* go(c, 12);
      yield* until(c, () => fallen(P(c, 'water')) && c.ent('trapE').s.open > 60, 0, 3000, 'Water in Fire\'s bed');
      yield* go(c, 28);
      yield* fallAt(c, 29.45);                            // the mistake: home through the door she opened
      yield* wait(c, 120);
      if (c.me.inDoor !== 1 || fireHome(c)) throw new Error('the mistake did not happen');
      yield* round(c);                                    // recovery 1: out and round, behind Fire
      yield* go(c, 5);
      c.flag('earthOut');
      yield* until(c, () => P(c, 'fire').x > ROW(15), 0, 600, 'Fire to set off');
      yield* go(c, 21);                                   // hold Water's trapdoor for Fire to go round
      yield* until(c, () => c.has('fireBack'), 0, 3000, 'Fire round');
      yield* go(c, 12);                                   // back to the right of Fire's trapdoor
      yield* until(c, () => fireHome(c) && c.ent('trapE').s.open > 60, 0, 6000, 'Fire home');
      yield* go(c, 28);
      yield* fallAt(c, 30.6);
      yield* round(c);                                    // round again, behind Water
      yield* go(c, 5);
      c.flag('earthBehind');
      yield* until(c, () => P(c, 'water').x > ROW(15), 0, 600, 'Water to set off');
      yield* go(c, 21);
      yield* until(c, () => fallen(P(c, 'water')), 0, 600, 'Water to fall');
      yield* go(c, 28);
      yield* fallAt(c, 29.45);
    },
  },
};

let failed = 0;
for (const [name, scripts] of Object.entries(traps)) {
  const d = new Director(level, ['fire', 'water', 'earth']);
  let err = null;
  try { d.run(scripts, { maxTicks: 15000 }); } catch (e) { err = e.message; }
  if (!err && d.state.phase !== 'won') err = `not won (phase ${d.state.phase})`;
  if (err) { failed++; err += ' | ' + d.state.players.map((p) => (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '); }
  console.log(`${err ? '✗' : '✓'} ${name}: ${err ?? `won at tick ${d.state.tick}, deaths ${d.state.deaths}`}`);
}
process.exit(failed ? 1 : 0);
