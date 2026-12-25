import { IN_LEFT, IN_RIGHT, IN_DOWN, TILE, go, jump, until, wait, waitFlag, climbOnto, drop, interact } from '../../kit.mjs';

// Back Draught. The flue (x=24) is a one-wide 1.54 thermal from the hall (floor row 19) to the
// loft (floor row 6). It blows while Earth stands on the heavy plate in the hall OR while the
// timed button on the high shelf in the loft runs (750 ticks; only Air's jump reaches the shelf).
// A firewall plug (24,7) closes the flue under the grating at its mouth.

const FLUE = 24;
const LOFT = 6 * TILE; // feet on the loft floor
const HALL = 19 * TILE; // feet on the hall floor

const windOn = (c) => c.ent('flue').s.on === 1;

// True while `who` stands squarely on Air's head.
export const aboard = (c, who) => {
  const p = c.player(who), a = c.player('air');
  const half = who === 'earth' ? 13 : 11;
  return p.grounded === 1 && Math.abs(p.y + 30 - a.y) <= 2 && Math.abs(p.x + half - (a.x + 10)) < 12;
};

// Keep a body centred on the flue while the wind carries it.
export function* centre(c, pred, max, what) {
  const mid = (FLUE + 0.5) * TILE;
  for (let t = 0; t < max; t++) {
    if (pred()) return;
    yield c.cx > mid + 1.5 ? IN_LEFT : c.cx < mid - 1.5 ? IN_RIGHT : 0;
  }
  throw new Error(`${c.me.element} timed out: ${what} (at ${c.tx.toFixed(2)},${(c.bottom / TILE).toFixed(2)})`);
}

// A rider keeps itself over the carrier's centre until pred().
export function* ride(c, pred, max, what) {
  for (let t = 0; t < max; t++) {
    if (pred()) return;
    const mid = c.player('air').x + 10;
    yield c.cx > mid + 2 ? IN_LEFT : c.cx < mid - 2 ? IN_RIGHT : 0;
  }
  throw new Error(`${c.me.element} timed out riding: ${what} (at ${c.tx.toFixed(2)},${(c.bottom / TILE).toFixed(2)})`);
}

// Air presses the clock: up onto the shelf (x=10..11, top at row 3), Interact, and down again.
export function* pressClock(c) {
  yield* go(c, 12.6);
  yield* jump(c, -1, { steerUntil: 11.4 });
  if (c.bottom > 3 * TILE + 1) throw new Error(`${c.me.element} missed the shelf (at ${c.tx.toFixed(2)},${(c.bottom / TILE).toFixed(2)})`);
  yield* interact(c);
}

// Drop through the grating underfoot and land at the bottom of the flue.
export function* downTheFlue(c, to = 22.5) {
  yield* go(c, FLUE, { tol: 3, noHop: true });
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'standing on the grating');
  yield* drop(c);
  yield* centre(c, () => c.me.grounded === 1 && c.bottom >= HALL, 900, 'land at the foot of the flue');
  yield* go(c, to, { noHop: true });
}

// Air walks into the blowing flue from the hall and rides it up alone.
export function* airUpAlone(c) {
  yield* until(c, () => windOn(c), 0, 3000, 'the wind');
  yield* until(c, () => c.tx >= FLUE + 0.3, IN_RIGHT, 120, 'into the flue');
  yield* centre(c, () => c.bottom < LOFT - 8, 600, 'rise alone');
  yield* until(c, () => c.me.grounded === 1 && c.tx > 25.4, IN_RIGHT, 300, 'step off east');
}

// A passenger rides Air from the mounting spot (x=23) up into the loft and steps off.
function* passenger(c, side, dir) {
  yield* climbOnto(c, 'air', side);
  c.flag(`${c.me.element}On${c.state.tick}`);
  yield* ride(c, () => c.player('air').x + 10 > (FLUE + 0.3) * TILE, 300, 'carried into the flue');
}

// The intended solution, with optional mistakes (m) that recovery.mjs plays and recovers from:
//   airAloneFirst  Air tries the flue alone while Earth holds the wind: she hangs under the plug.
//   waterFalls      Earth leaves his plate early and Water goes back down the still flue: Air has to
//                  come down for her and carry her up again (with the wind on, Water cannot go down:
//                  a 1.54 thermal holds her level).
//   airDropsEarly  Air drops through the hatch before pressing the clock.
//   flueDown       Earth leaves his plate first and Air comes down the still flue to fetch him.
//   blownBack      Air presses the clock and tries to go down the flue: the wind throws her back.
//   lateBy         Air waits this many ticks at the hatch before diving (the wind may die on them).
//   earthWaits     Earth stays on his plate until Air reaches the foot of the flue, then walks over.
//   airBackDown    at the very end Air drops back down the still flue alone: nothing in the hall
//                  blows for her, so Earth comes back down to hold the plate and they do it again.
export function make(m = {}) {
  const water = function* (c) {
    // 1. ride Air up the flue: her head puts out the plug
    yield* waitFlag(c, 'airReady');
    yield* climbOnto(c, 'air');
    c.flag('waterOn');
    yield* ride(c, () => c.player('air').x + 10 > (FLUE + 0.3) * TILE, 300, 'carried into the flue');
    yield* centre(c, () => c.ent('plug').s.gone, 900, 'the plug to melt');
    yield* until(c, () => c.bottom < LOFT - 8, 0, 300, 'rise above the loft floor');
    yield* until(c, () => c.me.grounded === 1 && c.tx < 23.5, IN_LEFT, 300, 'step off west');
    c.flag('waterUp');
    if (m.waterFalls) {
      yield* until(c, () => !windOn(c), 0, 600, 'Earth to leave his plate');
      yield* downTheFlue(c, 20); // the flue is still: he drops back to the hall
      c.flag('waterDown');
      yield* waitFlag(c, 'airReady2');
      yield* climbOnto(c, 'air');
      c.flag('waterOn2');
      yield* ride(c, () => c.player('air').x + 10 > (FLUE + 0.3) * TILE, 300, 'carried into the flue');
      yield* centre(c, () => c.bottom < LOFT - 8, 600, 'rise again');
      yield* until(c, () => c.me.grounded === 1 && c.tx < 23.5, IN_LEFT, 300, 'step off west');
      c.flag('waterUp2');
    }
    // 2. hold the hatch open for Air
    yield* go(c, 2);
    c.flag('latchHeld');
    yield* waitFlag(c, 'earthUp');
    // 3. home, by her gem
    yield* go(c, 14);
    yield* jump(c, 0);
    yield* go(c, 29);
    if (m.airBackDown) {
      yield* waitFlag(c, 'airStranded');
      yield* go(c, 2); // the hatch again
      yield* waitFlag(c, 'earthUp9');
      yield* go(c, 29);
    }
  };

  const air = function* (c) {
    if (m.airAloneFirst) {
      // with Earth on the plate she rises alone, and the plug stops her under the loft
      yield* until(c, () => windOn(c), 0, 600, 'the wind');
      yield* go(c, 23);
      yield* until(c, () => c.tx >= FLUE + 0.3, IN_RIGHT, 120, 'into the flue');
      yield* centre(c, () => c.bottom < 9 * TILE, 600, 'up under the plug');
      yield* wait(c, 90);
      c.flag('pinned');
      yield* centre(c, () => c.me.grounded === 1 && c.bottom >= HALL, 900, 'back down when the wind stops');
    }
    yield* go(c, 23);
    c.flag('airReady');
    yield* waitFlag(c, 'waterOn');
    yield* until(c, () => aboard(c, 'water') && windOn(c), 0, 900, 'Water aboard and the wind on');
    yield* until(c, () => c.tx >= FLUE + 0.3, IN_RIGHT, 120, 'into the flue');
    yield* centre(c, () => c.bottom < LOFT - 8 && c.ent('plug').s.gone, 900, 'rise');
    yield* waitFlag(c, 'waterUp');
    yield* until(c, () => c.me.grounded === 1 && c.tx > 25.4, IN_RIGHT, 300, 'step off east');
    if (m.waterFalls) {
      // Water is back in the hall: come down the still flue and carry her up again
      yield* waitFlag(c, 'waterDown');
      yield* downTheFlue(c, 23);
      c.flag('airReady2');
      yield* waitFlag(c, 'waterOn2');
      yield* until(c, () => aboard(c, 'water') && windOn(c), 0, 900, 'Water aboard and the wind on');
      yield* until(c, () => c.tx >= FLUE + 0.3, IN_RIGHT, 120, 'into the flue');
      yield* centre(c, () => c.bottom < LOFT - 8, 600, 'rise again');
      yield* waitFlag(c, 'waterUp2');
      yield* until(c, () => c.me.grounded === 1 && c.tx > 25.4, IN_RIGHT, 300, 'step off east');
    }
    if (m.flueDown) {
      // she comes down the still flue for Earth, and there is no wind to take them up
      yield* until(c, () => !windOn(c), 0, 900, 'Earth off his plate');
      yield* downTheFlue(c);
      c.flag('airBelow');
      yield* airUpAlone(c); // Earth goes back to the plate; she rides up alone
      c.flag('airBackUp');
    }
    // Air's gem, up the nook in the loft roof
    yield* go(c, 20);
    yield* jump(c, 0);
    yield* waitFlag(c, 'latchHeld');
    if (m.airDropsEarly) {
      yield* until(c, () => c.ent('hatch').s.open >= 30, 0, 300, 'the hatch');
      yield* go(c, 5, { tol: 3 });
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= HALL, 0, 300, 'land in the hall');
      yield* go(c, 22);
      yield* go(c, 23);
      yield* airUpAlone(c); // Earth is still on the plate: the wind takes her back up
      yield* go(c, 20);
    }
    for (let attempt = 0; ; attempt++) {
      // 2. press the clock on the shelf
      yield* pressClock(c);
      c.flag(`wound${attempt}`);
      if (m.blownBack && attempt === 0) {
        yield* go(c, 23);
        yield* go(c, FLUE, { tol: 3, noHop: true });
        yield* until(c, () => c.bottom < 4 * TILE, IN_DOWN, 300, 'thrown back up');
        yield* until(c, () => c.me.grounded === 1 && c.tx > 25.4, IN_RIGHT, 300, 'step off east');
        yield* pressClock(c);
      }
      // ... and dive down the hatch Water holds open
      yield* until(c, () => c.ent('hatch').s.open >= 30, 0, 300, 'the hatch');
      yield* go(c, 5, { tol: 3 });
      if (m.lateBy && attempt === 0) yield* wait(c, m.lateBy);
      yield* until(c, () => c.bottom > 15 * TILE, 0, 300, 'into the shaft');
      yield* until(c, () => c.me.grounded === 1, 0, 300, 'land in the hall');
      yield* go(c, 22);
      c.flag(`airDown${attempt}`);
      yield* until(c, () => aboard(c, 'earth'), 0, 600, 'Earth aboard');
      yield* until(c, () => c.tx >= FLUE + 0.3, IN_RIGHT, 120, 'into the flue');
      let up = false;
      for (let t = 0; t < 900; t++) {
        if (c.bottom < LOFT - 8) { up = true; break; }
        if (!windOn(c) && c.me.grounded === 1) break; // the wind died: back at the foot
        const mid = (FLUE + 0.5) * TILE;
        yield c.cx > mid + 1.5 ? IN_LEFT : c.cx < mid - 1.5 ? IN_RIGHT : 0;
      }
      if (up) break;
      // missed: Earth climbs off and takes his plate; ride up alone and press it again
      c.flag(`missed${attempt}`);
      yield* until(c, () => c.player('earth').grounded === 1 && c.player('earth').y > 17 * TILE && c.player('earth').x < 21 * TILE, 0, 600, 'Earth off');
      yield* go(c, 22.5, { noHop: true });
      yield* go(c, 23, { noHop: true });
      yield* airUpAlone(c);
    }
    yield* waitFlag(c, 'earthUp');
    yield* until(c, () => c.me.grounded === 1 && c.tx > 25.4, IN_RIGHT, 300, 'step off east');
    if (!m.airBackDown) yield* go(c, 32);
    if (m.airBackDown) {
      // once the clock has run down she drops back down the still flue, alone
      yield* until(c, () => !windOn(c), 0, 900, 'the clock to run down');
      yield* go(c, FLUE, { tol: 4 }); // hops Earth in his door
      yield* downTheFlue(c, 5);
      c.flag('airStranded');
      yield* go(c, 23); // Earth comes down and takes his plate: the wind is hers again
      yield* airUpAlone(c);
      yield* pressClock(c);
      c.flag('wound9');
      yield* until(c, () => c.ent('hatch').s.open >= 30, 0, 600, 'the hatch');
      yield* go(c, 5, { tol: 3 });
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= HALL, 0, 300, 'land in the hall');
      yield* go(c, 22);
      c.flag('airDown9');
      yield* until(c, () => aboard(c, 'earth'), 0, 600, 'Earth aboard');
      yield* until(c, () => c.tx >= FLUE + 0.3, IN_RIGHT, 120, 'into the flue');
      yield* centre(c, () => c.bottom < LOFT - 8, 900, 'rise with Earth again');
      yield* waitFlag(c, 'earthUp9');
      yield* until(c, () => c.me.grounded === 1 && c.tx > 25.4, IN_RIGHT, 300, 'step off east');
      yield* go(c, 32);
    }
  };

  const earth = function* (c) {
    yield* go(c, 1);
    yield* jump(c, 0); // Earth's gem in the corner
    yield* go(c, 10);
    if (m.airAloneFirst) {
      yield* waitFlag(c, 'pinned');
      yield* go(c, 8); // still the wind so Air drops back down
      yield* until(c, () => c.player('air').grounded === 1 && c.player('air').y > 17 * TILE, 0, 600, 'Air back down');
      yield* go(c, 10);
    }
    if (m.waterFalls) {
      yield* waitFlag(c, 'waterUp');
      yield* go(c, 8); // steps off too early; Water goes back down the still flue to help
      yield* waitFlag(c, 'airReady2');
      yield* go(c, 10);
    }
    if (m.flueDown) {
      yield* waitFlag(c, 'waterUp');
      yield* go(c, 13); // leaves his plate before the clock is pressed: the wind dies
      yield* waitFlag(c, 'airBelow');
      yield* go(c, 10); // back to the plate: the wind takes Air up alone
      yield* waitFlag(c, 'airBackUp');
    }
    for (let attempt = 0; ; attempt++) {
      yield* waitFlag(c, `wound${attempt}`);
      if (m.earthWaits) yield* waitFlag(c, `airDown${attempt}`); // stays on the plate till she is there
      yield* go(c, 23);
      yield* waitFlag(c, `airDown${attempt}`);
      yield* climbOnto(c, 'air', 1);
      yield* ride(c, () => c.player('air').x + 10 > (FLUE + 0.3) * TILE, 300, 'carried into the flue');
      let up = false;
      for (let t = 0; t < 900; t++) {
        if (c.bottom < LOFT - 8) { up = true; break; }
        if (c.has(`missed${attempt}`)) break;
        const mid = c.player('air').x + 10;
        yield c.cx > mid + 2 ? IN_LEFT : c.cx < mid - 2 ? IN_RIGHT : 0;
      }
      if (up) break;
      // the wind died under them: climb off and hold the plate so Air can go up and press it again
      yield* until(c, () => c.tx < 22.6 && c.me.grounded === 1 && c.bottom >= HALL, IN_LEFT, 300, 'off Air');
      yield* go(c, 10);
    }
    yield* until(c, () => c.me.grounded === 1 && c.tx > 25.4, IN_RIGHT, 300, 'step off east');
    c.flag('earthUp');
    yield* go(c, 26);
    if (m.airBackDown) {
      yield* waitFlag(c, 'airStranded');
      yield* downTheFlue(c, 10); // the still flue takes him down too
      yield* waitFlag(c, 'wound9');
      yield* go(c, 23);
      yield* waitFlag(c, 'airDown9');
      yield* climbOnto(c, 'air', 1);
      yield* ride(c, () => c.player('air').x + 10 > (FLUE + 0.3) * TILE, 300, 'carried into the flue');
      yield* centre(c, () => c.bottom < LOFT - 8, 900, 'ride up again');
      yield* until(c, () => c.me.grounded === 1 && c.tx > 25.4, IN_RIGHT, 300, 'step off east');
      c.flag('earthUp9');
      yield* go(c, 26);
    }
  };
  return { water, earth, air };
}

const plain = make();

// ---- shortcuts that must fail -------------------------------------------------------------------

// Earth carried first: Air takes Earth up while Water stands on the heavy plate (too light).
const sWaterHolds = {
  water: function* (c) { yield* go(c, 10); },
  air: function* (c) {
    yield* go(c, 23);
    c.flag('ready');
    yield* until(c, () => aboard(c, 'earth'), 0, 600, 'Earth aboard');
    yield* until(c, () => c.tx >= FLUE + 0.3, IN_RIGHT, 120, 'into the flue');
    yield* centre(c, () => c.bottom < LOFT - 8, 1500, 'rise with Earth');
    yield* until(c, () => c.me.grounded === 1 && c.tx > 25.4, IN_RIGHT, 300, 'step off east');
    yield* go(c, 32);
  },
  earth: function* (c) {
    yield* waitFlag(c, 'ready');
    yield* go(c, 21.5);
    yield* climbOnto(c, 'air');
    yield* centre(c, () => c.bottom < LOFT - 8, 1500, 'ride up');
    yield* until(c, () => c.me.grounded === 1 && c.tx > 25.4, IN_RIGHT, 300, 'step off east');
    yield* go(c, 26);
  },
};

// Earth holds the wind and Air goes up without Water: the plug stops her under the loft.
const sAirAlone = {
  earth: function* (c) { yield* go(c, 10); },
  water: function* (c) { yield* wait(c, 10); },
  air: function* (c) {
    yield* go(c, 23);
    yield* until(c, () => windOn(c), 0, 600, 'the wind');
    yield* until(c, () => c.tx >= FLUE + 0.3, IN_RIGHT, 120, 'into the flue');
    yield* centre(c, () => c.bottom < LOFT - 8, 3000, 'past the plug');
    yield* go(c, 32);
  },
};

// After the plug: Air presses the clock and tries to come back down the flue for Earth.
function blownBackScripts() {
  const s = make();
  return {
    water: s.water,
    earth: function* (c) {
      yield* go(c, 10);
      yield* waitFlag(c, 'wound0');
      yield* go(c, 23);
      yield* waitFlag(c, 'airDownFlue');
      yield* climbOnto(c, 'air', 1);
      yield* centre(c, () => c.bottom < LOFT - 8, 900, 'ride up');
      yield* until(c, () => c.me.grounded === 1 && c.tx > 25.4, IN_RIGHT, 300, 'step off east');
      c.flag('earthUp');
      yield* go(c, 26);
    },
    air: function* (c) {
      yield* go(c, 23);
      c.flag('airReady');
      yield* waitFlag(c, 'waterOn');
      yield* until(c, () => aboard(c, 'water') && windOn(c), 0, 900, 'Water aboard and the wind on');
      yield* until(c, () => c.tx >= FLUE + 0.3, IN_RIGHT, 120, 'into the flue');
      yield* centre(c, () => c.bottom < LOFT - 8 && c.ent('plug').s.gone, 900, 'rise');
      yield* waitFlag(c, 'waterUp');
      yield* until(c, () => c.me.grounded === 1 && c.tx > 25.4, IN_RIGHT, 300, 'step off east');
      yield* pressClock(c);
      c.flag('wound0');
      yield* go(c, 23);
      yield* go(c, FLUE, { tol: 3, noHop: true });
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= HALL, IN_DOWN, 1200, 'down the flue against the wind');
      yield* go(c, 22);
      c.flag('airDownFlue');
      yield* until(c, () => aboard(c, 'earth'), 0, 600, 'Earth aboard');
      yield* until(c, () => c.tx >= FLUE + 0.3, IN_RIGHT, 120, 'into the flue');
      yield* centre(c, () => c.bottom < LOFT - 8, 900, 'rise with Earth');
      yield* waitFlag(c, 'earthUp');
      yield* until(c, () => c.me.grounded === 1 && c.tx > 25.4, IN_RIGHT, 300, 'step off east');
      yield* go(c, 32);
    },
  };
}

// Air stands on the heavy plate with Earth on her head: he is a rider, not a weight on the plate.
const sStackOnPlate = {
  water: function* (c) { yield* wait(c, 10); },
  air: function* (c) {
    yield* go(c, 10);
    c.flag('onPlate');
    yield* until(c, () => aboard(c, 'earth'), 0, 600, 'Earth aboard');
    yield* until(c, () => windOn(c), 0, 600, 'the wind from a stack on the plate');
  },
  earth: function* (c) {
    yield* waitFlag(c, 'onPlate');
    yield* climbOnto(c, 'air');
    yield* wait(c, 600);
  },
};

// Air dives on Earth's own wind without pressing the clock: Water holds the hatch, Air goes
// down and runs to the flue, and Earth steps off his plate to climb aboard. The wind dies with him.
function noClockScripts() {
  const s = make();
  return {
    water: function* (c) {
      yield* waitFlag(c, 'airReady');
      yield* climbOnto(c, 'air');
      c.flag('waterOn');
      yield* ride(c, () => c.player('air').x + 10 > (FLUE + 0.3) * TILE, 300, 'carried into the flue');
      yield* centre(c, () => c.ent('plug').s.gone, 900, 'the plug to go out');
      yield* until(c, () => c.bottom < LOFT - 8, 0, 300, 'rise above the loft floor');
      yield* until(c, () => c.me.grounded === 1 && c.tx < 23.5, IN_LEFT, 300, 'step off west');
      yield* go(c, 2);
      c.flag('latchHeld');
    },
    air: function* (c) {
      yield* go(c, 23);
      c.flag('airReady');
      yield* waitFlag(c, 'waterOn');
      yield* until(c, () => aboard(c, 'water') && windOn(c), 0, 900, 'Water aboard and the wind on');
      yield* until(c, () => c.tx >= FLUE + 0.3, IN_RIGHT, 120, 'into the flue');
      yield* centre(c, () => c.bottom < LOFT - 8 && c.ent('plug').s.gone, 900, 'rise');
      yield* until(c, () => c.me.grounded === 1 && c.tx > 25.4, IN_RIGHT, 300, 'step off east');
      yield* waitFlag(c, 'latchHeld');
      yield* until(c, () => c.ent('hatch').s.open >= 30, 0, 300, 'the hatch');
      yield* go(c, 5, { tol: 3 });
      yield* until(c, () => c.me.grounded === 1 && c.bottom >= HALL, 0, 300, 'land in the hall');
      yield* go(c, 22);
      c.flag('airDown');
      yield* until(c, () => aboard(c, 'earth'), 0, 600, 'Earth aboard');
      yield* until(c, () => c.tx >= FLUE + 0.3, IN_RIGHT, 120, 'into the flue');
      yield* centre(c, () => c.bottom < LOFT - 8, 900, 'rise with Earth on no wind');
      yield* until(c, () => c.me.grounded === 1 && c.tx > 25.4, IN_RIGHT, 300, 'step off east');
      yield* go(c, 32);
    },
    earth: function* (c) {
      yield* go(c, 10);
      yield* waitFlag(c, 'airDown');
      yield* go(c, 23);
      yield* climbOnto(c, 'air', 1);
      yield* centre(c, () => c.bottom < LOFT - 8, 900, 'ride up');
      yield* until(c, () => c.me.grounded === 1 && c.tx > 25.4, IN_RIGHT, 300, 'step off east');
      yield* go(c, 26);
    },
  };
}

// Water presses the clock herself, so that Air is free to dive at once: she cannot jump onto the
// shelf (it is three tiles up; she jumps 2.7).
function waterClockScripts() {
  const n = noClockScripts();
  return {
    water: function* (c) {
      yield* waitFlag(c, 'airReady');
      yield* climbOnto(c, 'air');
      c.flag('waterOn');
      yield* ride(c, () => c.player('air').x + 10 > (FLUE + 0.3) * TILE, 300, 'carried into the flue');
      yield* centre(c, () => c.ent('plug').s.gone, 900, 'the plug to go out');
      yield* until(c, () => c.bottom < LOFT - 8, 0, 300, 'rise above the loft floor');
      yield* until(c, () => c.me.grounded === 1 && c.tx < 23.5, IN_LEFT, 300, 'step off west');
      for (let i = 0; i < 3 && c.bottom > 3 * TILE + 1; i++) {
        try { yield* pressClock(c); } catch (e) { if (i === 2) throw e; yield* go(c, 14); }
      }
      yield* go(c, 2);
      c.flag('latchHeld');
    },
    air: n.air,
    earth: n.earth,
  };
}

export const solutions = {
  sets: [{
    elements: ['water', 'earth', 'air'],
    scripts: plain,
    shortcuts: [
      { name: 'Air carries Earth first, Water on the heavy plate', scripts: sWaterHolds, maxTicks: 3000 },
      { name: 'Earth holds the wind, Air goes up without Water', scripts: sAirAlone, maxTicks: 3000 },
      { name: 'Air presses the clock and comes down the flue for Earth', scripts: blownBackScripts(), maxTicks: 4000 },
      { name: 'Air stands on the heavy plate wearing Earth', scripts: sStackOnPlate, maxTicks: 1500 },
      { name: 'Air dives on Earth\'s own wind, without the clock', scripts: noClockScripts(), maxTicks: 4000 },
      { name: 'Water jumps for the clock herself', scripts: waterClockScripts(), maxTicks: 4000 },
    ],
  }],
  roles: {
    'water,earth,air': {
      water: 'Melts the ice plug from Air\'s head, then holds the hatch for her.',
      earth: 'Holds the wind from the hall, then rides up last on Air.',
      air: 'Carries both up the flue, presses the clock, and dives down the hatch for Earth.',
    },
  },
};
