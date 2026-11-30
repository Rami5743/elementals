# Half Measure: design notes

**Introduces:** Air as the pump of a three-storey seesaw. The draughts lift Air and nobody else, so Air's climbs are the only height anyone gets for free, and the plank weighs Air as a whole body: every climb that ends on the high pan is one more body there.

Fire + Water + Air. Motor challenge off: no timer, no gap wider than a tile-deep pit, no jump that matters. Every machine waits for the players.

## The map

- **The hall** (floor row 19): everyone starts here, with the crate.
- **The scale**: a six-tile seesaw in the middle (`x` 17–22, level at row 13, `range` 12). Each pan stops at three heights: down, flush with the hall; level, flush with its **landing** (left landing `x` 11–16, right landing `x` 23–28, row 13); up, flush with its **gallery** (row 7). Nothing else connects the storeys: they are six tiles apart and nobody jumps one, from a head or otherwise.
- **The draughts** (strength 0.9) at both ends of the hall lift Air alone. Each tops out level with a one-tile slot under a stone lintel into its gallery, so Air steps out and anyone riding on Air's head is scraped off.
- **The exits**: Water's and Fire's on the left gallery, Air's on the right.
- **Gems**: Fire's on the left landing, Water's in the left shaft at landing height (only a rider of the left pan passes it), Air's at the top of the right draught.

## The intended solution

The plank compares sums and has no memory: heavier pan down, equal pans level. Air counts as a whole body on it.

1. Air rides the left draught up, steps off the left gallery into the left shaft and lands on the level plank: the left pan sinks to the hall with Air.
2. Fire steps aboard beside Air.
3. Air rides the right draught up and steps onto the right pan (up at the right gallery). Fire against Air: **level**. Fire is on the left landing, half a storey up.
4. Fire steps off onto the landing (and takes the Fire gem). The left pan, now empty, rises; Air rides the right pan down to the hall.
5. Water pushes the crate onto the right pan beside Air, then steps back off.
6. Air rides the left draught up and steps onto the left pan (up). Air against the crate: **level**.
7. Fire steps back onto the left pan from the landing: Fire and Air outweigh the crate, the left pan sinks to the hall and the crate goes up to the right gallery.
8. Water climbs aboard the left pan (Fire, Air, Water against the crate).
9. Air jumps off over Water's head, rides the right draught up and steps onto the right pan beside the crate. Two against two: **level**. Fire and Water are on the left landing's height; Water passes her gem.
10. Fire steps off onto the left landing. Water alone is outweighed by Air and the crate: she rides up to the left gallery and goes home.
11. Air leaves the crate on the right pan in the hall, rides the left draught up and steps onto the left pan. Air against the crate: **level** again, the left pan at Fire's landing.
12. Fire steps on: Fire and Air sink to the hall.
13. Air jumps off, rides the right draught up and steps onto the right pan beside the crate: the crate and Air outweigh Fire, who rides up to the left gallery and goes home.
14. Air rides the right draught home.

About 76 seconds scripted; par is 200.

## Why each player is needed

- **Air** is the only one who can climb, so every lift begins with Air arriving on the high pan from a draught. Without Air nothing in the level ever goes up.
- **Fire and Water** are the weight. The plank can only lift someone if something heavier is on the other pan, and the crate alone ties a body; the second body is always a partner. Fire also has to stand on the left landing between pumps (it is where the height he has gained is kept), and Water has to load the crate, which only someone standing in the hall beside the right pan can do while Air is down there.
- Each has a gem only they reach on the way: Fire's on the left landing, Water's in the left shaft at landing height, Air's at the top of the right draught.

## The insight

**Air is a whole body on the scale.** Players who have used pulleys know Air as the featherweight (half a unit on a rope), and expect Air to be useless as a counterweight. On a plank Air ties anyone, so a climb by Air is worth half a storey to a partner on its own, and a whole storey with the crate. Once that is seen the level is a pump: Air climbs for free, spends the climb on the high pan, rides down, and climbs again.

The counter-intuitive parts: Fire has to give up the landing twice (stepping back onto a pan that then sinks to the hall), the crate is used as a counterweight Air *adds to* rather than as a step, and the order that looks natural (lift Fire straight up first) is impossible, because a single body is always tied, never outweighed, by one climb.

The abstract state space was searched exhaustively while designing (a model of the pans, landings, galleries, draughts and crate pushes): the shortest solution is 17 moves, every one of the 1413 reachable states can still be won, and if Air weighed half on the plank, as on a rope, the level would be unsolvable.

## Likely failures and how players recover

- **Lifting Fire first with Air alone.** Air on the high pan against Fire only levels the plank: Fire reaches the landing, not the gallery. That is in fact the first step; the recovery is to see that the landing is progress.
- **Stepping off a level pan the wrong way.** Whoever steps off a tie lets the other pan sink: if Air steps off instead of Fire, Fire goes back down to the hall. Nothing is lost: Air climbs again.
- **Loading the crate on the wrong pan or at the wrong time.** The crate can always be pushed off a pan that is in the hall, and a pan in the hall can always be reached; Air can always climb. The model search found no state from which the level cannot be finished.
- **Standing in a pit under a pan.** A pan away from the hall leaves a one-tile pit; a pan coming down stops on whoever is in it, and stays stopped until the weights change. Air can always change them.
- **Standing on the seam between the pans.** A player straddling the middle of the plank is caught by the other pan as it passes and holds the plank short of level; stepping fully onto one pan frees it.

## Shortcuts that were closed

- **Fire rides Air's head up a draught.** A 0.9 draught carries Air with a rider, so the draughts top out level with a one-tile slot under a stone lintel, with rock above up to the roof: Air walks through, the rider is scraped off and falls back down the shaft. Scripted as a shortcut: Fire never reaches the gallery.
- **Climbing to a landing from a partner's head.** The landings are six tiles above the hall; a jump from a head reaches under four. Scripted as a shortcut.
- **Jumping a storey.** Six tiles everywhere; Air's own jump is 3.75, from a head about 4.75.
- **The crate as a step.** One tile tall, nowhere near a storey.
- **A level pan as a bridge to the other gallery.** It gives no height, and the exits are reachable only by riding a pan up.

## Kinship with the campaign

Nearest is **Assay** (and this repo's **Live Counterweight**), where bodies are weighed on a plank to balance it under something. Here balance is not the goal but the gear: the tie is a half-storey stop, and the level is about where the *energy* comes from. Only Air can bring weight to the top of the plank, so the puzzle is a pump, and the realisation that unlocks it is that the scale counts Air as a full body, unlike the rope. The idea `unload-the-pan-you-ride` uses a three-storey seesaw too, but there everyone starts spread over the storeys and rises by taking weight off; here everyone starts at the bottom and nobody rises except on a climb of Air's.
