# Turn of the Watch

**Introduces:** homes you can only be relieved from. Every home is a pit three tiles deep with the
owner's exit at the bottom, and two of them carry a plate that holds somebody else's gate. Nobody but
Air jumps out of a pit alone: you leave one only by climbing onto the head of whoever drops in
beside you, and they keep the post. So the last keeper of every home is its owner, and the party
has to begin by sitting in the wrong homes, each stand-in waiting for the owner to come home.

Fire, Water and Air start in the east hall. One long hall is split by two gates, each four tiles tall,
with a tile of sludge under each.

- **Fire's home** (west hall, cols 1-2): a water cell against the wall (col 1) and Fire's exit cell on
  rock (col 2). Its plate holds the **east gate** (col 25).
- **Water's home** (middle hall, cols 17-18): dry, under a grating she drops through. Its plate holds
  nothing.
- **Air's home** (east hall, cols 33-34): Air's exit standing on mist (col 33) and a lava cell
  (col 34). Its plate holds the **west gate** (col 13).
- **Air's crawl**: a one-tile-high passage floored with mist under the east gate, between gratings at
  col 27 (east hall) and col 21 (middle hall). Mist is Air's floor and death to the others, and the
  roof leaves no room for a rider.

Signs: "Every home is a post." and "You get out only over whoever comes in."

## The intended solution

1. **Fire drops into the lava cell of Air's home.** The west gate opens. He cannot get out again.
2. **Air takes the crawl** (Down through the grating at col 27, along the mist, up through col 21)
   into the middle hall, goes through the open west gate and **drops into the exit cell of Fire's
   home**. The east gate opens.
3. **Water** comes west through both gates and **drops into the water cell of Fire's home**, beside
   Air (over Air's head). This leaves the exit cell to Fire.
4. **Air jumps out alone** (Water now holds the east gate) and goes back east through both gates and
   **home**, over Fire's head into the mist cell.
5. **Fire climbs onto Air's head and out**, goes west through both gates (the east one held by Water,
   the west one by Air at home) and **drops into his exit cell**, beside Water.
6. **Water climbs onto Fire's head and out**, goes back east through the west gate (Air at home) and
   **drops through the grating into her own home**. Everyone is home on the same tick.

Gems: Air's hangs over the west hall (col 8, a jump on her way to Fire's home), Fire's over the
crawl's west grating (col 20, a jump on his way home), Water's in the west hall (col 10, a jump on
her way home, when the others are already in).

The solution runs 1798 ticks (30.0 s); par is 3600.

## Why each player is needed

- **Fire** is the only one who can keep Air's home: its other cell is lava, and its exit cell stands on
  mist. Without him the west gate opens only while Air sits in her own home, and then nobody can
  open the east gate.
- **Air** is the only one through the mist crawl, so she alone can reach the west hall before the
  east gate is open, and the only one who can leave a pit without a relief. She keeps Fire's home and
  walks out of it the moment Water is in.
- **Water** is the only one who can stand in the water cell of Fire's home, so she is the only
  stand-in who can relieve Air there and still leave room for Fire. Anyone in the exit cell holds the
  gate, but takes Fire's chair.

## The insight

Posts are handed over, never left. So for every home, the question is who keeps it before its owner
arrives, and every relief is somebody coming home. The homes hold each other's gates crosswise: Air's
home holds the west gate and Fire's home holds the east one. That forces the order: Air, the free one,
goes ahead and sits in Fire's home, Fire sits in hers, and the homecomings run Air, then Fire, then
Water. Two details make it a puzzle rather than a walk. The free player is the one who must not go
home first. And the relief has to come in beside the keeper, not in the owner's own cell.

Design requirements (references/difficulty.md): ten dependent steps over four states of the map
(west gate open; both open; both held by stand-ins; both held by owners). Two mechanisms interact:
the pits, with their relief rule and their liquid cells, and the crosswise gate wiring. The
interlock: Air's leaving shuts the east gate unless Water is in, and Fire is a prisoner until Air
comes home. The counter-intuitive step: keep somebody else's home, and Air must not go home. The
one resource with two claims: the exit cell of Fire's home, which Air needs to hold the gate and
Fire needs to come home into. The two wrong plans are below. In one sentence: "you sit in someone
else's home until they come and relieve you."

**Length.** The solution runs 1798 ticks, a hair under 30 s. I planned a further phase from the start
and tried two. First, a third gate held by Water's home, with the homes in a ring. An exhaustive
search of three-hall layouts (homes anywhere, any wiring, Air's crawl anywhere) found no layout
without a dead end that is longer than 19 moves, against 18 here. The longer ones only make Water
walk the length of the level and back. A four-hall search was cut short when it ran past ten minutes
with nothing to show. Second, starting with the watch already posted (a player beginning inside a
pit). That adds three forced moves at the start and nothing to work out. Neither was real puzzle.

The core tag shares two words ("until", "owner") with Pecking Order's, which `novelty.mjs` flags.
That level is a lift waiting under hatches. This one has no lift: the relief rule and who sits in
whose home are the whole of it.

## Likely failures and how players recover

The level was built from an abstract model (who stands in which hall or pit cell, which gates are
open). An exhaustive search of every reachable state found none from which the group cannot still
get home: a lone keeper can always be reached, and Air can relieve anyone in a dry cell and leave
alone. `recovery.mjs` plays the three likeliest mistakes, then hands back to the solution's own
steps, and wins each time:

- **Air goes straight home** (her pit is right beside the start). The west gate opens, but nobody can
  reach the west hall to open the east one, and Fire, seeing her home, climbs out over her. Recovery:
  Fire drops back into the lava cell, Air jumps out alone, start again (about 6 s).
- **Air jumps out of Fire's home before Water is in**, and Water then drops into the exit cell. The
  gates are fine, but when Fire comes home there is no cell for him. Recovery: Water walks over into
  the water cell, and Fire drops in.
- **Water drops into her own home on the way west.** She is stuck. Recovery: Air leaves Fire's home
  (Water is already through the east gate), drops in beside Water, Water climbs out over her, Air
  jumps out alone and goes back to keep Fire's home.

Deaths: the wrong liquids are visible and lie only inside pits and under gratings. Fire starts on the
east side of Air's home and enters the lava cell first, and Air comes home from the west and meets
the mist cell first. Fire's home is against the west wall, so nobody walks past it. The only way to
die late is to step deliberately from a pit's exit cell into its liquid.

## Shortcuts that were closed

- **A gate held up on a head.** Each gate has a tile of sludge under it: a player can stand at its
  edge and take the gate on their head, but nobody gets past them. `check` reports no holdable gate.
  Shortcut script: *Water holds the east gate on her head instead of keeping Fire's home*. Fire cannot
  get past her (`fire could not reach x=26.2`).
- **Skipping Water's relief.** Air leaves Fire's home at once and comes home by the crawl. Then
  nobody holds the east gate when Fire is released. Shortcut script: *Air leaves Fire's home before
  Water takes over* (`fire timed out waiting for the door at 25`).
- **Riding Air through the crawl.** The crawl is one tile high, and a rider on Air is left standing
  on the grating when she drops through. Shortcut script: *Fire rides on Air's head through the mist
  crawl* (the level is not completed: Fire is still in the east hall).
- **Anybody else keeping Air's home**: lava or mist under both cells, so only Fire or Air can stand
  there.
- **Air lifting a stuck partner out** (Air jumps 3.75 tiles even with a rider). It frees a keeper,
  but empties the pit and shuts its gate. The model with this move added has the same 18-move
  solution and still no dead end.
- **Boosting over a gate**: the gates reach the roof. A pit is 3 tiles deep: Fire and Water jump 2.7
  alone and about 3.6 off a head.

## Kinship with the campaign

The nearest campaign levels are **Portcullis** (`l56_portcullis`: each plate is far from its gate,
and somebody has to keep the gate from shutting) and **Relay** (`l60_relay`: each of you holds a
bridge for someone, then runs when they press). In both, a holder lets go when the others are
through. Here nobody can let go: a keeper is a prisoner until the next player takes their place,
and the places are homes. So the plan is not "who holds what" but "who sits in whose home, and in
what order the owners come back". The idea comes from this repository's four-player **Shift
Change**, where the last keepers are forced (Air and a crate). This three-player level turns it
around: the last keeper of every post is its owner, at home.

## Review checklist

1. Campaign idea: no (see kinship). 2. One barrier per element: none at all; the liquids are cells,
not barriers. 3. Order forced: three shortcut scripts, and nothing a player can stand in for (there
are no objects). 4. Invisible rule: the pit depth and the gates opening as someone drops in are
visible, and both signs state the rule. 5. Quirk as the whole level: no. 6. Roles interchangeable:
no; each has a cell or a passage only their element survives. 7. Bookkeeping: two gates wired
crosswise, read by watching which gate opens. 8. Padding: every walk carries a relief; the gems are
on the way. 9. Ending without a retry: there is no motor beat. 10. Every player has a gem. 11. The
name is not a campaign level's. 12. Gates held by a head: sludge sills, plus a shortcut script.
13. A rider where only the carrier goes: the crawl is one tile high. 14. Plates on gratings: none.
15. Length: 30 s, every phase a relief. 16. Wrong idea first: Air goes home first.
