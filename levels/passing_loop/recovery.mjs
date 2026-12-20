// Recovery proofs: each likely mistake is made, then the ordinary steps (solution.mjs's companions)
// take over, and the level must still be won with nobody dying and no restart.
// Run: node levels/passing_loop/recovery.mjs   (TR=1 for a trace)
import fs from 'node:fs';
import { Director, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, companionScript, go, until, wait } from '../../kit.mjs';
import { solutions } from './solution.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const C = solutions.sets[0].companions;
const els = ['fire', 'water', 'air'];
const T = TILE;
const cx = (p) => (p.x + (p.element === 'air' ? 10 : 11)) / T;
const then = (el) => companionScript(C[el]);

const mistakes = {
  // Water gets up from her seat too early, while Fire and Air are still on the near side: the gate
  // shuts in front of them. She goes back and sits down again.
  'water leaves her seat before anyone is through': {
    water: function* (c) {
      yield* until(c, () => cx(c.me) < 7.6 && c.me.grounded === 1 && c.bottom > 15 * T, IN_LEFT, 400, 'into the pool');
      yield* go(c, 2, { noHop: true });
      yield* wait(c, 30);
      yield* go(c, 5, { noHop: true });             // off the seat: the gate shuts
      yield* wait(c, 240);
      yield* then('water')(c);
    },
  },
  // Air flies up alone and stands on the ice plug, which only Fire can melt. She comes back down the
  // drop, and Fire climbs on as before.
  'air goes up the breeze without Fire': {
    air: function* (c) {
      yield* go(c, 10);
      yield* until(c, () => c.ent('gate').s.open >= 90, 0, 600, 'the gate');
      yield* then('air')(c);                        // through the gate (her first step) ...
    },
    fire: function* (c) {
      // ... but Fire dawdles on the near side for a while, so Air goes up on her own first
      yield* wait(c, 500);
      yield* then('fire')(c);
    },
  },
  // Fire rides up but walks straight back over the shaft and falls down it again, without
  // touching the plug. Air carries him up a second time.
  'fire falls back down the breeze before melting the plug': {
    fire: function* (c) {
      const steps = C.fire;
      // through the gate, onto Air, up the breeze: the first three steps as written
      yield* companionScript(steps.slice(0, 3))(c);
      yield* until(c, () => c.bottom > 6 * T, IN_RIGHT, 300, 'back over the shaft');
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= 15 * T - 1, 0, 400, 'to land');
      yield* go(c, 21);
      yield* wait(c, 60);
      yield* then('fire')(c);
    },
  },
  // Water climbs out to the bank and wanders off before Fire has come down the chute, so Fire is
  // left standing on the crate in the middle of her pool. She comes back for him.
  'water is not there when Fire lands on the crate': {
    water: function* (c) {
      yield* companionScript(C.water.slice(0, 3))(c);    // into the pool, sit, take the gem
      yield* go(c, 7, { noHop: true });
      for (let i = 0; i < 200 && !(c.me.grounded === 1 && c.bottom <= 15 * T); i++) yield IN_RIGHT | (i % 40 < 14 ? IN_JUMP : 0);
      yield* go(c, 10);
      yield* until(c, () => c.ent('crate').s.y > 10 * T && c.player('fire').grounded === 1 && cx(c.player('fire')) < 2, 0, 3000, 'Fire stranded on the crate');
      yield* wait(c, 120);
      yield* then('water')(c);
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
        if (process.env.TR && t % 60 === 0) console.log(t, d.state.players.map((p) => p.element[0] + cx(p).toFixed(1) + ',' + ((p.y + 30) / T).toFixed(1)).join(' '));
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
