// Sand Kite: plain scripts, one per player, sequenced with flags.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, leap, until, wait, waitFlag, climbOnto } from '../../kit.mjs';

const LIFT_TOP = 4 * TILE;
const WIDTH = { fire: 22, water: 22, earth: 26, air: 20 };
const atTop = (c, id) => c.ent(id).s.y <= LIFT_TOP + 0.5;
const atBottom = (c, id) => c.ent(id).s.y >= 19 * TILE - 0.5;
const deckUp = (c) => c.ent('deck').s.open <= 0;
const onHeadOf = (c, who) => {
  const p = c.player(who);
  return c.me.grounded === 1 && Math.abs(c.bottom - p.y) < 2 && Math.abs(c.cx - (p.x + WIDTH[who] / 2)) < 24;
};

/** A hopping walk: over the raised lift platforms in the hall. */
function* bound(c, x, hold = 12, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 6 && c.me.grounded === 1) return;
    if (c.me.grounded === 1) h = h > 0 ? h : hold;
    yield (d > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
    if (c.me.grounded === 1 && h <= 0) h = -3;
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
}

/** From beside a partner on the same floor: jump straight up, then steer onto their head. */
function* hopOnto(c, who) {
  const top = () => c.player(who).y;
  const px = () => c.player(who).x + WIDTH[who] / 2;
  let t = 0;
  const dir = px() > c.cx ? IN_RIGHT : IN_LEFT;
  for (let k = 0; k < 60 && Math.abs(px() - c.cx) > (WIDTH[who] + WIDTH[c.me.element]) / 2 + 1; k++) yield dir;
  for (; t < 20; t++) yield IN_JUMP | dir;
  for (; t < 120 && c.me.grounded !== 1; t++) {
    const d = px() - c.cx;
    yield IN_JUMP | (Math.abs(d) > 2 ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0);
  }
  if (!onHeadOf(c, who)) throw new Error(`${c.me.element} missed ${who}'s head (at ${c.tx.toFixed(2)}, ${(c.bottom / TILE).toFixed(2)}; ${who} at ${(c.player(who).x / TILE).toFixed(2)}, ${(c.player(who).y / TILE).toFixed(2)})`);
}

/** Stand centred on the partner's head (a stack that overhangs catches on the shaft wall). */
function* centreOn(c, who) {
  for (let t = 0; t < 120; t++) {
    const p = c.player(who);
    const d = (p.x + WIDTH[who] / 2) - c.cx;
    if (Math.abs(d) < 2) return;
    yield d > 0 ? IN_RIGHT : IN_LEFT;
  }
}

/** Air: walk off the launch ledge into the net column and hover down it (Jump held, no direction). */
function* kite(c, gemAfter = null) {
  yield* go(c, 13, { noHop: true });
  for (let t = 0; c.me.grounded === 1; t++) {
    if (t > 300) throw new Error('air could not walk off the launch ledge');
    yield IN_RIGHT;
  }
  for (let t = 0; t < 9; t++) yield c.cx < 15 * TILE ? IN_RIGHT : 0; // past the coyote ticks
  let n = 0; while (c.has(`kite${n}`)) n++;
  c.flag(`kite${n}`);
  for (let t = 0; c.me.grounded !== 1; t++) {
    if (t > 900) throw new Error('air did not land under the net');
    if (gemAfter && c.has(gemAfter)) { yield IN_JUMP | (c.cx < 20.7 * TILE ? IN_RIGHT : 0); continue; }
    yield IN_JUMP | (c.cx < 15 * TILE - 1 ? IN_RIGHT : 0); // glide, and hover once over the column
  }
}

/** A rider: step off the kite's head onto the deck, run through the tunnel, drop into the far hall. */
function* dismount(c, flag) {
  yield* waitFlag(c, flag);
  yield* until(c, () => deckUp(c), 0, 300, 'the deck to stand');
  yield* until(c, () => c.tx >= 23.6, IN_RIGHT, 300, 'the end of the deck');
  c.flag(`${c.me.element}Clear`);
  yield* until(c, () => c.tx >= 28.5, IN_RIGHT, 400, 'the tunnel');
  yield* until(c, () => c.bottom >= 20 * TILE - 1 && c.me.grounded === 1, IN_RIGHT, 300, 'the drop into the far hall');
}

/** Off the belt and into the near hall (the belt carries everyone who falls under the net). */
function* home(c) {
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE - 1, 0, 900, 'the foot of the net');
  yield* until(c, () => c.tx <= 12.5, IN_LEFT, 600, 'the belt home');
}

const LIFT = { A: { id: 'liftA', air: 2, rider: 3.5, second: 4 }, B: { id: 'liftB', air: 8.3, rider: 7, second: 7 } };

/**
 * The four scripts for a plan of flights. Each flight: { lift: 'A' | 'B', riders: [...] (bottom
 * first, on Air's head), miss: [...] (riders who stay aboard too long and come down with Air) }.
 * Lift A is held by Earth on the scale; lift B by Fire and Water in their pool seats.
 */
export function makeScripts(plan) {
  const last = plan.length - 1;
  const crossed = (el, i) => plan.slice(0, i).some((f) => f.riders.includes(el) && !(f.miss || []).includes(el));

  const air = function* (c) {
    for (let i = 0; i < plan.length; i++) {
      const f = plan[i], L = LIFT[f.lift];
      yield* until(c, () => atBottom(c, L.id), 0, 900, `${L.id} down`);
      if (c.tx > 9.6) { yield* go(c, 10.5); yield* leap(c, 5.6, 16); }
      if (f.lift === 'A' && c.tx > 4.6) { yield* go(c, 5.6, { tol: 4 }); }
      yield* leap(c, L.air, 12);
      yield* go(c, L.air, { tol: 1 });
      c.flag(`board${i}`);
      yield* waitFlag(c, `loaded${i}`);
      yield* until(c, () => atTop(c, L.id), 0, 900, `${L.id} to the top`);
      yield* kite(c, i === last ? `${f.riders[0]}Clear` : null);
      c.flag(`landed${i}`);
      yield* home(c);
    }
    yield* go(c, 5.4);
    yield* leap(c, 1, 16);
    yield* go(c, 1);
  };

  function rider(el) {
    return function* (c) {
      if (el === 'water') yield* jump(c, 0); // the gem over her head
      let gemDone = el !== 'earth';
      for (let i = 0; i < plan.length; i++) {
        const f = plan[i], L = LIFT[f.lift];
        const k = f.riders.indexOf(el);
        if (crossed(el, i)) {
          // already across: hold a seat for every lift B flight
          if (f.lift !== 'B' || el === 'earth') continue;
          const seat = el === 'fire' ? 37 : 26, wait_ = el === 'fire' ? 34 : 28;
          yield* go(c, wait_);
          yield* waitFlag(c, `loaded${i}`);
          yield* go(c, seat);
          yield* until(c, () => c.has(`landed${i}`) && (c.has(`${f.riders[0]}Clear`) || (f.miss || []).length), 0, 1500, 'the flight to end');
          if ((f.miss || []).length) yield* go(c, wait_);
          continue;
        }
        if (f.lift === 'A' && el === 'earth' && k < 0) {
          // the operator of lift A
          yield* waitFlag(c, `loaded${i}`);
          if (c.tx < 11.5) yield* bound(c, 12); else yield* go(c, 12);
          yield* waitFlag(c, `kite${i}`);
          yield* go(c, 10);
          if (!gemDone) { yield* leap(c, 8, 12); yield* jump(c, 0); gemDone = true; } // the gem over lift B
          yield* bound(c, 6);
          continue;
        }
        if (k < 0) continue;
        // a rider on flight i
        yield* waitFlag(c, k === 0 ? `board${i}` : `${f.riders[k - 1]}On${i}`);
        const below = k === 0 ? 'air' : f.riders[k - 1];
        if (el === 'earth') {
          if (c.tx > 6.5 && c.tx < 9.6) {} else yield* bound(c, 6);
          yield* leap(c, L.rider, 12);
          yield* go(c, L.rider, { tol: 2 });
          yield* hopOnto(c, below);
        } else {
          yield* bound(c, 5);
          yield* leap(c, k === 0 ? L.rider : L.second, 12);
          if (k > 0) yield* go(c, L.second, { tol: 2 });
          yield* climbOnto(c, below, 1);
        }
        yield* centreOn(c, below);
        c.flag(`${el}On${i}`);
        if (k === f.riders.length - 1) c.flag(`loaded${i}`);
        if ((f.miss || []).includes(el)) { yield* waitFlag(c, `landed${i}`); yield* home(c); continue; }
        // the one above steps off first; then step off onto the deck
        if (k < f.riders.length - 1) yield* until(c, () => c.has(`${f.riders[k + 1]}Off${i}`) || (f.miss || []).includes(f.riders[k + 1]), 0, 1500, 'the rider above');
        yield* waitFlag(c, `kite${i}`);
        yield* until(c, () => deckUp(c), 0, 300, 'the deck to stand');
        if (k < f.riders.length - 1) yield* wait(c, 6);
        c.flag(`${el}Off${i}`);
        yield* dismount(c, `kite${i}`);
      }
      // home
      if (el === 'fire') { yield* go(c, 32); yield* jump(c, 0); yield* go(c, 33); }
      if (el === 'water') yield* go(c, 30);
      if (el === 'earth') yield* go(c, 31);
    };
  }
  return { air, water: rider('water'), fire: rider('fire'), earth: rider('earth') };
}

export const PLAN = [
  { lift: 'A', riders: ['water', 'fire'] },
  { lift: 'B', riders: ['earth'] },
];
const { air, water, fire, earth } = makeScripts(PLAN);

// ---------------------------------------------------------------------------------------------
// Shortcuts that must fail.

/** Shared start of flight 1, up to the top of lift A (Earth on the scale). */
function* air1Up(c) {
  yield* leap(c, 2, 12);
  yield* go(c, 2, { tol: 1 });
  c.flag('airOnA');
  yield* waitFlag(c, 'stacked');
  yield* until(c, () => atTop(c, 'liftA'), 0, 900, 'lift A to the top');
  yield* go(c, 13, { noHop: true });
}
function* water1Up(c) {
  yield* waitFlag(c, 'airOnA');
  yield* go(c, 5);
  yield* leap(c, 3.5, 12);
  yield* climbOnto(c, 'air', 1);
  yield* centreOn(c, 'air');
  c.flag('waterOnAir');
  yield* until(c, () => c.has('fireOnWater'), 0, 600, 'Fire');
  c.flag('stacked');
}
function* fire1Up(c) {
  yield* waitFlag(c, 'waterOnAir');
  yield* bound(c, 5);
  yield* leap(c, 4, 12);
  yield* go(c, 4, { tol: 2 });
  yield* climbOnto(c, 'water', 1);
  yield* centreOn(c, 'water');
  c.flag('fireOnWater');
}
const earthHolds = function* (c) {
  yield* waitFlag(c, 'stacked');
  yield* go(c, 12);
  yield* until(c, () => false, 0, 6000, 'ever');
};
/** A rider who must end up in the far hall: fails (times out) if they never get there. */
function* reachFar(c, bits = IN_RIGHT) {
  yield* until(c, () => c.tx >= 28.5 && c.bottom >= 20 * TILE - 1, bits, 900, 'the far hall');
  yield* until(c, () => false, 0, 6000, 'ever');
}

// 1. Earth goes first: Air carries him up lift A while Fire and Water stand on the scale.
const s1air = function* (c) {
  yield* leap(c, 2, 12);
  yield* go(c, 2, { tol: 1 });
  c.flag('airOnA');
  yield* waitFlag(c, 'earthOnAir');
  yield* until(c, () => atTop(c, 'liftA'), 0, 1200, 'lift A to rise (only Earth is heavy enough for the scale)');
};
const s1earth = function* (c) {
  yield* waitFlag(c, 'airOnA');
  yield* bound(c, 5);
  yield* leap(c, 4, 12);
  yield* go(c, 4, { tol: 2 });
  yield* hopOnto(c, 'air');
  c.flag('earthOnAir');
  yield* until(c, () => false, 0, 6000, 'ever');
};
const s1fire = function* (c) { yield* waitFlag(c, 'earthOnAir'); yield* go(c, 12); yield* until(c, () => false, 0, 6000, 'ever'); };
const s1water = function* (c) { yield* waitFlag(c, 'earthOnAir'); yield* go(c, 11); yield* until(c, () => false, 0, 6000, 'ever'); };

// 2. No hovering: Air glides straight on towards the tunnel and the riders hold right all the way.
const s2air = function* (c) {
  yield* air1Up(c);
  for (let t = 0; c.me.grounded === 1 && t < 300; t++) yield IN_RIGHT;
  for (let t = 0; t < 9; t++) yield IN_RIGHT;
  c.flag('kite1');
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT | IN_JUMP, 900, 'landing');
  yield* until(c, () => false, 0, 6000, 'ever');
};
const s2water = function* (c) { yield* water1Up(c); yield* waitFlag(c, 'kite1'); yield* reachFar(c); };
const s2fire = function* (c) { yield* fire1Up(c); yield* waitFlag(c, 'kite1'); yield* reachFar(c); };

// 3. Everyone onto the deck: Air hovers, then lands on the deck with both riders, and they wait
//    there so that the riders can stroll into the tunnel afterwards.
const s3air = function* (c) {
  yield* air1Up(c);
  for (let t = 0; c.me.grounded === 1 && t < 300; t++) yield IN_RIGHT;
  for (let t = 0; t < 9; t++) yield IN_RIGHT;
  c.flag('kite1');
  yield* until(c, () => deckUp(c), IN_JUMP | (0), 120, 'the deck');
  yield* until(c, () => c.me.grounded === 1, IN_JUMP | IN_RIGHT, 300, 'landing on the deck');
  c.flag('onDeck');
  yield* until(c, () => false, 0, 6000, 'ever');
};
function* s3rider(c) {
  yield* waitFlag(c, 'onDeck');
  yield* wait(c, 120);
  yield* reachFar(c);
}
const s3water = function* (c) { yield* water1Up(c); yield* s3rider(c); };
const s3fire = function* (c) { yield* fire1Up(c); yield* s3rider(c); };

// 4. Air holds the net from the launch ledge: she stands at its very edge, leaning over the net
//    column, while the riders walk off her head towards the deck.
const s4air = function* (c) {
  yield* air1Up(c);
  for (let t = 0; t < 40; t++) yield c.cx < 13 * TILE + 26 ? IN_RIGHT : 0; // as far over the edge as she stands
  c.flag('kite1');
  yield* until(c, () => false, 0, 6000, 'ever');
};
const s4water = function* (c) { yield* water1Up(c); yield* waitFlag(c, 'kite1'); yield* wait(c, 20); yield* reachFar(c); };
const s4fire = function* (c) { yield* fire1Up(c); yield* waitFlag(c, 'kite1'); yield* reachFar(c); };

// 5. A tower out of the pit: the riders stay aboard, all three come down under the deck and try to
//    stack up there and jump for the tunnel lip.
const s5air = function* (c) {
  yield* air1Up(c);
  for (let t = 0; c.me.grounded === 1 && t < 300; t++) yield IN_RIGHT;
  for (let t = 0; t < 9; t++) yield IN_RIGHT;
  for (let t = 0; c.me.grounded !== 1 && t < 900; t++) yield IN_JUMP | (c.cx < 21 * TILE ? IN_RIGHT : 0);
  c.flag('down');
  // stand still under the lip so the others can climb up
  yield* until(c, () => c.tx >= 21, IN_RIGHT, 300, 'a place to stand under the lip (the belt carries her off)');
  yield* until(c, () => false, IN_RIGHT, 6000, 'ever');
};
const s5water = function* (c) {
  yield* water1Up(c);
  yield* waitFlag(c, 'down');
  yield* until(c, () => onHeadOf(c, 'air') && c.player('air').x > 20.5 * TILE, IN_RIGHT, 300, 'Air to stand still under the lip');
  yield* reachFar(c, IN_RIGHT | IN_JUMP);
};
const s5fire = function* (c) {
  yield* fire1Up(c);
  yield* waitFlag(c, 'down');
  yield* until(c, () => c.player('water').x > 20.5 * TILE, IN_RIGHT, 300, 'the tower');
  yield* reachFar(c, IN_RIGHT | IN_JUMP);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
      shortcuts: [
        { name: 'Earth crosses first, Fire and Water stand on the scale', scripts: { air: s1air, earth: s1earth, fire: s1fire, water: s1water }, maxTicks: 2500 },
        { name: 'Air glides straight over without hovering in the net', scripts: { air: s2air, earth: earthHolds, fire: s2fire, water: s2water }, maxTicks: 3000 },
        { name: 'Air lands on the deck with her riders and they wait there', scripts: { air: s3air, earth: earthHolds, fire: s3fire, water: s3water }, maxTicks: 3000 },
        { name: 'Air holds the net from the edge of the launch ledge', scripts: { air: s4air, earth: earthHolds, fire: s4fire, water: s4water }, maxTicks: 3000 },
        { name: 'The three climb out of the pit under the deck on each other', scripts: { air: s5air, earth: earthHolds, fire: s5fire, water: s5water }, maxTicks: 3000 },
      ],
    },
  ],
  roles: {
    'fire,water,earth,air': {
      air: 'The kite: carries the riders up and hovers down the net, which is what keeps the landing there.',
      earth: 'Holds the scale that sends lift A up; crosses last, on lift B.',
      fire: 'Rides the first flight, then sits in his lava seat to send lift B.',
      water: 'Rides the first flight, then sits in her water seat to send lift B.',
    },
  },
};
