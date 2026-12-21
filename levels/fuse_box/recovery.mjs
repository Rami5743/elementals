// Recovery proofs: each likely mistake is made, then the ordinary steps (solution.mjs's companions)
// take over, and the level must still be won with nobody dying and no restart.
// Run: node levels/fuse_box/recovery.mjs   (TR=1 for a trace)
import fs from 'node:fs';
import { Director, FOREVER, IN_LEFT, IN_RIGHT, TILE, companionScript, go, gone, until, wait } from '../../kit.mjs';
import { solutions, at } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const C = solutions.sets[0].companions;
const els = ['fire', 'water', 'air'];
const then = (el) => companionScript(C[el]);
const on = (c, id) => c.ent(id).s.on === 1;
const open = (c, id) => c.ent(id).s.open >= 60;
const frozen = (c) => { for (let k = 0; k <= 7; k++) if (!on(c, `ice${k}`)) return false; return true; };
const inPit = (c) => c.player('air').y > 18.4 * TILE;

/** run a player's companion steps until `stop` is true, then hand over to `after` */
function* companionUntil(c, el, stop, after) {
  const g = then(el)(c);
  for (;;) {
    if (stop(c)) break;
    const r = g.next();
    if (r.done) break;
    yield r.value;
  }
  yield* after(c);
}

/** Water's part in a retreat: freeze, wait for the two of them at the near door, let go, see them out */
function* waterRetreat(c) {
  yield* go(c, 38);
  yield* until(c, () => frozen(c) && at(c, 'fire') < 13.6 && at(c, 'air') < 13.6 && c.player('fire').grounded && c.player('air').grounded, 0, 3000, 'both back at the near door');
  yield* go(c, 36);
  yield* until(c, () => at(c, 'fire') < 9.6 && at(c, 'air') < 9.6, 0, 3000, 'both out');
}
/** a runner's part in a retreat: when the ice is held again, walk back to the near door and out */
function* walkBackOut(c, door, out) {
  yield* until(c, () => on(c, 'seat') && frozen(c), 0, 3000, 'the ice held again');
  yield* go(c, door, { noHop: true });
  yield* until(c, () => open(c, 'near_mouth'), 0, 3000, 'the near door');
  yield* go(c, out, { noHop: true });
}

const mistakes = {
  // The obvious plan: both run in together, Fire in front to melt the plug. After the melt Fire
  // can only stand on the ledge over Air's pit (water beyond), and Air is stuck behind him. Water
  // freezes the lake again, they walk back out (Air first), and then do it the right way.
  'Fire and Air go in together': {
    fire: function* (c) {
      yield* go(c, 9);
      yield* until(c, () => open(c, 'near_mouth') && on(c, 'ice0'), 0, 3000, 'open');
      yield* go(c, 30, { noHop: true });
      yield* until(c, () => gone(c, 'plug'), IN_RIGHT, 300, 'melt');
      yield* walkBackOut(c, 13, 9);
      yield* then('fire')(c);
    },
    air: function* (c) {
      yield* go(c, 7);
      yield* until(c, () => at(c, 'fire') > 10.2, 0, 3000, 'Fire in');
      yield* go(c, 29, { noHop: true });
      yield* walkBackOut(c, 12, 6);
      yield* then('air')(c);
    },
    water: function* (c) {
      yield* go(c, 38);
      yield* until(c, () => frozen(c) && at(c, 'fire') > 8.6 && at(c, 'air') > 6.6, 0, 3000, 'ready');
      yield* go(c, 36);
      yield* until(c, () => gone(c, 'plug'), 0, 3000, 'the melt');
      yield* wait(c, 90);
      yield* waterRetreat(c);
      yield* then('water')(c);
    },
  },
  // Air goes first because she is the fastest, and meets the plug, which only Fire can melt.
  'Air goes in first': {
    air: function* (c) {
      yield* go(c, 9);
      yield* until(c, () => open(c, 'near_mouth') && on(c, 'ice0'), 0, 3000, 'open');
      yield* go(c, 30, { noHop: true });
      yield* wait(c, 60);
      yield* walkBackOut(c, 13, 9);
      yield* go(c, 6);
      yield* then('air')(c);
    },
    fire: function* (c) {
      yield* go(c, 7);
      yield* until(c, () => at(c, 'air') > 10.2, 0, 3000, 'Air in');
      yield* go(c, 29, { noHop: true });
      yield* walkBackOut(c, 12, 4);
      yield* then('fire')(c);
    },
    water: function* (c) {
      yield* go(c, 38);
      yield* until(c, () => frozen(c) && at(c, 'air') > 8.6 && at(c, 'fire') > 6.6, 0, 3000, 'ready');
      yield* go(c, 36);
      yield* until(c, () => at(c, 'air') > 29.6 && at(c, 'fire') > 28.6, 0, 3000, 'both at the plug');
      yield* wait(c, 60);
      yield* waterRetreat(c);
      yield* then('water')(c);
    },
  },
  // Water lets go before Fire is at the door: he dawdles, the ice goes out from under the empty
  // lake, and she simply freezes it again.
  'Water lets go too early': {
    fire: function* (c) {
      yield* wait(c, 420);
      yield* then('fire')(c);
    },
    water: function* (c) {
      yield* go(c, 38);
      yield* until(c, () => frozen(c), 0, 600, 'ice');
      yield* go(c, 36);
      yield* then('water')(c);
    },
  },
  // Water dives too late: the turbine has run down and the far door shuts in front of her, with Fire
  // and Air already home. Air goes back in to the pit for her (Water freezes and lets go to let her
  // in), and they make the run again.
  'Water dives in after the turbine has run down': {
    water: function* (c) {
      let held = false;
      yield* companionUntil(c, 'water', (c) => {
        if (on(c, 'seat') && inPit(c)) held = true;
        return held && !on(c, 'seat');
      }, function* (c) {
        yield* wait(c, 220, 0);                    // she dawdles on the bank
        yield* then('water')(c);
      });
    },
    // Air has run home; seeing Water still on the far bank, she goes back for her (fresh steps)
    air: function* (c) {
      yield* companionUntil(c, 'air', (c) => c.me.inDoor === 1 && at(c, 'water') > 34.6, function* (c) {
        yield* wait(c, 30);
        yield* then('air')(c);
      });
    },
  },
  // Air is late out of the pit and sees the ice going: she stays in her pit (the refuge is dry, and
  // standing in the pit keeps the turbine and so the far door going). Water, who has dived in,
  // walks back out past her to her pad and freezes the lake again, and Air makes the run.
  'Air is too late to run, and stays in her pit': {
    air: function* (c) {
      let held = false;
      yield* companionUntil(c, 'air', (c) => {
        if (on(c, 'seat') && inPit(c)) held = true;
        return held && !on(c, 'seat');
      }, function* (c) {
        yield* until(c, () => at(c, 'water') > 37.6 && on(c, 'seat') && frozen(c), 0, 3000, 'Water back on her pad');
        yield* then('air')(c);
      });
    },
    water: function* (c) {
      let held = false;
      yield* companionUntil(c, 'water', (c) => {
        if (on(c, 'seat') && inPit(c)) held = true;
        return held && at(c, 'water') < 34.4;
      }, function* (c) {
        yield* until(c, () => !on(c, 'ice0'), 0, 1000, 'the ice to go out');
        yield* go(c, 38);                          // back out through the door her turbine holds
        yield* then('water')(c);
      });
    },
  },
};

let failed = 0;
for (const [name, override] of Object.entries(mistakes)) {
  const d = new Director(level, els);
  const scripts = {};
  for (const el of els) scripts[el] = override[el] ?? then(el);
  try {
    const { replay } = d.run(scripts, {
      maxTicks: 12000,
      onTick: (t) => {
        if (process.env.TR && t % 60 === 0) console.log(t, d.state.players.map((p) => p.element[0] + (p.x / TILE).toFixed(1) + ',' + (p.y / TILE).toFixed(1)).join(' '));
      },
    });
    const deaths = d.state.deaths;
    if (deaths) { failed++; console.log('FAIL', name, '- won but with', deaths, 'death(s)'); }
    else console.log('OK  ', name, '- won in', (replay.ticks / 60).toFixed(1), 's, no deaths');
  } catch (e) {
    failed++;
    console.log('FAIL', name, String(e.message).slice(0, 300));
  }
}
process.exit(failed ? 1 : 0);
