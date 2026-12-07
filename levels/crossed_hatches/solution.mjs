// Crossed Hatches: every way down is a hatch that only somebody else can open.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait } from '../../kit.mjs';

const gone = (c, id) => c.ent(id).s.gone === 1;
const feet = (c) => c.bottom / TILE;
const isOpen = (c, id) => c.ent(id).s.open >= TILE - 4;
const lit = (c) => c.ent('torch').s.on === 1;

/** Walk to tile x, hopping over anything in the way (a step, a one-tile hole). */
function* bound(c, x, hold = 14, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 6 && c.me.grounded === 1) return;
    if (c.me.grounded === 1) h = hold;
    yield (d > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
}

/** Stand still until feet are on a floor deeper than row y. */
function* landBelow(c, y, max = 300) {
  yield* until(c, () => c.me.grounded === 1 && feet(c) > y, 0, max, `${c.me.element} to land below row ${y}`);
}

const fireAt = (c, x0, x1) => c.player('fire').x > x0 * TILE && c.player('fire').x < x1 * TILE;
const fireThroughTunnel = (c) => fireAt(c, 26.5, 29) && c.player('fire').y < 9 * TILE;
const galeOn = (c) => c.ent('gale').s.on === 1;

function* air(c) {
  // Her seat opens Fire's tunnel but shuts Water's crawl: Water has to be through first.
  yield* until(c, () => c.player('water').x > 25.7 * TILE, 0, 3000, 'Water past the sluice');
  yield* go(c, 4); // into her mist: the seat opens the lava tunnel
  yield* until(c, () => fireThroughTunnel(c), 0, 3000, 'Fire through the tunnel');
  // Her own hatch, down into the mist tunnel under the hall, opens while Fire stands at home.
  yield* go(c, 1);
  yield* until(c, () => feet(c) > 10.5 && c.me.grounded === 1, 0, 3000, 'her hatch, and down it');
  yield* go(c, 5); // the perch: it opens the drain in the pocket floor, and the weir in the tunnel below
  yield* until(c, () => c.player('water').y > 12 * TILE && c.player('water').x < 13.4 * TILE, 0, 3000, 'Water down the drain and past the weir');
  yield* go(c, 9); // onto her flames
  yield* until(c, () => gone(c, 'airflames'), 0, 3000, 'Water to put out her flames from below');
  yield* until(c, () => c.me.grounded === 1 && feet(c) > 13.9, 0, 300, 'Air down onto the grating');
  yield* until(c, () => feet(c) > 15, IN_DOWN, 60, 'Air through the grating');
  yield* landBelow(c, 18.5);
  yield* go(c, 5); // her gem is up under the roof of her room: a jump only she has
  yield* until(c, () => c.me.y < 15.6 * TILE, IN_JUMP, 60, 'Air up to her gem');
  yield* landBelow(c, 18.5);
  yield* go(c, 3); // the deck: it blows the gale for Fire and opens his tunnel again
  yield* until(c, () => lit(c) && fireAt(c, 0, 17) && c.player('fire').y > 5 * TILE && c.player('fire').y < 9 * TILE, 0, 4000, 'Fire back in the hall');
  yield* until(c, () => fireAt(c, 18, 40), 0, 2000, 'Fire through the tunnel again');
  yield* until(c, () => isOpen(c, 'sill'), 0, 600, 'her door, opened by the torch');
  yield* go(c, 1);
}

function* water(c) {
  yield* until(c, () => isOpen(c, 'trap'), 0, 1200, 'Fire to light the lamp over her hatch');
  yield* go(c, 12);
  yield* landBelow(c, 10.5);
  yield* go(c, 28);
  yield* until(c, () => fireThroughTunnel(c), 0, 3000, 'Fire on his hatch');
  yield* until(c, () => gone(c, 'flames'), IN_JUMP, 60, 'the flames to go out'); // jump into them from below
  yield* landBelow(c, 10.5);
  yield* go(c, 27); // onto the drain in the pocket floor
  yield* until(c, () => feet(c) > 12.5, 0, 3000, 'Air on her perch, opening the drain under her');
  yield* landBelow(c, 13.5);
  yield* go(c, 9); // the cell under Air's flames
  yield* until(c, () => gone(c, 'airflames'), IN_JUMP, 60, "Air's flames to go out"); // from below again
  yield* landBelow(c, 13.5);
  yield* go(c, 11); // out of the cell, from under Air
  // Back east through the weir (open again once Air is on her deck) to the valve in her own water:
  // the gale wants the valve and the deck at once.
  yield* until(c, () => isOpen(c, 'weir'), 0, 3000, 'Air on her deck, opening the weir');
  yield* go(c, 28);
  yield* until(c, () => c.player('fire').y < 4 * TILE, 0, 3000, 'Fire up the gale');
  yield* go(c, 12);
}

function* fire(c) {
  yield* go(c, 14); // over Water's hatch to the lamp: lighting it opens her hatch
  yield* until(c, () => isOpen(c, 'trap'), 0, 120, 'the hatch to open');
  // His gem lies in the nook under her hatch: the drop is harmless for him, and he jumps out.
  yield* until(c, () => c.player('water').x > 13.5 * TILE, 0, 600, 'Water on into her crawl');
  yield* go(c, 12);
  yield* landBelow(c, 9.5);
  for (let t = 0; t < 120 && !(t > 5 && c.me.grounded === 1 && feet(c) < 9.1); t++) yield (t < 16 ? IN_JUMP : 0) | (t > 10 ? IN_RIGHT : 0);
  yield* until(c, () => isOpen(c, 'gate'), 0, 1200, 'the gate to the lava tunnel');
  yield* go(c, 28); // through the lava tunnel onto the flames
  yield* until(c, () => gone(c, 'flames'), 0, 2000, 'Water to put out the flames');
  yield* until(c, () => c.me.grounded === 1 && feet(c) > 10.5, 0, 200, 'Fire to come down');
  yield* until(c, () => c.player('water').x < 27.7 * TILE, 0, 600, 'Water out of the way');
  // Home, in the lava by his door: standing there opens Air's hatch. The gale is still.
  yield* go(c, 30);
  yield* until(c, () => galeOn(c), 0, 4000, 'Air on her deck, blowing the gale');
  // Along the lava to the gale, up it, and back along the corridor past the torch.
  yield* until(c, () => c.me.y < 3.6 * TILE, IN_RIGHT, 600, 'Fire up the gale');
  yield* until(c, () => c.me.grounded === 1 && c.tx < 34.5, IN_LEFT, 200, 'Fire into the corridor');
  yield* go(c, 6); // and down the hole into the hall
  yield* landBelow(c, 8.5);
  yield* go(c, 11);
  yield* bound(c, 13); // over Water's open hatch
  yield* go(c, 28);
  yield* landBelow(c, 10.5);
  yield* go(c, 31);
}

// ---- Shortcuts that must fail ----

/** Air sits in her mist for good, holding the tunnel open. */
function* airHoldsTheSeat(c) {
  yield* go(c, 4);
  yield* until(c, () => false, 0, 6000, 'nothing');
}

/** Water walks the lava tunnel to put the flames out from above. */
function* waterTakesTheTunnel(c) {
  yield* until(c, () => isOpen(c, 'gate'), 0, 600, 'the gate');
  yield* go(c, 28);
}

/** Air goes for her hatch straight away. */
function* airGoesEarly(c) {
  yield* go(c, 1);
  yield* until(c, () => false, 0, 6000, 'a hatch that only the torch opens');
}

/** Air takes her hatch the moment the torch is lit, and never goes back to her seat. */
function* airDropsOnTheTorch(c) {
  yield* go(c, 4);
  yield* until(c, () => fireAt(c, 26.5, 29) && c.player('fire').y < 9 * TILE, 0, 3000, 'Fire through the tunnel');
  yield* go(c, 2);
  yield* until(c, () => lit(c), 0, 4000, 'the torch');
  yield* go(c, 1);
  yield* landBelow(c, 18.5);
  yield* go(c, 8);
}

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'air'],
      scripts: { fire, water, air },
      shortcuts: [
        { name: 'Water walks the lava tunnel to put the flames out from above', scripts: { air: airHoldsTheSeat, water: waterTakesTheTunnel }, maxTicks: 1500 },
        { name: 'Air takes her hatch before the torch is lit', scripts: { air: airGoesEarly }, maxTicks: 1500 },
        { name: 'Air sits in her seat straight away and stays', scripts: { fire, water, air: airHoldsTheSeat }, maxTicks: 4000 },
        { name: 'Air goes for her hatch as soon as the torch is lit, instead of opening the tunnel again', scripts: { fire, water, air: airDropsOnTheTorch }, maxTicks: 4000 },
      ],
    },
  ],
  roles: {
    'fire,water,air': {
      fire: 'Lights the lamp that opens Water\'s trapdoor, waits on his flames to be let down, then rides the gale round past the torch and comes back through the tunnel.',
      water: 'Goes down first and puts out the flames under Fire by jumping into them from underneath.',
      air: 'Sits in her mist seat to open the lava tunnel, twice, and only once Water is past the sluice; she goes down last, when Fire is home.',
    },
  },
};
