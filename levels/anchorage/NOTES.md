# Anchorage

**Introduces:** the far-bank seat that holds a rope bridge is also the only lift to the torch and the freeze pad above it, so a crossing that fails on purpose is how anybody goes up.

Fire, Water and Earth. Motor challenge off: nothing needs timing. Every door that matters is on a
torch (it stays lit), the pool stays frozen while Water stands on its pad, and the lifts wait for you.

## The level

The bridge over the pit is one pan of a rope. Its twin is a one-seat cage (half a body of its own)
on the far bank, at the foot of a six-tile shaft. The seat is reached through a passage one tile
high, so nobody brings a rider into it. On the rope Fire and Water pull 1 and Earth 2, so:

- a light player stays up on the bridge only while somebody already across sits in the cage
  (1 1/2 against 1). With the cage empty the bridge sinks them into the pit, and a ladder of
  one-way rungs at the near wall brings them out;
- Earth always outweighs a seated anchor (2 against 1 1/2), so Earth on the bridge is the cage's
  only lift: he sinks to the bottom of the pit and the cage carries whoever sits in it to the top of
  the shaft. Up there is the **torch**, which opens the exit gate *and* the door of a one-tile
  **loft** beside the shaft top, where Water's **freeze pad** is;
- a heavy plate (the "scale") on the rock just past the bridge shuts an inverted gate over a sludge
  sill, so Earth never walks off the far end of the bridge, whatever is in the cage.

Earth's own way across is the corridor at the bottom of the pit: three tiles of water (a pool that
is frozen while Water stands on the pad, and for ten seconds after) and then mud, which only Earth
can wade, all under a one-tile roof. Water's own way across is a crawl floored with water under
everything else. Nobody takes damage from a fall, so whoever is at the top can always step back into
the shaft and drop onto the cage once it is down.

## The intended solution

1. Water goes down the rungs at the left wall and along her crawl, comes up on the far bank and
   sits in the cage (she jumps up the shaft for her gem).
2. Fire walks the bridge on Water's weight and hops the sill.
3. Water gets out of the cage and Fire sits in it alone.
4. Earth steps onto the bridge on purpose. He sinks; Fire rises to the torch, and the exit gate and
   the loft door open. Fire steps into the loft for his gem and drops back down the shaft.
5. Earth steps off the sunk bridge onto the ladder and climbs back to the start. The bridge rises
   and the empty cage comes down.
6. Water sits in the cage alone. Earth steps onto the bridge again: Water rises, walks into the loft
   and stands on the freeze pad. The pool in the pit corridor freezes.
7. Earth walks off the bottom of the bridge, over the ice and through the mud, and climbs to the far
   bank (and jumps for his gem). The cage goes back down.
8. Water steps off the loft into the shaft, drops onto the cage, and everyone walks home through the
   open gate.

31.0 s in the recorded solution (par 65 s).

## Why each player is needed

- **Water** is the only one with a way across that needs nobody (her crawl), so she is the first
  anchor in the cage; and she is the only one who can freeze the pool Earth crosses. Without her
  Fire never gets across and Earth never gets out of the pit on the far side.
- **Fire** is the only one who lights the torch, and the torch opens both the exit gate and the
  loft with the freeze pad. He reaches it only in the cage.
- **Earth** is the only weight that outweighs a seated anchor, so every trip of the cage is Earth
  falling into the pit on purpose; and only Earth can wade the mud, so the pit corridor is his road.

Without any one of them the level cannot be finished.

## The insight

The bridge is not something to get across: it is the handle of a lift. The pit everyone tries not to
fall into is where Earth has to go, twice, because only his fall moves the cage, and the cage is the
only way to the torch and the pad. The order is not on the map: Water has to go up for Earth's sake,
but the loft she needs is opened by the torch, so Fire's lift comes first and Earth has to climb out
of the pit and fall in again.

## Likely failures and how players recover

- **Walking onto the bridge with nobody in the cage.** You sink into the pit and climb out by the
  rungs at the near wall; the cage's half weight brings the bridge back up by itself. (Proven:
  `probe.mjs`, "fire falls in first", no deaths.)
- **Earth crossing on Water's weight** (the obvious plan). He sinks and lifts Water instead, to a
  loft door that is still shut. Earth climbs out by the ladder, the cage brings Water down, and the
  plan carries on. (Proven: `probe.mjs`, "earth tries the bridge on Water", no deaths.)
- **Water up first, for the ice.** The loft is shut until the torch is lit (the shortcut script
  below); same recovery as above.
- **Two in the cage for Earth.** The seat holds one; a second light player standing in the passage
  behind the sitter does count on the rope (see below), but the scale shuts the gate in Earth's face.
- **Walking into the pit corridor with the pool unfrozen** kills Earth; the water is in plain view
  and freezes visibly. With Water on the pad it stays frozen as long as she stays.
- **Standing in the cage's empty rest hole while the cage is up.** It comes down onto your head and
  stops. Earth stepping onto the bridge again lifts it off and you hop out. (Proven: `probe2.mjs`.)
- **Dropping into Water's crawl** (Fire or Earth through its rungs at the left wall): they land on
  rock two tiles short of the water, which is in plain view, and the rungs, two rows apart, lead
  back up.

## Shortcuts that were closed

Each is a script in `shortcuts` in `solution.mjs`, and `check` runs it:

- *Fire crosses with nobody in the cage*: the bridge sinks him into the pit (and the unfrozen pool
  kills him if he goes on).
- *Earth crosses the bridge on Water in the cage*: he sinks with the bridge.
- *Fire adds his weight on Water's head so Earth can cross*: nobody can climb onto a head in the
  one-tile passage, but standing in it behind Water, Fire overlaps the pan by 3 px and counts, so
  the bridge does hold Earth (measured while building; no choice of rope weights can both let one
  anchor hold a light player and stop two from holding Earth). That is what the scale is for: Earth
  steps on it, the gate over the sill shuts, and he falls into the sill trying to jump it. Holding
  that gate for him would need a fourth player (two in the cage, one under the gate).
- *Fire jumps for the torch from the cage*: the torch is six tiles up the shaft; Fire's jump reaches
  three and a half. Nobody can stack in a one-wide shaft entered through a one-tile passage.
- *Water goes up to the freeze pad before Fire has lit the torch*: the loft door is shut.

Not scripted, and why they fail: the loft is reached only from the top of the cage's shaft (rock
all round); Earth cannot jump the three-wide scale (his widest gap is two); the crawl and the pit
corridor are one tile high, so nobody rides a head through them or jumps their liquids.

**The `?` notes** on the exit gate and the loft door (each can be held open with a head): neither
ever closes. Both are wired to the torch, and a lit torch stays lit; before it is lit, nobody can be
under either from the far side. The weigh-gate gets no note because of its sill.

## Kinship

Nearest in this repo: **Featherweight** (`rope-trapdoor-held-by-the-party`), which first used the
crossing rule (a rope trapdoor held by whoever is already across), and **Twin Pits**
(`bridges-hang-from-one-rope`), where a walker who outweighs the other side rides a bridge down and
so brings the other pan up. Here the far pan is a seat at the foot of a shaft and the only way up it,
so the failed crossing is the point: the torch and the freeze pad can only be reached by being
outweighed. I tried first for an anchor that has to outweigh the crosser as the whole idea; that is
Featherweight's, so the level was rebuilt around the seat being the lift.

## Kinship with the campaign

Nearest: **Heavy Hearted** (only Earth is heavy enough to tip the seesaw) and **Floodgate** (a
bridge that exists only while someone holds it). In both, Earth's weight or a partner's hold is a
switch you use to cross. Here Earth can never cross by the bridge at all; his weight is what moves
the others up, his crossing is on Water's ice below, and the bridge's holder is a lift passenger in
waiting.
