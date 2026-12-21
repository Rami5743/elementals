// First Frost: Water + Air.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait, waitFlag } from '../../kit.mjs';

const onHead = (c, who) => {
  const p = c.player(who);
  return p.grounded === 1 && Math.abs(p.y + 30 - c.me.y) < 4 && Math.abs(p.x - c.me.x) < 20;
};
// Onto a partner's head: stand beside them (to the right), jump straight up, steer over once clear.
function* hopOnto(c, who) {
  const p = () => c.player(who);
  yield* go(c, (p().x + 10) / TILE + 1.1);
  for (let i = 0; i < 60; i++) {
    const above = c.bottom < p().y - 2;
    const d = (p().x + 10) - c.cx;
    yield (i < 14 ? IN_JUMP : 0) | (above && Math.abs(d) > 3 ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0);
    if (i > 4 && c.me.grounded === 1) break;
  }
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on ' + who);
  if (Math.abs(c.bottom - p().y) > 4) throw new Error(c.me.element + ' missed ' + who + "'s head");
}
// Stand on a partner's head, keeping centred on it, until pred().
function* ride(c, who, pred, max, what) {
  for (let t = 0; t < max; t++) {
    if (pred() && c.me.grounded === 1) return;
    const d = (c.player(who).x + 10) - c.cx;
    yield Math.abs(d) > 1.5 ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0;
  }
  throw new Error(c.me.element + ' timed out riding to ' + what);
}
const lakeFrozen = (c) => c.ent('sump').s.on === 1;

const nookOpen = (c) => c.ent('nook').s.open >= 150;
const gateOpen = (c) => c.ent('gate').s.open >= 60;
const at = (c, who, x0, x1, floor) => { const p = c.player(who); const cx = (p.x + 10) / TILE; return cx > x0 && cx < x1 && Math.abs(p.y + (who === 'air' ? 28 : 30) - floor * TILE) < 2 && p.grounded === 1; };

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // 1. Onto Air's head in the start hall, and up the breeze.
  yield* hopOnto(c, 'air');
  c.flag('aboard');
  yield* ride(c, 'air', () => c.bottom < 5.2 * TILE, 600, 'the top of the breeze');
  // 2. Off at the top, onto the frost shelf, onto the pad: the sump freezes.
  yield* wait(c, 20);
  for (let i = 0; i < 40; i++) yield IN_RIGHT | (i < 12 ? IN_JUMP : 0);
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 120, 'landing on the shelf');
  yield* go(c, 14);
  // 3. Hold the pad until Air is over the sump and down in the east hall, then step across to the key.
  yield* until(c, () => at(c, 'air', 21, 39, 20), 0, 1500, 'Air in the east hall');
  yield* go(c, 11);
  // 4. Keep the turbine room open until Air has spun the turbine and come out.
  yield* until(c, () => gateOpen(c) && c.player('air').x + 10 < 29 * TILE, 0, 1500, 'Air out of the turbine room');
  // 5. Back into the column and down: the breeze cannot hold Water.
  yield* until(c, () => c.cx < 10.6 * TILE, IN_LEFT, 200, 'the top of the breeze');
  yield* until(c, () => c.bottom > 14.5 * TILE && c.me.grounded === 1, 0, 400, 'the fall down the breeze');
  // 6. Onto Air's head when she is back; she ferries Water over the mist, through the open gate, home.
  yield* until(c, () => at(c, 'air', 7.5, 9.6, 15), 0, 1500, 'Air back in the start hall');
  yield* hopOnto(c, 'air');
  c.flag('aboard2');
  yield* until(c, () => c.player('air').x < 3.6 * TILE, 0, 600, 'the far side of the mist');
  yield* go(c, 1);
};

// Air: up the draught from the east hall and along the roof road to tile x (hopping her own hatch).
function* roofRoad(c, dir) {
  yield* go(c, 24);
  for (let i = 0; i < 30; i++) yield IN_JUMP;
  yield* until(c, () => c.bottom < 7.2 * TILE, 0, 300, 'the top of the draught');
  if (dir < 0) {
    yield* until(c, () => c.me.grounded === 1 && c.bottom === 8 * TILE && c.tx < 23.5, IN_LEFT, 300, 'the roof road');
    yield* until(c, () => c.tx < 12.6, IN_LEFT, 600, 'the shaft down');
  } else {
    yield* until(c, () => c.tx > 26.45, IN_RIGHT, 300, 'the hatch');
    yield* until(c, () => c.me.inDoor === 1, 0, 300, 'her door');
  }
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* until(c, () => c.has('aboard') && onHead(c, 'water'), 0, 600, 'Water aboard');
  yield* go(c, 10, { noHop: true });
  yield* until(c, () => lakeFrozen(c), 0, 900, 'the sump to freeze');
  // Step out of the breeze to the west and drop back to the start hall.
  yield* until(c, () => c.tx < 8.6, IN_LEFT, 600, 'the step-off');
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 14.5 * TILE, 0, 300, 'the hall floor');
  // Over the frozen sump and down the drop into the east hall: there is no way back up.
  yield* go(c, 21.5, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * TILE, IN_RIGHT, 200, 'the drop');
  yield* go(c, 28);
  yield* until(c, () => nookOpen(c), 0, 1500, 'the turbine room to open');
  yield* go(c, 36);
  yield* until(c, () => gateOpen(c), 0, 200, 'the gates to open');
  // Out over the inside plate, and home the long way, past her own open hatch.
  yield* go(c, 32);
  yield* until(c, () => nookOpen(c), 0, 200, 'the turbine room door');
  yield* roofRoad(c, -1);
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 14.5 * TILE, 0, 300, 'the drop to the start hall');
  yield* go(c, 9);
  yield* until(c, () => c.has('aboard2') && onHead(c, 'water'), 0, 900, 'Water aboard again');
  yield* go(c, 3);
  yield* until(c, () => c.player('water').inDoor === 1, 0, 300, 'Water home');
  // Water at home stands on the second pad: the sump is ice for as long as she is there.
  yield* go(c, 21.5, { noHop: true });
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * TILE, IN_RIGHT, 200, 'the drop');
  yield* roofRoad(c, 1);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['water', 'air'], scripts: { water, air } }],
  roles: {
    'water,air': {
      water: 'Rides Air up the breeze to the frost shelf, the only one who can step off there, and freezes the lake for her.',
      air: 'The lift up the breeze, the ferry over the mist, and the only hand on the turbine that opens the gate home.',
    },
  },
};
