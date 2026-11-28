# Porter: resume notes

**Design in two sentences.** Fire + Air, no Earth: nobody can push the one rolling stone, so it only
ever rolls downhill, except on Air's head, and Air can only take it up as the brake on a slope (the
stone rests over Air's short body and Air's jump lifts it). The stone holds three heavy plates in
turn (Fire's way into the lava works, Fire's way out of them, the exit gate), and every time it must
move on, it has to be let roll away downhill to a slope where Air is waiting to catch it, which shuts
whatever it was holding behind Fire.

New idea key (to add to tools/ideas.mjs): `brake-is-the-pickup`.
Motor ON: the catch (Air must already be on the slope when the stone comes), and one timed carry.
Order 161.

## Plan
1. Stone starts on plate PA at the top of slope S1, against stop door DS1; PA holds door DA (mouth
   of Fire's lava works, lava under a one-tile roof so Air cannot enter) open.
2. Fire enters the lava works, pulls L1 -> DS1 opens, stone rolls down S1, DA shuts behind Fire.
3. Air waits on S1, catches the stone, jumps to lift it, carries it to plate PB (lintel scrapes it
   off onto PB). PB opens DB, the far door of the lava works. Fire comes out.
4. Fire releases PB's stop door (L2) -> stone rolls down S2 to Air waiting there; DB shuts.
5. Air carries the stone up 3-tile steps Fire cannot climb to PX, which opens the exits.
A missed catch rolls the stone onto a return lift that sends it back to the top of a slope.

## Status
- level.json validates (map built by a generator kept in the session scratchpad).
- solution: Air drops into the pocket (a slope tile, turbine at (13,15) opens the stop door),
  catches the stone and jumps out onto the hall. Pickup only works on a slope tile: on flat ground
  the stone only touches Air's side and stays behind (measured).
- next: full scripts (Air up the slope to the lintel, Fire brakes on the plate, fan, timed button,
  catch again, stairs, scale), then shortcuts.
