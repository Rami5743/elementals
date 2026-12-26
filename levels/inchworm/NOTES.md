# Inchworm

**Introduces:** a drawbridge that carries what stands on it only while it shuts. Opening, it is
eaten back from its free end and leaves its load where it is; shutting, it slides back out at
4 px a tick and takes its load along. So a stone nobody here can push (there is no Earth) walks out
along the bridge one stroke at a time, each stroke as long as the bridge was held open, never back;
and a stroke longer than the stone's distance from the tip runs the tip under it and drops it where
it stands.

Group: Fire + Air. Motor challenge: on (one precision moment: the length of the first stroke).
Solution 36.5 s, par 75 s.

## The intended solution

1. **Fetch the stone.** It starts on the near grating, over the lava in the near trench. Fire walks
   off the bank into the lift shaft, drops through the grating into the lava, walks under the
   stone and jumps up under it: it goes on his head.
2. **Load the bridge.** Fire rides the loop lift back up (two tiles wide, so the stone clears the
   shaft) and walks onto the bridge. The lintel at the bridge's root takes the stone off his head
   and leaves it on the first tile of the deck, and Fire is now out past it. He walks to the far
   end of the bridge (col 26).
3. **Stroke one: drop Fire, carry the stone.** Air jumps once through the turbine (on for 70 ticks
   after she leaves it). The deck is eaten back from its tip; it runs out from under Fire, who falls
   onto the far grating, and Air lets the clock run out before the tip reaches the stone. The bridge
   shuts and carries the stone eleven tiles out, over the far trench.
4. **Stroke two: drop the stone.** Air jumps through the turbine again and again until the tip
   runs under the stone, which falls onto the far grating (or onto Fire's head).
5. **Carry it home.** Fire drops into the lava under the far grating, jumps up under the stone,
   walks it right and under the second lintel, which leaves it on the heavy plate. The plate opens
   the door in the bridge's end wall. Air walks over the shut bridge to her door behind it; Fire
   steps into his.

Gems: Fire's hangs over his exit bay (a hop once the stone is down); Air's under the hall roof over
the bridge (a hop on the walk home).

## Each player's role

- **Air** works the turbine, the bridge's only key, and so measures every stroke: one touch and the
  70-tick clock is the shortest stroke; touching again lengthens it.
- **Fire** is the only one who can stand in the lava under a grating, so the only one who can get
  under the stone to wear it: he fetches it, loads it, rides the first stroke down, and carries it
  to the plate.

## Why each player is needed

Neither of them is heavy: a heavy plate reads the heaviest single body, and Fire and Air are both
light, so the stone is the only thing that opens Air's door. Only Air can turn the turbine; only
Fire can stand in lava. `check` confirms that neither can finish with the other waiting in their
exit from the start, and the third shortcut shows Air cannot take the stone off a grating.

## The insight

The bridge is not a bridge, it is a ratchet: the stone moves on the shutting half of every stroke
and never on the opening half, and the opening half is the dangerous one. So the stroke that gets
the stone across is a short one, and the catcher has to be the one the stroke drops: Fire stands
out past the stone, where the tip reaches him first, and gives up the floor on purpose.

The interlock: that stroke strands Fire in the far trench. From there the only way back is the low
passage, a drop into the near trench, so if the stone then fails to come, everything that loaded
it has to be done again from below.

## Likely failures and how players recover

- **Air holds the turbine too long on the first stroke** (the natural plan: "open the bridge so
  Fire can drop"): the tip reaches the stone and it falls short, into the near trench. Fire walks
  left through the passage and drops into the near trench, fetches the stone, rides the lift up and
  loads the bridge again. Recovery case 1 (won at 59 s).
- **Fire walks out without the stone**: the stroke drops him into the far trench with nothing to
  carry. Same way round. Recovery case 2.
- **Air strokes long while Fire has only just stepped past the root**: Fire and the stone both
  fall into the near trench. He fetches it and loads again. Recovery case 3.
- **Air walks off the bank into the lift shaft**: she lands on the near grating and rides the lift
  up. Recovery case 4.
- **Fire tries to carry the stone over on his head**: the root lintel takes it off him.

Nothing can be lost: every place the stone can come down is a grating over Fire's lava. It never
comes down on the wall between the trenches: from the root, the shortest stroke (one graze of the
turbine) already carries it past 17.6 tiles, and any stroke that does not carry it drops it at the
root, over the near grating. All four recovery cases (`node levels/inchworm/recovery.mjs`) win with nobody dead,
in the default mode. Air can only die by pressing Down on a grating, into the lava below.

## Timed windows

- **The first stroke** (the one precision moment). Measured from Air waiting at the turbine: she can
  keep jumping through it for up to 100 ticks after her first touch and the stone still ends over
  the far trench (between 17.8 and 27.9 tiles); at 110 it drops short. Window about 100 ticks,
  1.7 s, and there is no lower bound to hit: a single graze is already long enough. No two players
  have to act together: Fire only stands still at the far end of the deck. A miss costs the
  recovery loop above, about 20 s, never the level.
- The second stroke has no upper limit (the stone is meant to fall); Fire waits below.

## Shortcuts that were closed

All three are scripts in `solution.mjs` `shortcuts`; `check` reports each fails for the stated reason.

1. **One long stroke instead of two** — the stone falls short at the root; Fire, already in the far
   trench, waits for a stone that never comes (`fire timed out waiting for the stone on the far
   grating`).
2. **Fire walks the stone over the bridge on his head** — the root lintel (rock to the roof, a
   one-tile passage at deck height) takes it off (`the stone stayed behind at x=7.1`). Nothing else
   gets onto the bridge: the far end is a wall, and the far trench is reached only by being dropped.
3. **Air takes the stone off the grating** — she cannot stand in the lava under it, so cannot jump
   up under it (`air cannot get under the grating`).

Also considered:

- **Air in the far trench catching the stone.** Air can jump from the near grating up through the
  passage into the far trench, but then nobody can work the turbine; and a turbine stroke runs out
  long before she could get there from the bank (the deck is gone while it runs).
- **A head-stack over the root lintel**: the lintel is rock from the roof down to one tile above
  the deck, so there is nothing to climb over.
- **The end door "can be held open" (`?` note).** It is opened by the heavy plate, and the stone
  stays on the plate for good once it is there: holding it skips nothing.
- **Standing in for the stone**: both players are light; the heavy plate ignores them, alone or
  stacked.
- **Riding beside the stone on the lift**: allowed and harmless, the lift only goes between the
  near trench and the bank.

## Kinship with the campaign

Nearest is **Battering Ram** (`l34`): nobody there can push a boulder either, and a long wide door
(the ram) moves it for them, shoving it along the floor in one go as it slides out. Here the stone
rides *on* the door, only on the shutting half of each stroke, and the player who works the door
measures every stroke, because the opening half drops it: the ratchet and the window are new.
**Hod Carrier** (`l35`) gave the hat and the low ceiling that scrapes it off; here they are
supporting rules (the opening phase teaches them on the way to loading the bridge), and the hat is
picked up from under a grating in the carrier's own lava, which only Fire can do.

Length: 36.5 s. The loading phase (fetch the stone from under the near grating and walk it up onto
the bridge) is the phase beyond the core; it also teaches the hat, the lintel and the lift that the
recovery loop uses.

Novelty: `PASS (invented)` with `drawbridge-carries-only-as-it-shuts` and
`the-stroke-that-moves-the-load-drops-the-catcher`, coined for this level.
