// Wind Storeys: the intended solution. One shaft, three winds stacked in it (4.0 at the bottom, 2.0 in
// the middle, 0.9 at the top), all stilled while something heavy stands on the calm plate at the foot.
// Earth tops out at his storey (L1), Fire at his (L2), Air at the roof (the crawl, L3); only Earth can
// come back down while it blows, by a ground-pound dive.
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, until, wait, interact, waitFlag } from '../../kit.mjs';

const T = TILE;
export const SH = 19;                       // the shaft column
export const calmOn = (c) => c.ent('galeA').s.on === 0;
const H = { fire: 30, water: 30, earth: 30, air: 28 };
const W = { fire: 22, water: 22, earth: 26, air: 20 };
export const feet = (c, el) => { const p = c.player(el); return (p.y + H[el]) / T; };
export const inShaft = (c, el) => { const p = c.player(el); const cx = p.x + W[el] / 2; return cx > SH * T && cx < (SH + 1) * T; };
const landed = (c) => c.bottom / T >= 19.9 && c.me.grounded === 1;

/** Walk into the shaft and stand still in it until the wind has carried you to `row` (feet) or above. */
export function* rideTo(c, row, what, max = 900) {
  yield* go(c, SH, { tol: 3, noHop: true });
  yield* until(c, () => c.bottom / T <= row, 0, max, what);
}
/** Step west off the crawl into the dead shaft and fall straight down it. */
export function* dropDownShaft(c, what) {
  yield* until(c, () => c.cx < (SH + 1) * T - 12, IN_LEFT, 120, what);
  yield* until(c, () => landed(c), 0, 300, what);
}
/** Jump straight up for the gem overhead. */
export function* jumpFor(c, what) {
  yield* wait(c, 14, IN_JUMP);
  yield* until(c, () => c.me.grounded === 1, 0, 120, what);
}
/** Earth, at his storey: into the gale, and a ground pound dives him to the foot; he steps off onto the calm. */
export function* diveToCalm(c) {
  yield* until(c, () => inShaft(c, 'earth') && c.me.grounded === 0, IN_RIGHT, 300, 'earth into the gale');
  yield* wait(c, 10);
  yield* wait(c, 3, IN_DOWN);
  yield* until(c, () => landed(c), 0, 200, 'the dive to land');
  yield* until(c, () => calmOn(c), IN_LEFT, 120, 'earth onto the calm');
  yield* go(c, 18, { tol: 4, noHop: true });
}
/** Earth: from the foot (wind blowing), up the strong wind and off onto his storey. */
export function* earthUp(c, what = 'earth up the strong wind') {
  yield* rideTo(c, 14.2, what);
  yield* until(c, () => c.me.grounded === 1 && c.tx < 18.5, IN_LEFT, 200, 'earth onto his storey');
}

// ---- Fire --------------------------------------------------------------------------------------------
/** Round 1: once Air has spun the turbine, into the kiln to light the torch (it opens Earth's post room). */
export function* fireTorch(c) {
  yield* until(c, () => c.ent('kiln_door').s.open >= 64, 0, 1200, 'the kiln door');
  yield* go(c, 4, { noHop: true });
  yield* until(c, () => c.ent('torch').s.on === 1, IN_LEFT, 60, 'the torch');
}
/** Round 2: up first, to the top of the middle wind (his gem on his storey on the way), and wait there. */
export function* fireUpFirst(c, gem = true) {
  yield* rideTo(c, 8.2, 'fire to the top of the middle wind');
  if (gem) {
    yield* until(c, () => c.me.grounded === 1 && c.tx > 20.2, IN_RIGHT, 120, 'fire onto his storey');
    yield* go(c, 23, { noHop: true });
    yield* go(c, SH, { tol: 3, noHop: true });
    yield* until(c, () => c.bottom / T <= 8.2, 0, 300, 'fire back at the top of the middle wind');
  }
  c.flag('fire_waiting');
}
/** Carried up on Air's head, off into the crawl. */
export function* fireOffAir(c) {
  yield* until(c, () => c.bottom / T <= 2.0, 0, 600, 'Air to carry fire up');
  yield* until(c, () => c.tx >= 20.6, IN_RIGHT, 120, 'fire off Air into the crawl');
  c.flag('fire_up');
}
/** Through the niche gate (held by Earth's post), press the vault clock, and back out to `waitX`. */
export function* fireClock(c, waitX = 20.3) {
  yield* until(c, () => c.ent('niche_gate').s.open >= 30, 0, 2000, 'the niche gate');
  yield* go(c, 26, { noHop: true });
  yield* interact(c);
  yield* go(c, waitX, { tol: 4, noHop: true });
  c.flag('fire_out');
}
/** Down the dead shaft once Air has dropped past, and home into the vault. */
export function* fireDown(c) {
  yield* until(c, () => calmOn(c) && feet(c, 'air') > 5, 0, 1200, 'the calm');
  yield* dropDownShaft(c, 'fire down the dead shaft');
  yield* go(c, 25, { noHop: true });
}
/** Fire's script; `waitX` is where he waits for the calm after pressing the clock. */
export const makeFire = (waitX = 20.3) => function* (c) {
  yield* fireTorch(c);
  yield* waitFlag(c, 'air_down');
  yield* go(c, 17);
  yield* until(c, () => !calmOn(c), 0, 600, 'the wind back');
  yield* fireUpFirst(c);
  yield* fireOffAir(c);
  yield* fireClock(c, waitX);
  yield* fireDown(c);
};
export const fire = makeFire();

// ---- Air ---------------------------------------------------------------------------------------------
/** Round 1: up alone (her gem on the middle storey on the way), spin the turbine in the crawl, back into the shaft. */
export function* airTurbine(c, gem = true) {
  if (gem) {
    yield* rideTo(c, 9.6, 'air up past the strong wind');
    yield* until(c, () => c.me.grounded === 1 && c.tx > 20.2, IN_RIGHT, 120, 'air onto the middle storey');
    yield* go(c, 22.6, { noHop: true });
    yield* jumpFor(c, 'her gem');
    yield* go(c, SH, { tol: 3, noHop: true });
  } else {
    yield* go(c, SH, { tol: 3, noHop: true });
  }
  yield* until(c, () => c.bottom / T <= 2.0, 0, 300, 'air up the shaft');
  yield* until(c, () => c.ent('turbine').s.on === 1, IN_RIGHT, 120, 'the turbine');
  yield* until(c, () => inShaft(c, 'air'), IN_LEFT, 120, 'air back into the shaft');
  c.flag('air_top1');
}
/** Down the shaft in a calm, and aside into the bay east of the foot, out of the wind. */
export function* airDownToBay(c) {
  yield* until(c, () => calmOn(c), 0, 1200, 'the first calm');
  yield* until(c, () => landed(c), 0, 300, 'air down the dead shaft');
  yield* go(c, 20, { tol: 3, noHop: true });
  c.flag('air_down');
}
/** Round 2: in under Fire and carry him to the roof. */
export function* airCarry(c) {
  yield* waitFlag(c, 'fire_waiting');
  yield* rideTo(c, 2.9, 'air carrying fire up');
}
/** Down in the last calm, home into the vault. */
export function* airHome(c) {
  yield* waitFlag(c, 'fire_out');
  yield* until(c, () => calmOn(c), 0, 3000, 'the calm');
  yield* until(c, () => landed(c), 0, 300, 'air down the dead shaft');
  yield* go(c, 28, { noHop: true });
}
export const air = function* (c) {
  yield* airTurbine(c);
  yield* airDownToBay(c);
  yield* airCarry(c);
  yield* airHome(c);
};

// ---- Earth -------------------------------------------------------------------------------------------
/** Round 1: the first calm, to bring Air back down under Fire; then off it and out of Fire's way. */
export function* earthFirstCalm(c) {
  yield* waitFlag(c, 'air_top1');
  yield* go(c, 18, { tol: 4, noHop: true });
  yield* waitFlag(c, 'air_down');
  yield* go(c, 14, { noHop: true });
}
/** Round 2: up to his storey and onto the post (it opens Fire's niche gate). */
export function* earthToPost(c) {
  yield* waitFlag(c, 'fire_up');
  yield* earthUp(c);
  yield* go(c, 15, { noHop: true });
}
/** Once both are home, back up the wind to his own door (his gem over the post on the way). */
export function* earthHome(c) {
  yield* until(c, () => c.player('fire').inDoor && c.player('air').inDoor, 0, 900, 'both home');
  yield* earthUp(c, 'earth back up');
  yield* go(c, 15, { noHop: true });
  yield* jumpFor(c, 'his gem');
  yield* go(c, 13, { noHop: true });
}
export const earth = function* (c) {
  yield* earthFirstCalm(c);
  yield* earthToPost(c);
  yield* waitFlag(c, 'fire_out');
  yield* diveToCalm(c);
  yield* earthHome(c);
};

// ---- Shortcuts that must fail ------------------------------------------------------------------------
// 1. Air stays up after the turbine: nobody makes the first calm, and Fire rides up alone. The middle wind
//    stops him a storey short of the crawl and the top breeze never lifts him; from his storey's floor a
//    full jump into the shaft falls back.
const airStaysUp = function* (c) { yield* airTurbine(c, false); };
const fireAlone = function* (c) {
  yield* fireTorch(c);
  yield* until(c, () => c.player('earth').grounded === 1 && feet(c, 'earth') < 16, 0, 900, 'Earth up out of the shaft');
  yield* fireUpFirst(c, false);
  yield* until(c, () => c.me.grounded === 1 && c.tx > 20.2, IN_RIGHT, 120, 'fire onto his storey');
  for (let i = 0; i < 6; i++) {
    yield* go(c, 20.4, { tol: 4, noHop: true });
    yield* wait(c, 2, IN_LEFT | IN_JUMP);
    yield* until(c, () => c.bottom / T <= 2.0 || c.me.grounded === 1, IN_LEFT | IN_JUMP, 200, 'fire into the crawl');
    if (c.bottom / T <= 2.0) break;
    yield* until(c, () => c.me.grounded === 1 && c.tx > 20.2, IN_RIGHT, 300, 'fire back onto his storey');
  }
  yield* until(c, () => c.bottom / T <= 2.0, 0, 30, 'fire into the crawl on his own');
};
const earthIdle = function* (c) { yield* earthUp(c); yield* go(c, 15, { noHop: true }); };

// 2. Earth keeps his post and the two light players try to come down without a calm: the winds hold them.
const earthKeepsPost = function* (c) {
  yield* earthFirstCalm(c);
  yield* earthToPost(c);
  yield* wait(c, 3000);
};
const fireNoCalm = function* (c) {
  yield* fireTorch(c);
  yield* waitFlag(c, 'air_down');
  yield* go(c, 17);
  yield* until(c, () => !calmOn(c), 0, 600, 'the wind back');
  yield* fireUpFirst(c, false);
  yield* fireOffAir(c);
  yield* fireClock(c);
  yield* dropDownShaft(c, 'fire down a shaft that is still blowing');
};

// 3. Earth waits on the calm plate below instead of the post, so that he need not dive: then nothing opens
//    Fire's niche gate, and Air cannot hold it for him (a gate resting on Air is too low for Fire).
const earthWaitsBelow = function* (c) {
  yield* earthFirstCalm(c);
  yield* waitFlag(c, 'fire_up');
  yield* go(c, 18, { tol: 4, noHop: true });
  yield* wait(c, 3000);
};
const fireTriesGate = function* (c) {
  yield* fireTorch(c);
  yield* waitFlag(c, 'air_down');
  yield* go(c, 17);
  yield* until(c, () => !calmOn(c), 0, 600, 'the wind back');
  yield* fireUpFirst(c, false);
  yield* fireOffAir(c);
  yield* go(c, 26, { noHop: true, max: 600 });
};

// 4. Air props the niche gate so that Earth can leave his post early and wait on the calm: the gate comes
//    to rest on Air's head, too low for Fire to get back out under it.
const earthLeavesEarly = function* (c) {
  yield* earthFirstCalm(c);
  yield* earthToPost(c);
  yield* until(c, () => c.has('propped'), 0, 2000, 'Air in the gateway');
  yield* diveToCalm(c);
  yield* wait(c, 3000);
};
const fireBehindProp = function* (c) {
  yield* fireTorch(c);
  yield* waitFlag(c, 'air_down');
  yield* go(c, 17);
  yield* until(c, () => !calmOn(c), 0, 600, 'the wind back');
  yield* fireUpFirst(c, false);
  yield* fireOffAir(c);
  yield* until(c, () => c.ent('niche_gate').s.open >= 30, 0, 2000, 'the niche gate');
  yield* go(c, 26, { noHop: true });
  c.flag('fire_in');
  yield* interact(c);
  yield* until(c, () => c.has('propped') && calmOn(c), 0, 1200, 'the prop and the calm');
  yield* go(c, 20.3, { tol: 4, noHop: true, max: 600 });
};
const airProps = function* (c) {
  yield* airTurbine(c, false);
  yield* airDownToBay(c);
  yield* airCarry(c);
  yield* waitFlag(c, 'fire_in');
  yield* go(c, 23, { tol: 3, noHop: true });
  c.flag('propped');
  yield* wait(c, 3000);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'earth', 'air'],
    scripts: { fire, earth, air },
    shortcuts: [
      { name: 'Air stays up after the turbine and Fire rides up alone', scripts: { fire: fireAlone, earth: earthIdle, air: airStaysUp } },
      { name: 'Earth keeps his post and the others try to come down in the wind', scripts: { fire: fireNoCalm, earth: earthKeepsPost, air } },
      { name: 'Earth waits on the calm plate instead of riding up to his post', scripts: { fire: fireTriesGate, earth: earthWaitsBelow, air: function* (c) { yield* airTurbine(c, false); yield* airDownToBay(c); yield* airCarry(c); } } },
      { name: 'Air props the niche gate so Earth can wait below early', scripts: { fire: fireBehindProp, earth: earthLeavesEarly, air: airProps } },
    ],
  }],
  roles: { 'fire,earth,air': {
    fire: 'Lights the kiln torch, then rides up first so that Air can carry him to the clock in his lava niche.',
    earth: 'Makes the calms that bring the others down, and holds the niche gate from his storey before diving.',
    air: 'Spins the turbine for the kiln, comes back down, and carries Fire up through the top breeze.',
  } },
};
