# Draught Excluder

**Introduces:** a switch you can only keep from inside a room it locks you into. The plate that
runs the wind outside hangs in the room's doorway, behind the door it shuts, so whoever keeps the
wind is shut in away from it, and the crate that relieves them has to be floated in from outside.

Water + Air (a thin pair). Motor challenge off: no timed window, no jump wider than one tile that
matters, every machine waits for you. Solve 23.4 s, par 50 s, one gem each.

## The machine

- **The room** (x5-11, rows 14-18, bottom left). Its only doorway is a **tunnel one tile high**
  (x12-13, row 18). In the tunnel, on the room side, lies the **curtain** (a plate, x12); on the
  hall side the **door** (x13), wired inverted to it, whose floor is water. Anybody reaching that
  door from inside has to cross the curtain first, and stepping on it shuts the door: the door is
  one-way, in, even for a flier (nobody can jump in a one-tile tunnel). High in the room's east
  wall is a **window**, its sill three tiles above the floor: Air jumps it, Water needs Air's
  head. Behind **her own door** (x4, open only while the curtain is pressed) is Water's exit.
- **The canal** (x13-14): two tiles of water, under the door and just outside it. Only Water can
  stand on it, and a crate floats on it.
- **The hall** outside. Its floor is under a **low roof** (row 14) everywhere except the wind; a
  **ledge** (x15-16, row 15) roofs the pocket right outside the window. The **wind** (0.9, x20-21)
  rises from the hall floor to the loft while the curtain is pressed. It lifts Air, and Air with
  one rider; it never lifts Water alone.
- **The loft** (top). The **crate** sits at its west end beside a **shaft** (x13) that drops
  straight onto the window sill. Air's exit and gem are at the east end.

## The intended solution

1. Water walks over the canal (her floor), through the door tunnel into the room (her gem is high
   in the room), and back into the curtain. The door slams behind her; the wind starts; her own
   door opens, but she cannot keep the wind and stand in her exit.
2. Air rides the wind up to the loft and pushes the crate west into the shaft: it lands on the
   window sill. Air drops down the shaft after it, onto the crate, and in through the window.
3. Water steps off the curtain (the wind stops). She climbs on Air's head and jumps up onto the
   sill, beside the crate, and tips the crate east off the sill: it drops into the canal right
   outside the door. She follows it down and steps onto the dry floor east of it.
4. Water floats the crate west, through the doorway, into the curtain. The door shuts for good,
   the wind blows for good, and Water's own door stands open for good, **inside** the room she has
   just sealed from outside.
5. Air walks up onto the sill and off it eastward at a run, over the canal tile, onto the dry
   floor under the ledge. Water climbs on Air's head; Air carries her under the low roof to the
   wind and up it into the loft.
6. In the loft Water walks west into the crate's shaft and drops onto the window sill, back into
   the room, and home. Air walks east over the wind's mouth to her gem and her exit.

## Why each player is needed

- **Water** is the only one who can float the crate: it reaches the curtain only along the canal
  and through a doorway whose floor is water. She is also the only possible keeper (0.9 never
  lifts Water alone, so the rider has to be Air and the keeper Water), and her exit is inside the
  room.
- **Air** is the only one the wind lifts, so she alone reaches the loft and the crate, and she is
  the only way over the wall: Water climbs out of the room on her head, and back in on the wind on
  her head.
- `check` confirms it both ways: neither can finish while the other waits in their exit.

## The insight

The wind needs someone standing behind the door, and standing there shuts the door. So the keeper
is locked in, a stand-in is needed, and the stand-in can only go in **from outside**, sealing the
room for good, by the one player whose exit is inside it. The aha is that sealing yourself out is
fine: you get back in over the wall, on the very wind the crate is now keeping for you.

Design bar (`references/difficulty.md`):
1. Twelve dependent steps in four map states: wind kept by Water; crate on the sill with Air in the
   room; crate in the canal with Water out; room sealed with the wind for good.
2. Two mechanisms whose interaction is the puzzle: the curtain/door/wind circuit and the
   canal that only Water can float a crate along.
3. Interlock: keeping the wind costs Water her freedom; sealing the room costs her her way home.
4. Counter-intuitive: you must shut yourself out of the room your exit is in.
5. One resource, several claims: the curtain (Water, then the crate) and Air's head (Water out,
   Water back in).
6. Wrong plans, below. 7. The order is forced and not on the wall: the door looks like the way out
   of the room, the curtain looks like a switch anyone can hold. 8. One sentence: above.

## Likely failures and how players recover

`recovery.mjs` plays four of these to a win (`node levels/draught_excluder/recovery.mjs`).

- **"Air keeps the wind and Water rides."** Air cannot even reach the curtain without the wind, and
  0.9 never lifts Water. The first thing anybody tries; costs nothing.
- **"Water keeps the wind and then walks out."** The door is shut by her own feet and cannot be
  reached from inside. She waits for Air, who comes in over the wall.
- **"Air pushes the crate to the door."** It floats in the canal and Air cannot stand on water.
  Proved as a shortcut (Air drowns trying).
- **Water lets go of the curtain while Air is riding up** (recovery 1): Air drops back to the hall
  floor; Water steps back on, Air rides again.
- **Air drops into the room without the crate** (recovery 2): she climbs out over the ledge and the
  low roof, walks into the wind Water still keeps, and goes back up for it.
- **In the loft Water walks into the wind's mouth** (recovery 3): the breeze never holds her, so she
  sinks back to the hall floor. Air comes down by the crate's shaft and the sill and carries her
  up again.
- **Air rides home alone after the seal** (recovery 4): she walks back across the loft, down the
  crate's shaft, off the sill, and carries Water up after all.
- Nothing is lost for good. The crate can never be stranded: on the sill it can only be tipped east
  (nobody stands outside the window at sill height), and in the canal only pushed west (the only
  tile behind it is the door tile, where nobody can stand while pushing east). Air is never stuck
  up top: from anywhere above, the crate's shaft leads to the sill, and the sill to the floor.
  The only deaths are the usual ones: Air stepping into the canal. Walking off the sill from a
  standstill anywhere on it lands both players on the dry floor (measured).

## Shortcuts that were closed

- **Water climbs back in from Air's head instead of riding the wind.** The low roof over the hall
  floor and the ledge over the pocket outside the window cap every jump and every boost (a rider
  jumping off Air as she jumps) below the sill: the shortcut script tries 22 boost timings from
  under the roof and east of the wind, and none gets in. Without the roof a boost from beside the
  canal reached the ledge, which is why it is there.
- **Air pushes the floating crate to the door herself.** Script: she drowns stepping onto the
  canal behind it.
- **Water props her own door with her head while Air stands in the curtain** (the `?` note on
  `home`). She gets home, but then nobody can float the crate in, so the wind is gone for Air.
  Script: Air is left waiting for the wind.
- **The `?` note on `door`**: only Water can stand under it (its floor is water), and only from
  outside. Holding it from there lets someone follow her *in*, which the door allows anyway;
  nobody can get *out* past the curtain. Skips nothing.
- **The crate holds the wind before the room is sealed?** It can only reach the curtain through the
  door, from outside, and its arrival shuts the door. Nothing else gets into the room but a body.
- **Carrying the crate (a hat)?** There is no one-way ledge anywhere, so nobody can put it on a
  head; and the crate only ever falls onto the sill (nobody can be standing there then) or into the
  canal.

## Kinship with the campaign

Nearest by ingredients is **Box Relay** (`l05_box_relay`): Water moves a box across a pool. There
the box is a step and the pool is a barrier; here the canal is the only road into a sealed room,
and what matters is that the crate's arrival locks the door behind it. Nearest in this repo is
**Top Hat** (a crate worn on the head keeps the wind from lifting you): nothing in common but the
props. The doormat (`door-shut-by-its-own-doormat`) is the old idea underneath, used at no other
2-player level here; the new one is what hangs off it: the mat switches the wind outside and the
keeper's own exit inside, so the keeper is shut in, and the stand-in seals out the one player who
needs to get back in.

Novelty: `node tools/novelty.mjs draught_excluder` says **PASS (invented)** for
`keeper-of-the-wind-is-shut-in-behind-the-door`, added to `tools/ideas.mjs`. Its core-tag warnings
(close to Top Hat's and Backstop's tags) were from shared words, not shared ideas; the core tag was
reworded and the check is clean.

## Review checklist

1. Not a campaign level's action (above). 2. No element barriers at all. 3. The order is forced:
   the crate is in the loft until the wind is kept; the stand-in cannot be anyone else (Air would
   be shut in, Water must be outside to float it); proved by three shortcut scripts. 4. Every rule
   shows itself: the door slams the moment you step on the curtain; the sign names the wind.
5. Not a quirk plus a walk. 6. Roles are not interchangeable (water floor vs. wind). 7. One plate,
   three wires: no wiring diagram. 8. No padding: every phase changes the map; the solve is 23 s.
9. The ending can be retried any number of times (the wind blows for good). 10. One gem each,
   each a short detour (Water's high in the room as she first walks in, Air's in the loft corner).
11. Name: checked by `tools/audit.mjs`. 12. Both `?` gates answered above. 13. A rider on Water's
   head over the canal can reach the ledge, which only gets Air into the room, harmless. 14. No
   one-way tiles. 15. 23 s, three familiar machines. 16. Wrong plans exist and fail visibly.
