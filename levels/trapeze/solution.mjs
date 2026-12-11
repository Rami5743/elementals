import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait } from '../../kit.mjs';

const RANGE = 5 * TILE; // the rope's travel, px
export const ropeDown = (c) => c.ent('rope').s.d >= RANGE - 1; // Fire's pan at the bottom, Air's at the top
export const cxOf = (p) => p.x + (p.element === 'fire' ? 11 : 10);

/** Is `top` standing on `bottom`'s head? */
export const onHead = (top, bottom) => top.grounded === 1 && Math.abs(top.y + (top.element === 'fire' ? 30 : 28) - bottom.y) < 3 &&
  Math.abs(cxOf(top) - cxOf(bottom)) < 22;

/** Climb onto the partner's head: jump straight up beside them, steer over once above. */
export function* climbOn(c, partner) {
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

/** Fire, step 1: carry Air down the hole and west along the lava tunnel; his gem on the way. */
export function* fireOut(c) {
  yield* until(c, () => onHead(c.player('air'), c.me), 0, 600, 'Air to climb on');
  yield* go(c, 27, { noHop: true });                       // into the hole
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE - 1, 0, 100, 'the lava');
  yield* go(c, 4, { noHop: true });                        // wade west into the far room
  yield* jumpUp(c);                                        // his gem, up under the room's roof
}

/** Fire, steps 2-3: Air up onto her shelf from his head, the lift, the torch, then onto his pan. */
export function* fireUpAndOn(c, tag = '') {
  yield* go(c, 11, { noHop: true });                       // under Air's shelf: she jumps up from his head
  c.flag('fire-under-shelf' + tag);
  yield* until(c, () => c.has('air-on-shelf' + tag), 0, 300, 'Air to jump up onto her shelf');
  yield* go(c, 2, { noHop: true });                        // onto the lift
  c.flag('fire-in-room' + tag);
  // Air spins the turbine on her shelf while the lift carries him up
  yield* until(c, () => c.ent('lift').s.d >= 18 * TILE - 1, 0, 600, 'the lift to the top');
  yield* go(c, 15, { noHop: true });                       // along the corridor, past the torch
  c.flag('fire-up' + tag);
  // wait for Air on her pan, then step onto his: he sinks into the open sky, she rises
  yield* until(c, () => c.has('air-aboard' + tag), 0, 900, 'Air to board her pan');
  yield* go(c, 17, { noHop: true });
  yield* until(c, () => ropeDown(c), 0, 600, 'the rope to bottom out');
}

function* fireToPan(c) { yield* fireOut(c); yield* fireUpAndOn(c); }

/** Fire, steps 4-5: walk off the pan onto Air as she sinks under it; then the boat home. */
export function* fireCatchAndHome(c, tag = '') {
  yield* until(c, () => c.has('air-under' + tag), 0, 1200, 'Air to come under the pan');
  for (let t = 0; ; t++) {
    const a = c.player('air');
    if (onHead(c.me, a)) break;
    if (t > 200 || c.me.dead) throw new Error('fire missed the catch');
    const d = cxOf(a) - cxOf(c.me);
    yield c.me.grounded ? IN_RIGHT : d > 3 ? IN_RIGHT : d < -3 ? IN_LEFT : 0;
  }
  c.flag('fire-aboard' + tag);
  yield* until(c, () => c.player('air').grounded === 1, 0, 400, 'the pair to land');
  // jump down off Air's head; she climbs on; hop the hole and wade her over the last lava
  yield* go(c, 25, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 17 * TILE - 1, 0, 100, 'the floor');
  c.flag('fire-down' + tag);
  yield* until(c, () => onHead(c.player('air'), c.me), 0, 600, 'Air to climb on');
  yield* go(c, 26.2, { noHop: true });
  yield* hopOver(c, 28.6);
  yield* go(c, 37, { noHop: true });
  yield* until(c, () => c.has('air-home'), 0, 600, 'Air to get off');
}

/** Fire: the boat out, the counterweight, the passenger, the boat home. */
const fire = function* (c) {
  yield* fireOut(c);
  yield* fireUpAndOn(c);
  yield* fireCatchAndHome(c);
};

/** Air, steps 2-3: up onto her shelf from Fire's head, the turbine, her pan; her gem on the block top. */
export function* airShelfToLaunch(c, tag = '', gem = true) {
  yield* until(c, () => c.has('fire-under-shelf' + tag), 0, 1200, 'Fire to carry her under her shelf');
  // jump up from his head through the shelf
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 16 * TILE + 1 && !onHead(c.me, c.player('fire')), IN_JUMP, 60, 'the shelf');
  c.flag('air-on-shelf' + tag);
  yield* until(c, () => c.has('fire-in-room' + tag), 0, 600, 'Fire on the lift');
  yield* go(c, 8, { noHop: true });                        // the turbine: the lift carries Fire up
  yield* until(c, () => c.has('fire-up' + tag), 0, 900, 'Fire to reach the corridor');
  yield* go(c, 12, { noHop: true });                       // onto her pan
  c.flag('air-aboard' + tag);
  yield* until(c, () => ropeDown(c), 0, 600, 'the rope to lift her');
  if (gem) {
    // her gem lies on the block top: Fire's weight holds the rope where it is while she fetches it
    yield* go(c, 4, { noHop: true });
    yield* go(c, 11.6, { noHop: true });
  }
}

function* airToLaunch(c) { yield* climbOn(c, 'fire'); yield* airShelfToLaunch(c); }

/** Air, steps 4-5: glide in under Fire's pan, sink until he lands on her, carry him over, ride home. */
export function* airCatchAndHome(c, tag = '') {
  yield* wait(c, 5);
  let t = 0;
  while (c.tx < 19.6) { yield IN_RIGHT | IN_JUMP; if (++t > 400) throw new Error('air glide stalled'); }
  c.flag('air-under' + tag);
  yield* airCarryHome(c, tag);
}

/** Air, step 5: sink until Fire lands on her, carry him over to the far bank, then ride home on him. */
export function* airCarryHome(c, tag = '') {
  for (let t = 0; !c.has('fire-aboard' + tag); t++) { yield IN_JUMP; if (t > 300) throw new Error('fire never landed'); }
  // carry him over to the far bank and set down there
  yield* until(c, () => c.tx >= 23.6, IN_RIGHT | IN_JUMP, 400, 'over the far bank');
  yield* until(c, () => c.me.grounded === 1, IN_JUMP, 400, 'the far bank');
  yield* until(c, () => c.has('fire-down' + tag), 0, 200, 'Fire to step down');
  yield* go(c, 23.7, { noHop: true });
  yield* climbOn(c, 'fire');
  yield* until(c, () => c.player('fire').x > 36.6 * TILE, 0, 900, 'Fire to wade her over');
  yield* until(c, () => c.tx >= 37.9 && c.me.grounded === 1, IN_RIGHT, 200, 'her door');
  c.flag('air-home');
}

/** Air: the rider out, the turbine, the glider who catches, the rider home. */
const air = function* (c) {
  yield* climbOn(c, 'fire');
  yield* airShelfToLaunch(c);
  yield* airCatchAndHome(c);
};

// ---- Shortcuts that must fail -------------------------------------------------------------

/** Air glides over to the far bank alone and waits there. */
const airGlidesAlone = function* (c) {
  yield* airToLaunch(c);
  yield* wait(c, 5);
  yield* until(c, () => c.tx >= 23.8, IN_RIGHT | IN_JUMP, 600, 'over the far bank');
  yield* until(c, () => c.me.grounded === 1, IN_JUMP, 400, 'the far bank');
  yield* go(c, 24, { noHop: true });
  yield* wait(c, 3000);
};
/** From the lava under the chasm, try to jump up onto the far bank again and again, then go home. */
function* fireTriesTheBankFromTheLava(c) {
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE - 1, 0, 200, 'the lava under the chasm');
  yield* go(c, 22.4, { noHop: true });
  for (let i = 0; i < 8 && c.bottom > 17 * TILE; i++) {
    for (let t = 0; t < 40; t++) yield IN_RIGHT | (t < 20 ? IN_JUMP : 0);
    yield* until(c, () => c.me.grounded === 1, 0, 60, 'landing');
    if (c.bottom > 17 * TILE) yield* go(c, 22.4, { noHop: true });
  }
  if (c.bottom > 17 * TILE) throw new Error('fire is stranded in the lava under the chasm: he never got up onto the far bank');
  yield* go(c, 26.2, { noHop: true });
  yield* hopOver(c, 28.6);
  yield* go(c, 37, { noHop: true });
}
/** Fire walks off his pan with Right held, as far as a fall carries him, and makes for the bank. */
const fireWalksOffToTheBank = function* (c) {
  yield* fireToPan(c);
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 9 * TILE, IN_RIGHT, 300, 'somewhere to land');
  yield* fireTriesTheBankFromTheLava(c);
};
/** Fire jumps off his pan as far right as he can, and makes for the bank. */
const fireJumpsOffToTheBank = function* (c) {
  yield* fireToPan(c);
  yield* until(c, () => c.me.grounded === 1 && c.me.y > 9 * TILE, IN_RIGHT | IN_JUMP, 300, 'somewhere to land');
  yield* fireTriesTheBankFromTheLava(c);
};
/** Fire lights the torch, rides the lift back down and carries Air home through the lava tunnel. */
const fireComesBackByTheTunnel = function* (c) {
  yield* until(c, () => onHead(c.player('air'), c.me), 0, 600, 'Air to climb on');
  yield* go(c, 27, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE - 1, 0, 100, 'the lava');
  yield* go(c, 11, { noHop: true });
  c.flag('fire-under-shelf');
  yield* until(c, () => c.has('air-on-shelf'), 0, 300, 'Air onto her shelf');
  yield* go(c, 2, { noHop: true });
  c.flag('fire-in-room');
  yield* until(c, () => c.ent('lift').s.d >= 18 * TILE - 1, 0, 600, 'the lift to the top');
  yield* go(c, 15, { noHop: true });                       // the torch is lit now
  yield* go(c, 2, { noHop: true });                        // back onto the lift
  c.flag('fire-back-on-lift');
  yield* until(c, () => c.ent('lift').s.d <= 0 && c.me.grounded === 1, 0, 600, 'the lift to come down');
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
  yield* until(c, () => c.has('fire-under-shelf'), 0, 1200, 'Fire under her shelf');
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 16 * TILE + 1 && !onHead(c.me, c.player('fire')), IN_JUMP, 60, 'the shelf');
  c.flag('air-on-shelf');
  yield* until(c, () => c.has('fire-in-room'), 0, 600, 'Fire on the lift');
  yield* go(c, 8, { noHop: true });
  yield* until(c, () => c.has('fire-back-on-lift'), 0, 1200, 'Fire back on the lift');
  yield* go(c, 10.5, { noHop: true });                     // off the turbine: the lift brings him down
  yield* wait(c, 3000);
};

/** The obvious plan: Air carries Fire up onto her shelf and her pan, and they wait for the rope to lift them. */
const fireRidesAirToHerPan = function* (c) {
  yield* until(c, () => onHead(c.player('air'), c.me), 0, 600, 'Air to climb on');
  yield* go(c, 27, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE - 1, 0, 100, 'the lava');
  yield* go(c, 6, { noHop: true });                        // into the far room
  c.flag('fire-in-room');
  yield* until(c, () => c.has('air-under-shelf'), 0, 600, 'Air to get under her shelf');
  yield* go(c, 10, { noHop: true });
  yield* climbOn(c, 'air');                                // onto Air's head
  c.flag('fire-on-air');
  yield* until(c, () => c.has('air-jumped'), 0, 600, 'Air to jump with him');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
  if (c.bottom <= 16 * TILE + 1) yield* go(c, 12, { noHop: true }); // up on the shelf: onto her pan
  yield* until(c, () => c.bottom <= 12 * TILE, 0, 900, 'the rope to lift him');
};
const airCarriesFireToHerPan = function* (c) {
  yield* climbOn(c, 'fire');
  yield* until(c, () => c.has('fire-in-room'), 0, 1200, 'Fire to wade to the far room');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE - 1, IN_RIGHT, 100, 'the room floor');
  yield* go(c, 11, { noHop: true });
  c.flag('air-under-shelf');
  yield* until(c, () => c.has('fire-on-air'), 0, 600, 'Fire to climb on');
  for (let t = 0; t < 20; t++) yield IN_JUMP | (t > 6 ? IN_RIGHT : 0); // a full jump with Fire aboard
  c.flag('air-jumped');
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
  for (let i = 0; i < 6 && c.bottom > 16 * TILE + 1; i++) { // and again, alone, for the shelf
    for (let t = 0; t < 20; t++) yield IN_JUMP;
    yield* until(c, () => c.me.grounded === 1, 0, 200, 'landing');
  }
  if (c.bottom <= 16 * TILE + 1) yield* go(c, 12, { noHop: true });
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
