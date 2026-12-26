// Two High: plain scripts per player (see docs/SOLUTIONS.md), sequenced with flags.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait, waitFlag, runJump } from '../../kit.mjs';

const HALF = { fire: 11, water: 11, earth: 13, air: 10 };
export const on = (c, id) => c.ent(id).s.on === 1;
export const open = (c, id, px = 96) => c.ent(id).s.open >= px;
export const gone = (c, id) => c.ent(id).s.gone === 1;
const below = (c) => c.me.grounded === 1 && c.bottom === 18 * TILE; // on the floor of the pit hall
const cxOf = (c, who) => (c.player(who).x + HALF[who]) / TILE;

/** Climb onto a partner's head: stand beside them, jump straight up, steer over them on the way down. */
export function* mount(c, who, side = 1) {
  const p = () => c.player(who);
  yield* go(c, cxOf(c, who) + side * 1.0 - 0.5, { tol: 4, noHop: true });
  yield* wait(c, 3);
  for (let t = 0; t < 120; t++) {
    const d = cxOf(c, who) - c.cx / TILE;
    let b = t < 18 ? IN_JUMP : 0;
    if (c.bottom < p().y - 2 || (t > 4 && c.me.vy > 0)) b |= Math.abs(d) > 0.08 ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0;
    if (t > 6 && c.me.grounded && Math.abs(c.bottom - p().y) < 3) { yield* wait(c, 6); return; }
    yield b;
  }
  throw new Error(`${c.me.element} could not climb onto ${who} (at ${c.tx.toFixed(2)},${(c.bottom / TILE).toFixed(2)})`);
}
/** Jump off a carrier's head (or the floor) and steer to land on tile x. */
export function* hopTo(c, x, hold = 14) {
  const goal = x + 0.5;
  for (let t = 0; t < 200; t++) {
    const d = goal - c.cx / TILE;
    if (t > 4 && c.me.grounded) return;
    yield (t < hold ? IN_JUMP : 0) | (Math.abs(d) > 0.1 ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0);
  }
  throw new Error(`${c.me.element} did not land near ${x}`);
}
/** Over the sludge sill under the gate: a short run from x 19 and a jump at its edge, landing on x. */
export function* sill(c, x, from = 19.1, takeoff = 20.15) {
  yield* go(c, from, { noHop: true });
  yield* wait(c, 2);
  for (let t = 0; t < 60 && c.cx / TILE < takeoff; t++) yield IN_RIGHT;
  for (let t = 0; t < 200; t++) {
    const d = x + 0.5 - c.cx / TILE;
    if (t > 4 && c.me.grounded) return;
    yield (t < 14 ? IN_JUMP : 0) | (Math.abs(d) > 0.1 ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0);
  }
  throw new Error(`${c.me.element} did not land after the sill`);
}
/** Ride the draught up (Air, possibly carrying), then steer out onto the west bank. */
export function* rideUp(c) {
  yield* until(c, () => c.tx <= 1.6, IN_LEFT, 600, 'into the draught');
  yield* until(c, () => c.bottom < 9 * TILE, 0, 400, 'up the draught');
  yield* until(c, () => c.me.grounded === 1 && c.tx > 3.2 && c.bottom === 11 * TILE, IN_RIGHT, 300, 'out onto the west bank');
}

// ---- Earth: drop into the pit hall and hold the gate's heavy plate ----
const earth = function* (c) {
  yield* go(c, 13, { max: 300 });                       // off the west lip: alone, the bridge is not there
  yield* until(c, () => below(c), 0, 200, 'down into the pit hall');
  yield* go(c, 20);                                     // the post: the gate opens
  c.flag('post');
  yield* until(c, () => on(c, 'seat') && c.has('airBelow'), 0, 3000, 'the stone, and Air');
  yield* mount(c, 'air', 1);
  c.flag('earthUp');
  yield* waitFlag(c, 'atGate');
  yield* go(c, 19.5);                                   // walk off Air's head
  yield* sill(c, 23, 18.4, 20.3);                       // over the sill (Earth jumps short: a longer run)
  yield* go(c, 22);
};

// ---- Air: wait above for the first tower to cross, then fetch Earth ----
const air = function* (c) {
  yield* waitFlag(c, 'towerOver');
  yield* go(c, 13, { max: 300 });                       // alone: drops through
  yield* until(c, () => below(c), 0, 200, 'down into the pit hall');
  yield* go(c, 18.5);
  c.flag('airBelow');
  yield* waitFlag(c, 'earthUp');
  yield* rideUp(c);                                     // the draught lifts Air with Earth on her head
  yield* go(c, 17.3);                                   // the second tower over the bridge
  c.flag('atGate');
  yield* until(c, () => c.player('earth').inDoor === 1, 0, 400, 'Earth home');
  yield* sill(c, 24);
  yield* go(c, 23);
};

// ---- Fire: carry Water over the bridge, then over the lava ----
const fire = function* (c) {
  yield* waitFlag(c, 'waterUp');
  yield* go(c, 17.3);                                   // the tower builds the bridge under itself
  c.flag('towerOver');
  yield* waitFlag(c, 'waterOff');
  yield* until(c, () => open(c, 'gate'), 0, 1200, 'the gate (Earth on the post)');
  yield* sill(c, 23);                                   // over the sludge sill
  c.flag('fireThrough');
  yield* waitFlag(c, 'waterUp2');
  yield* until(c, () => gone(c, 'flames'), IN_RIGHT, 600, 'Water to put out the flames');
  yield* until(c, () => on(c, 'drop'), IN_RIGHT, 200, 'onto the plate');
  yield* until(c, () => on(c, 'seat'), 0, 300, 'the stone to fall onto its seat');
  yield* go(c, 25);
  c.flag('fireHome');
};

// ---- Water: ride Fire twice, put out the flames ----
const water = function* (c) {
  yield* mount(c, 'fire', -1);
  c.flag('waterUp');
  yield* until(c, () => c.has('towerOver'), 0, 1600, 'the far side of the bridge');
  yield* go(c, 19.5);                                   // walk off Fire's head
  yield* until(c, () => open(c, 'gate'), 0, 1200, 'the gate (Earth on the post)');
  yield* sill(c, 24);                                   // over the sludge sill
  yield* go(c, 25);
  c.flag('waterOff');
  yield* waitFlag(c, 'fireThrough');
  yield* mount(c, 'fire', 1);
  c.flag('waterUp2');
  yield* until(c, () => c.player('fire').x > 32 * TILE && c.player('fire').vx === 0, 0, 900, 'Fire at the flames');
  yield* until(c, () => gone(c, 'flames'), IN_RIGHT, 120, 'her hand on the flames');  // a step along his head
  yield* until(c, () => c.has('fireHome'), 0, 1200, 'Fire to carry her back');
  yield* hopTo(c, 26);
};

export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [],
  }],
  roles: {
    'fire,water,earth,air': {
      earth: 'Drops into the pit hall and holds the gate open from below until the stone takes over.',
      air: 'Stays behind, then drops down and carries Earth up the draught and over the bridge.',
      fire: 'Carries Water over the bridge and over the lava.',
      water: 'Rides Fire and puts out the flames in front of the stone.',
    },
  },
};
