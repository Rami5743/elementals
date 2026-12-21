# First Frost

**Introduces:** the breeze lifts only Air, but at its top only her rider can step off, so Water climbs higher than the flier; and the shelf she reaches holds two of her jobs, the frost pad for Air's road and the key to the turbine room at the end of it, with one pair of feet for both. (Idea key `one-visitor-two-switches`, new; `thermal-stop-serves-only-the-top`, first use at two players.)

Water + Air, challenge: mind (motor off). Solution 26.9 s, par 55 s.

## The map

- **Start hall** (west). The **breeze**, one tile wide, rises from its floor to the **frost shelf**. Air alone hovers with her feet a tile below the shelf's lip, can't jump in the wind, and never gets on. With Water on her head, Water's feet are level with the lip. A one-tile step-off west of the breeze top drops Air back to the hall.
- **The frost shelf**: the **key** plate (west end), the **frost pad** (east end, three tiles away), and Water's gem in a notch above.
- **The crawl** (one tile high, so nobody rides anybody and nobody jumps) runs east over the **sump**, one tile of water. The pad freezes it while Water stands there and for 5 s after. The crawl ends in a five-tile drop into the **east hall**. Nobody climbs back up, so the crawl only goes east.
- **East hall**: the **turbine room** behind a five-tile door that is open while the key is held, or while someone stands on the plate just inside it. The **turbine** latches both homes open: Water's **gate** in the west and Air's **hatch**.
- **The long road**: a breeze (Air only) goes up out of the east hall's roof to the **roof road**. West, it ends in a shaft down to the start hall, with Air's gem in a notch on the way. East, it ends at the hatch over **Air's door**.
- **Home strip** (far west): the **mist** moat under a two-tile roof (Water crosses only on Air's head), the gate, and **Water's door, which is a second frost pad** for the sump.

## The intended solution

1. Water climbs onto Air's head. Air walks into the breeze and the pair rise to the top.
2. Water hops off onto the frost shelf (Air can't follow), takes her gem, and stands on the **pad**. The sump freezes.
3. Air steps off the breeze to the west, drops to the hall, crosses the crawl over the ice and drops into the east hall.
4. Water steps across to the **key**. The turbine room opens, and the sump thaws behind Air, which no longer matters.
5. Air spins the turbine: Water's gate and Air's hatch open for good. She leaves over the inside plate.
6. Air can't go back up the drop. She takes the long road: up the draught, west along the roof road past her own open hatch (taking her gem), and down the shaft to the start hall.
7. Water comes down the breeze (it can't hold her) and climbs onto Air's head. Air carries her over the mist and through the gate, and Water goes into her door. Her door is a frost pad, so the sump freezes again, and stays frozen while she is home.
8. Air crosses the crawl over the ice, drops into the east hall, goes up the draught and east along the roof road into her door.

## Why each player is needed

- **Water** is the only one a frost pad answers to, and the only one who can stand on the shelf: she gets there as Air's rider, and Air can't step up herself. She is also the only one who can hold the key, because nobody else ever reaches the shelf.
- **Air** is the only one the breeze lifts, so she is Water's lift up and her ferry over the mist. She alone can spin the turbine, and only she can use the draught back west.
- `check` confirms that neither can finish with the other waiting in their door. Shortcut 2 shows Air can't get onto the shelf alone, and shortcut 3 that Water can't cross the mist alone.

## The insight

Air is the climber, but she can't climb onto this shelf. Her rider can, because she is a body higher. Up there Water has two jobs and one pair of feet. The pad gives Air a road, the key gives her the room at its end, and Water can't hold both. So Air has to be over the ice before Water steps to the key. Stepping to the key thaws the road behind Air, and since the crawl only goes east, Air comes home the long way. The last crossing has the same shape: Water's door is a frost pad, so Air carries her home first and then crosses on the ice Water keeps from her door.

In one sentence: *Water rides Air up to where Air can't go, holds the ice until Air is over, then lets it thaw to open the door Air was going for.*

Core tag: `only-the-rider-gets-off-at-the-top-and-up-there-she-can-hold-the-ice-or-the-key`. `novelty.mjs` notes a word overlap with Mass Arithmetic's "dual-rider-hold-and-empty-reversal" (rider, hold). That level is about loads on a rope; nothing here weighs anything.

## Likely failures and how players recover

`recovery.mjs` plays the first four and wins each with nobody dead.

- **Water stands on the key first.** The sump stays water and Air stops at the crawl. Water steps back to the pad, Air crosses, Water steps to the key. (Recovery 1.)
- **Water comes down from the shelf as soon as Air is over**, before the turbine. The turbine room never opens. Air comes back by the draught and the roof road and lifts Water again. (Recovery 2.)
- **Air goes home straight after the turbine** (her hatch is open). Water is stuck behind the mist. Air jumps out of her bay through the hatch, takes the roof road west and ferries Water. (Recovery 3.)
- **Water follows Air through the crawl** and drops into the east hall, where nothing lifts her back. Air carries her on her head up the draught. The pair fit along the two-tile roof road and drop back to the start hall, still stacked, and ride the breeze again. (Recovery 4.)
- **Ferrying Water before the turbine**: the gate is shut. They turn back over the mist, which costs nothing.
- **Deaths.** Air can die only by walking into water that is visibly water (the sump when nobody holds a pad), and Water only by jumping into the mist. No crossing is timed: the sump is one tile, crossed in under a fifth of a second, and on both crossings Air needs it, Water is standing on a pad (the shelf pad, then her door).

## Shortcuts that were closed

Every one is a script in `shortcuts`, and `check` reports each failing for the reason given.

- **Air crosses the sump with nobody on the pad**: `air died` in the sump. Under a one-tile roof there's no jump, no glide and no rider.
- **Air gets onto the frost shelf by herself**: she hovers with her feet a tile under the lip and can't jump in the wind (`air could not get onto the frost shelf`).
- **Water jumps the mist home**: `water died`. It is four tiles wide under a two-tile roof.
- **Air comes back west up the drop instead of the long way**: `air could not climb back up into the crawl`. The drop is five tiles, more than Air's jump.
- **Air holds the turbine-room door on her head, no key** (the `?` note on `nook`): the door never opens without the key, so there is nothing to hold (`air could not reach x=30`). Once it is open, holding it skips nothing: Air is the only one who ever goes in, and the plate inside lets her out whatever Water does.
- The gate and the hatch latch from the turbine, so nobody's head is ever needed under them.
- Air can't press the key from below (rock under the shelf) or from the breeze (her head stays a tile under it).

## Length

26.9 s, under the 30 s mark. Further phases I built and then dropped, because they were not real puzzle:

- **The ice outlasts the ferry** (first draft, 19 s, no door pad). Water froze the sump, then was ferried home, and Air crossed on what was left of the ice. Making a second freeze necessary rested on the clock alone. The window that forces it is about a second wider than the one a careful pair needs, and a thaw under Air mid-crawl kills her and restarts everything. That is timing, not thinking, so the second freeze became Water's door pad.
- **A seat in the sump that held the turbine room open** and corked the crawl. The co-op test failed it: with Water at home from the start, her door pad froze the sump and Air stood on the seat herself. Moving the key up onto the shelf is what made the two-switch idea.
- **A second breeze rising out of the mist to Water's door on a shelf** (considered, not built): the same top-rider trick a second time, a reprise with nothing new to work out.

## Kinship with the campaign

Nearest is **Crosswind** (`l14_crosswind`, Water + Air): Air carries Water over mist, and a freeze pad upstairs freezes a tunnel below. Here the mist ferry is only the last errand. Crosswind's lift is a machine Air powers. Here Air *is* the lift, and what gets Water onto the shelf is that a rider stands a body higher than her carrier, which no campaign level uses. Up there the puzzle is one body for two switches, where the step from one to the other is the costly move. **Updraft** (`l09_updraft`) has the fan carry Air where nobody else can go; here it is the reverse, since the fan carries Air to the one place she can't go.

Within this repo, **Doldrums** (Water + Air) also has a wind whose two crossings depend on each other. There each one holds the other's foot of the wind. Here the wind is used once, as a lift, and the shared resource is Water's feet on the shelf.
