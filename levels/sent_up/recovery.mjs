// Recovery proofs for Sent Up: `node levels/sent_up/recovery.mjs` from the kit folder.
// Each plays a mistake that looks like it might strand the party, then recovers and wins.
// Exits non-zero if any of them fails.
import fs from 'node:fs';
import { Director, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, leap, until, wait, waitFlag } from '../../kit.mjs';

const level = JSON.parse(fs.readFileSync(new URL('./level.json', import.meta.url), 'utf8'));
const TOP = 7 * TILE;
const BOTTOM = 19 * TILE;
const liftY = (c) => c.ent('lift').s.y;
const seatOn = (c) => c.ent('seat').s.on === 1;
const crateX = (c) => c.ent('crate').s.x / TILE;
const grounded = (c) => c.me.grounded === 1;
const loft = (c) => grounded(c) && c.bottom <= TOP;

function* climbOut(c) {
  let h = 0;
  for (let t = 0; t < 300; t++) {
    if (grounded(c) && c.bottom <= 18 * TILE && c.tx >= 22.3) return;
    if (grounded(c)) h = 12;
    yield IN_RIGHT | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not climb out of the well`);
}
function* dropDown(c) {
  yield* until(c, () => c.tx >= 20.4, IN_RIGHT, 200, 'stepping into the shaft');
  yield* until(c, () => grounded(c) && c.bottom >= BOTTOM - 2, 0, 300, 'landing on the lift');
}

// 1. Water jumps down the shaft after Fire, with the crate on the seat: both are in the hall and
//    the lift is held down for good. Fire rides the updraft (lava at its foot: his alone) back up
//    to the loft, pushes the crate off the seat, calls the lift for Water and sends her up again.
const fire1 = function* (c) {
  yield* go(c, 16);
  yield* waitFlag(c, 'aboard');
  yield* go(c, 18.2);
  yield* until(c, () => seatOn(c), 0, 3000, 'the crate to land on the seat');
  yield* until(c, () => liftY(c) >= BOTTOM, 0, 600, 'the lift to reach the bottom');
  yield* dropDown(c);
  yield* climbOut(c);
  yield* go(c, 30);
  yield* waitFlag(c, 'water-fell');
  // the recovery
  yield* until(c, () => c.tx >= 37.4, IN_RIGHT, 600, 'through the lava tunnel to the foot of the updraft');
  for (let t = 0; c.bottom >= TOP - 4; t++) { // jump up into it, and ride it
    if (t > 600) throw new Error('fire did not rise past the loft floor');
    yield t < 20 ? IN_JUMP : 0;
  }
  yield* until(c, () => loft(c), IN_LEFT, 300, 'stepping out onto the loft');
  yield* go(c, 22.3);
  yield* leap(c, 18.6); // over the open shaft
  yield* until(c, () => crateX(c) <= 14.05, IN_LEFT, 600, 'pushing the crate off the seat');
  yield* go(c, 16); // sit: the lift stays down for Water
  c.flag('called');
  yield* waitFlag(c, 'aboard2');
  yield* until(c, () => !seatOn(c), IN_LEFT, 120, 'getting off the seat'); // she goes up
  yield* waitFlag(c, 'water-up');
  yield* go(c, 19.6); // through the lava and over Water
  c.flag('fire-clear');
  yield* until(c, () => seatOn(c), 0, 3000, 'the crate on the seat again');
  yield* until(c, () => liftY(c) >= BOTTOM, 0, 600, 'the lift to reach the bottom');
  yield* dropDown(c);
  yield* climbOut(c);
  yield* go(c, 30);
  yield* until(c, () => false, 0, 2000, 'home');
};
const water1 = function* (c) {
  yield* until(c, () => liftY(c) >= BOTTOM, 0, 1500, 'the lift to come down');
  yield* go(c, 21);
  c.flag('aboard');
  yield* until(c, () => liftY(c) <= TOP && grounded(c), 0, 900, 'riding up');
  yield* go(c, 17.3);
  yield* leap(c, 14.8);
  yield* go(c, 5.3);
  yield* leap(c, 1.6);
  yield* until(c, () => seatOn(c), IN_RIGHT, 1500, 'ferrying the crate onto the seat');
  yield* until(c, () => c.player('fire').y > 16 * TILE, 0, 600, 'Fire to go down');
  yield* leap(c, 18); // the mistake: after him
  yield* dropDown(c);
  yield* wait(c, 30);
  yield* climbOut(c);
  yield* go(c, 25);
  c.flag('water-fell');
  yield* waitFlag(c, 'called');
  yield* go(c, 21);
  c.flag('aboard2');
  yield* until(c, () => liftY(c) <= TOP && grounded(c), 0, 900, 'riding up');
  yield* go(c, 18.4);
  c.flag('water-up');
  yield* waitFlag(c, 'fire-clear');
  yield* go(c, 17.3);
  yield* leap(c, 15.3); // over the seat
  yield* leap(c, 12.5); // over the crate onto her pool
  yield* until(c, () => seatOn(c), IN_RIGHT, 1500, 'the crate back onto the seat');
  yield* go(c, 2);
  yield* until(c, () => false, 0, 2000, 'home');
};

const cases = [['Water jumps down after Fire', { fire: fire1, water: water1 }]];
let bad = 0;
for (const [name, scripts] of cases) {
  const d = new Director(level, ['fire', 'water']);
  try {
    d.run(scripts, { maxTicks: 12000, onTick: (t) => { if (process.argv[2] && t % 60 === 0 && t >= +process.argv[2]) { const s = d.state; const C = s.ents[3]; console.log(t, 'lift', (s.ents[0].y / 32).toFixed(2), 'crate', (C.x / 32).toFixed(2), (C.y / 32).toFixed(2), 'f', (s.players[0].x / 32).toFixed(2), (s.players[0].y / 32).toFixed(2), 'w', (s.players[1].x / 32).toFixed(2), (s.players[1].y / 32).toFixed(2)); } } });
    console.log(`recovery ok: ${name} (won at tick ${d.state.tick})`);
  } catch (e) {
    bad++;
    console.error(`recovery FAILED: ${name}: ${e.message}`);
  }
}
process.exit(bad ? 1 : 0);
