# Stovepipe

**Introduces:** a thermal capped with ice that only opens under a tower with Fire on top, and a lift
that carries one load at a time, so whoever stills the wind for Air's descents is carried up last.

Fire + Air, motor off. Solution 25.1 s, par 55 s.

## The intended solution

The lower hall has a wooden floor over a one-tile crawl. A one-wide flue (a 1.54 thermal) rises
from its east end to the upper hall, and its mouth there is plugged by a block of ice. A light plate
downstairs ("Stand here and the flue goes still") switches the wind off while somebody stands on it.
Upstairs, the crate sits on a lip west of the flue; east of the flue, against the wall, is a wooden
ledge with the key plate on it, and a pocket under the ledges leads to the exit gate (three tiles
tall, sludge under it).

1. Fire climbs onto Air's head and Air walks into the flue. The wind lifts the pair until Fire's head
   meets the ice; it melts, and the tower comes up into the upper hall. Fire steps off west, Air east.
2. Fire pushes the crate east into the hole. It falls down the flue onto the wooden foot.
3. Fire drops down the flue after it (the thermal never lifts him) and stands on the calm plate. The
   wind stops.
4. Air drops down the still flue, steps off the crate, drops through the wooden floor into the crawl
   and walks under the foot.
5. Fire steps off the plate. Air jumps: she comes up through the wooden foot into the crate, which
   goes onto her head, and the wind carries her and the crate up the flue.
6. Air steps off east, stands on the key ledge and drops through it into the pocket. The crate stays
   on the ledge, on the key, and the gate opens. She jumps back up out of the pocket.
7. Fire stands on the plate again. Air comes down the still flue, steps out of the column, Fire steps
   off and climbs onto her head, and she carries him up last.
8. Both drop through the ledge into the pocket, hop the sludge under the open gate, and go home.

## Why each player is needed

- **Fire** is the only thing that melts the ice, and he can't reach it: the 1.54 wind never lifts
  him. He also has to be the body on the calm plate every time Air comes down, because the plate is
  downstairs and Air can't stand on it and drop down the flue at once.
- **Air** is the only body the wind lifts, so she does all the carrying: Fire up to the cap, the crate
  up and across, and Fire up again.

Swap them in your head and nothing works: Air on top of Fire never rises, and Air under the ice
alone just hangs there.

## The insight

The ice only melts against Fire, so the tower has to be Air underneath and Fire on top. Once the ice
is gone, the hole it leaves is the one gap the crate can never be pushed across, so the crate has to
go **down** the flue to get across it. Then comes the ferry. The wind carries Air with one load,
never two, and she can only come down while somebody downstairs keeps it still. So Fire goes up only
to open the way, drops straight back down after the crate to hold the plate, and is fetched last.

The interlock is the calm plate. Stilling the wind is the only way Air gets down, and it shuts the
only way up, and it strands its holder downstairs: whoever keeps the flue still can't ride it, so
Fire has to be fetched. The way up is also used backwards, to send the crate down.

Order: Fire (the cap), then the crate, then Fire again. None of it is written on the map. The
obvious plan, riding up together and taking the crate along, fails on two counts, and each failure
shows its reason when you try it.

## Likely failures and how players recover

Every one of these is played out in `recovery.mjs`, and each still wins with nobody dead:

- **Air tries the flue alone first.** She rises and hangs under the ice. Fire stands on the calm
  plate, she drops back down, and they ride up together.
- **Fire pushes the crate down and stays upstairs.** Air walks into the flue and the wind carries her
  straight back up. Fire drops down after the crate and stills the wind.
- **The wrong load first.** After the first descent Air carries Fire up again instead of fetching
  the crate. Fire just drops straight back down and they carry on (about 10 s lost).
- **One ride for both.** Fire climbs onto the crate on Air's head. The stack only hovers in the
  bottom of the flue (measured: Air + crate + Fire does not rise at 1.54). Air steps out of the
  column, Fire hops off, and she takes the crate up alone.
- **The crate is left on the near ledge, or straddling the two ledges.** Push it east onto the key;
  the wall stops it there.

Nothing can be lost for good:
- The ice only ever opens.
- The crate can only ever be pushed east, towards the flue or the wall. It always falls onto the
  wooden foot, which a wall boxes in.
- Downstairs the crate can only lie on wooden floor, so it can always be picked up from the crawl.
  Upstairs, a jump in the pocket only lifts it back onto a head.
- The calm plate is downstairs, so whoever is down there can always bring Air down. Air can always
  go up.

## Shortcuts that were closed

All four are scripts in `solution.mjs` (`shortcuts`), and `check` shows each one failing at its block:

- **Air rides the flue alone.** The ice holds her: only Fire's head melts it.
- **One ride for both loads** (Fire on the crate on Air's head). The thermal can't lift three; the
  stack hovers. The strength was chosen for this: from 1.6 up, Fire hangs in the shaft and can no
  longer drop down it.
- **Fire holds the key** while Air goes through, then follows. The gate is shut again by the time
  Fire, the second one, gets there. The last one through needs the gate open with nobody upstairs,
  and only the crate can do that.
- **Holding the gate with a head.** The gate is three tiles tall with a tile of sludge under it. A
  holder can only stand at the sludge's edge, and nobody gets past them.
- **Pressing the key from below.** The key's plate is on a wooden ledge over the pocket, so a jump
  presses it for a moment. Tried: Air jumping under it over and over never opens the gate fully.
- **Getting upstairs without the flue.** The upper hall is eight rows above the lower floor and
  sealed by rock everywhere but the flue.
- **The crate across before the cap melts.** Nobody can be upstairs before the cap melts.

## Kinship with the campaign

Nearest is **Hod Carrier** (l35): there a crate crosses a gorge on Air's head because crates can't
fly and Air can. In Stovepipe Air never glides the crate anywhere. The gap is a hole the players made
themselves, and the crate crosses it by going down it and back up the same flue. What the level is
actually about isn't in Hod Carrier at all:
- the cap that only a tower with Fire on top can open;
- the ferry logic of a lift that takes one load and must be stilled from below.

The nearest levels in this repo are Change of Hats (the crate goes up the wind on Air's head and
down it on Fire's) and Wind Cap. Neither has the cap or the one-load ferry. In Stovepipe the crate
only ever rides on Air, and the wind is a lift to be stilled, not a filter on who wears the crate.
The novelty tool's core warnings are only shared words ("under", "fire").

## Length

25.1 s. The phase I designed to take it past 30 was a second capped flue up to a loft holding the
key, which the tower would climb as Air, then the crate, then Fire, so that Fire's head met the
second cap. It was built and measured, and it can't work: the 1.54 thermal won't lift Air with both
the crate and Fire, and any stronger wind lets Fire hang in the shaft instead of dropping down it,
which the whole first half needs. Without that stack, a second flue is just the first ride again,
and that is padding, not puzzle. So the level stops at the one-load ferry, where every phase is
puzzle.

## Notes for the reviewer

- `check` reports no ? note for the gate (the sludge closes it) and no "can jump over door" warning.
- Novelty: PASS (invented), with `crown-melts-the-cap` and `calm-keeper-rides-last`, both coined
  for this level in `tools/ideas.mjs`.
