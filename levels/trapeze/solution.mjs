import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait } from '../../kit.mjs';

const RANGE = 5 * TILE; // the rope's travel, px
const ropeDown = (c) => c.ent('rope').s.d >= RANGE - 1; // Fire's pan at the bottom, Air's at the top
const cxOf = (p) => p.x + (p.element === 'fire' ? 11 : 10);

/** Is `top` standing on `bottom`'s head? */
const onHead = (top, bottom) => top.grounded === 1 && Math.abs(top.y + (top.element === 'fire' ? 30 : 28) - bottom.y) < 3 &&
  Math.abs(cxOf(top) - cxOf(bottom)) < 22;

/** Climb onto the partner's head: jump straight up beside them, steer over once above. */
function* climbOn(c, partner) {
  yield* until(c, () => c.me.grounded === 1, 0, 100, 'ground');
  for (let t = 0; t < 120; t++) {
    const p = c.player(partner);
    if (onHead(c.me, p)) return;
    const d = cxOf(p) - cxOf(c.me);
    const above = c.me.y + 28 < p.y;
    yield (t < 20 ? IN_JUMP : 0) | (above ? (d > 2 ? IN_RIGHT : d < -2 ? IN_LEFT : 0) : 0);
  }
  throw new Error(`${c.me.element} could not climb onto ${partner}`);
}

/** A straight-up jump, back down where it started. */
function* jumpUp(c) {
  for (let t = 0; t < 14; t++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
}

/** Hop right over a one-tile hole with a partner on the head. */
function* hopOver(c, toX) {
  yield IN_RIGHT | IN_JUMP;
  for (let t = 0; t < 80; t++) {
    if (t > 3 && c.me.grounded === 1) break;
    yield (t < 12 ? IN_JUMP : 0) | (c.tx < toX ? IN_RIGHT : 0);
  }
}

/** Fire, steps 1-3: carry Air out through the lava tunnel, ride the lift up, step onto his pan. */
function* fireToPan(c) {
  // 1. Air climbs on; carry her down the hole and west along the lava tunnel
  yield* until(c, () => onHead(c.player('air'), c.me), 0, 600, 'Air to climb on');
  yield* go(c, 27, { noHop: true });                       // into the hole
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE - 1, 0, 100, 'the lava');
  yield* go(c, 4, { noHop: true });                        // wade west into the far room
  yield* jumpUp(c);                                        // his gem, up under the room's roof
  yield* go(c, 2, { noHop: true });                        // onto the lift
  c.flag('fire-in-room');
  // 2. Air steps off onto the turbine and keeps it spinning while the lift carries him up
  yield* until(c, () => c.ent('lift').s.d >= 17 * TILE - 1, 0, 600, 'the lift to the top');
  yield* go(c, 14, { noHop: true });                       // along the corridor, past the torch
  c.flag('fire-up');
  // 3. wait for Air to board her pan, then step onto his: he sinks into the open, she rises
  yield* until(c, () => c.has('air-aboard'), 0, 900, 'Air to board her pan');
  yield* go(c, 16, { noHop: true });
  yield* until(c, () => ropeDown(c), 0, 600, 'the rope to bottom out');
}

/** Fire: the boat out, the counterweight, the passenger, the boat home. */
const fire = function* (c) {
  yield* fireToPan(c);
  // 4. when Air glides in under the pan, walk off it and steer onto her head
  yield* until(c, () => c.has('air-under'), 0, 1200, 'Air to come under the pan');
  for (let t = 0; ; t++) {
    const a = c.player('air');
    if (onHead(c.me, a)) break;
    if (t > 200 || c.me.dead) throw new Error('fire missed the catch');
    const d = cxOf(a) - cxOf(c.me);
    yield c.me.grounded ? IN_RIGHT : d > 3 ? IN_RIGHT : d < -3 ? IN_LEFT : 0;
  }
  c.flag('fire-aboard');
  yield* until(c, () => c.player('air').grounded === 1, 0, 400, 'the pair to land');
  // 5. jump down off Air's head; she climbs on; hop the hole and wade her over the last lava
  yield* go(c, 25, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 17 * TILE - 1, 0, 100, 'the floor');
  c.flag('fire-down');
  yield* until(c, () => onHead(c.player('air'), c.me), 0, 600, 'Air to climb on');
  yield* go(c, 26.2, { noHop: true });
  yield* hopOver(c, 28.6);
  yield* go(c, 37, { noHop: true });
  yield* until(c, () => c.has('air-home'), 0, 600, 'Air to get off');
};

/** Air, steps 1-3: ride Fire out, hold the turbine for his lift, board her pan and be lifted. */
function* airToLaunch(c) {
  yield* climbOn(c, 'fire');
  yield* until(c, () => c.has('fire-in-room'), 0, 1200, 'Fire to wade to the far room');
  // step off his head onto the turbine
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE - 1, IN_RIGHT, 100, 'the room floor');
  yield* go(c, 7, { noHop: true });
  c.flag('air-at-turbine');
  yield* until(c, () => c.has('fire-up'), 0, 900, 'Fire to reach the corridor');
  // up through the shelf, onto her pan
  yield* go(c, 9.6, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 17 * TILE + 1, (c.tx < 10.4 ? IN_RIGHT : 0) | IN_JUMP, 60, 'the shelf');
  yield* go(c, 12, { noHop: true });
  c.flag('air-aboard');
  yield* until(c, () => ropeDown(c), 0, 600, 'the rope to lift her');
  // her gem lies on the block top: Fire's weight holds the rope up while she fetches it
  yield* go(c, 4, { noHop: true });
  yield* go(c, 11.6, { noHop: true });
}

/** Air: the rider out, the turbine, the glider who catches, the rider home. */
const air = function* (c) {
  yield* airToLaunch(c);
  yield* wait(c, 5);
  // launch: jump and glide right, then sink under Fire's pan
  let t = 0;
  while (c.tx < 17.4) { yield IN_RIGHT | IN_JUMP; if (++t > 400) throw new Error('air glide stalled'); }
  c.flag('air-under');
  for (t = 0; !c.has('fire-aboard'); t++) { yield IN_JUMP; if (t > 300) throw new Error('fire never landed'); }
  // carry him over to the far bank and set down there
  yield* until(c, () => c.tx >= 22.5, IN_RIGHT | IN_JUMP, 400, 'over the far bank');
  yield* until(c, () => c.me.grounded === 1, IN_JUMP, 400, 'the far bank');
  yield* until(c, () => c.has('fire-down'), 0, 200, 'Fire to step down');
  yield* go(c, 23.6, { noHop: true });
  yield* climbOn(c, 'fire');
  yield* until(c, () => c.player('fire').x > 36.6 * TILE, 0, 900, 'Fire to wade her over');
  yield* until(c, () => c.tx >= 37.9 && c.me.grounded === 1, IN_RIGHT, 200, 'her door');
  c.flag('air-home');
};


// ---- Shortcuts that must fail -------------------------------------------------------------

/** Air glides over to the far bank alone and waits there. */
const airGlidesAlone = function* (c) {
  yield* airToLaunch(c);
  yield* wait(c, 5);
  yield* until(c, () => c.me.grounded === 1 && c.tx > 20, IN_RIGHT | IN_JUMP, 600, 'the far bank');
  yield* go(c, 24, { noHop: true });
  yield* wait(c, 3000);
};
/** Fire walks off his pan with Right held, as far as a fall carries him. */
const fireWalksOffToTheBank = function* (c) {
  yield* fireToPan(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 17 * TILE - 1, IN_RIGHT, 300, 'the far bank');
  yield* go(c, 37, { noHop: true });
};
/** Fire jumps off his pan as far right as he can. */
const fireJumpsOffToTheBank = function* (c) {
  yield* fireToPan(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 17 * TILE - 1, IN_RIGHT | IN_JUMP, 300, 'the far bank');
  yield* go(c, 37, { noHop: true });
};
/** Fire lights the torch, rides the lift back down and carries Air home through the lava tunnel. */
const fireComesBackByTheTunnel = function* (c) {
  yield* until(c, () => onHead(c.player('air'), c.me), 0, 600, 'Air to climb on');
  yield* go(c, 27, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE - 1, 0, 100, 'the lava');
  yield* go(c, 2, { noHop: true });
  c.flag('fire-in-room');
  yield* until(c, () => c.ent('lift').s.d >= 17 * TILE - 1, 0, 600, 'the lift to the top');
  yield* go(c, 14, { noHop: true });                       // the torch is lit now
  yield* go(c, 2, { noHop: true });                        // back onto the lift
  c.flag('fire-back-on-lift');
  yield* until(c, () => c.ent('lift').s.d <= 0 && c.me.grounded === 1, 0, 600, 'the lift to come down');
  c.flag('fire-down-again');
  yield* go(c, 27, { noHop: true });                       // under the hole, alone: nothing on his head
  for (let i = 0; i < 12; i++) {                           // try to jump up out of it, again and again
    yield* wait(c, 4);
    for (let t = 0; t < 40; t++) yield IN_JUMP;
    yield* wait(c, 30);
    if (c.bottom <= 17 * TILE) break;
  }
  yield* until(c, () => c.bottom <= 17 * TILE && c.me.grounded === 1, 0, 30, 'the far bank, up through the hole');
  yield* go(c, 37, { noHop: true });
};
const airHelpsThroughTheTunnel = function* (c) {
  yield* climbOn(c, 'fire');
  yield* until(c, () => c.has('fire-in-room'), 0, 1200, 'Fire to wade to the far room');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE - 1, IN_RIGHT, 100, 'the room floor');
  yield* go(c, 7, { noHop: true });
  yield* until(c, () => c.has('fire-back-on-lift'), 0, 1200, 'Fire back on the lift');
  // off the turbine (the lift brings him down) and out of his way, west of the lift shaft
  yield* until(c, () => c.tx <= 1.6, IN_LEFT | (c.me.grounded ? IN_JUMP : 0), 200, 'the corner');
  yield* until(c, () => c.has('fire-down-again'), 0, 900, 'Fire to come down');
  yield* wait(c, 3000);
};

/** The obvious plan: Air carries Fire up onto her own pan, and they wait for the rope to lift them both. */
const fireRidesAirToHerPan = function* (c) {
  yield* until(c, () => onHead(c.player('air'), c.me), 0, 600, 'Air to climb on');
  yield* go(c, 27, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE - 1, 0, 100, 'the lava');
  yield* go(c, 6, { noHop: true });                        // into the far room
  c.flag('fire-in-room');
  yield* until(c, () => c.has('air-under-fire'), 0, 600, 'Air to get under the shelf');
  yield* go(c, 8, { noHop: true });
  yield* climbOn(c, 'air');                                // onto Air's head
  c.flag('fire-on-air');
  yield* until(c, () => c.has('stack-on-pan'), 0, 900, 'Air to carry him onto her pan');
  yield* until(c, () => c.bottom <= 13 * TILE, 0, 600, 'the rope to lift them both');
};
const airCarriesFireToHerPan = function* (c) {
  yield* climbOn(c, 'fire');
  yield* until(c, () => c.has('fire-in-room'), 0, 1200, 'Fire to wade to the far room');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE - 1, IN_RIGHT, 100, 'the room floor');
  yield* go(c, 9.2, { noHop: true });
  c.flag('air-under-fire');
  yield* until(c, () => c.has('fire-on-air'), 0, 600, 'Fire to climb on');
  // jump up through the shelf with Fire aboard, then walk onto her pan
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 17 * TILE + 1, (c.tx < 10.4 ? IN_RIGHT : 0) | IN_JUMP, 60, 'the shelf, with Fire aboard');
  yield* go(c, 12, { noHop: true });
  c.flag('stack-on-pan');
  yield* wait(c, 3000);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'air'],
      scripts: { fire, air },
      shortcuts: [
        { name: 'Fire walks off his pan and falls to the far bank', scripts: { fire: fireWalksOffToTheBank, air: airGlidesAlone } },
        { name: 'Fire jumps off his pan for the far bank', scripts: { fire: fireJumpsOffToTheBank, air: airGlidesAlone } },
        { name: 'Air carries Fire onto her pan, for the rope to lift them both', scripts: { fire: fireRidesAirToHerPan, air: airCarriesFireToHerPan } },
        { name: 'Fire lights the torch and comes home through the lava tunnel', scripts: { fire: fireComesBackByTheTunnel, air: airHelpsThroughTheTunnel } },
      ],
    },
  ],
  roles: {
    'fire,air': {
      fire: 'Carries Air over the lava both ways, and is the only weight that sends her up the rope; then he is the one she has to catch.',
      air: 'Spins the turbine that lifts Fire, rides the rope up, and catches him in mid-glide to fly him back.',
    },
  },
};
