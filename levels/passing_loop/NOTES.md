# Passing Loop

**Introduces:** a key that has to be posted, and arrives with its courier standing on it. The only
key to the gate is a seat in Water's own pool, so Water can never go through the gate she opens.
The one stand-in for her, a crate, can only reach her pool down a chute from a loft on the far
side, and whoever pushes it down has no way out but to follow it. So the key arrives with Fire
standing on it in the middle of a pool he can't survive, and Water has to carry him out on her
head before either of them can use the gate that is now open for good.

Fire + Water + Air, motor challenge **off**: nothing is timed, the gate stays open for as long as
anybody sits in the seat, and the only jumps are one-tile hops and a step.

## The map

- **The hall** (x8–11, floor row 15) where everyone starts. West of it, a tile lower, is
  **Water's pool** (x2–7). Its far end is a tile of **sludge** (x1) right under a chute. Two plates
  hang over that end: **Water's seat** over the water at x2, and the **crate's seat** over the sludge
  at x1. Either one opens the gate.
- **The gate** (x13) stands up a one-tile step at the hall's east end. It reaches the roof, and
  under it is a **one-tile hole**, not a floor. Whoever falls in lands in a pit whose only way out
  is back west, under the hall, and up through a ledge (`=`) in the hall floor at x10.
- **The east room** (x15–25), with all three exits, and a **breeze** (0.9, two tiles wide, x16–17)
  rising eleven tiles to a **loft**. East of the shaft top a drop (x19) leads back down. West of it is
  a landing whose floor is rock except for **one tile of ice** (x10, the plug). Under the plug
  runs a **slot one tile high** (row 5, x1–10) with the **crate** in it at x9, ending at the
  **chute** (x1) down onto the sludge.

## The intended solution

1. **Water** steps down into her pool and sits in her seat (x2). The gate opens.
2. **Air**, then **Fire**, hop the hole under the gate into the east room. (Water can't follow:
   the moment she stands up, the gate shuts.)
3. Air waits beside the breeze. Fire climbs onto her head, and **Air carries him up**. The breeze
   lifts nobody but Air, and it lifts her with one rider.
4. Fire steps off into the loft (his gem is a hop up on the landing) and **stands on the ice
   plug**. It melts under him and he drops into the slot behind the crate. Air drops back down
   the east drop and takes her gem.
5. Fire **pushes the crate west** along the slot and over the chute. It falls onto the sludge in
   the corner of Water's pool and floats there, on the crate's seat. **The gate is open for good**:
   nothing can ever push a float on sludge.
6. Fire has no way back: the slot is one tile high, so he can't jump up through the plug hole.
   He **follows the crate down the chute** and lands on it, in the middle of Water's pool, six
   tiles of water from the bank.
7. Water (who took her gem while she waited) stands on her seat beside him. **Fire climbs onto
   her head**: a liquid is safe for a rider on its owner's head. **She carries him** east across
   the pool and up onto the bank.
8. Fire and Water hop the hole under the open gate, and all three go home.

Recorded solve: 21.6 s, par 45 s.

## Why each player is needed

- **Water** is the only one who can sit in the seat (it hangs over her water), so without her
  nobody gets through the gate even once. She is also the natural way off the crate: Fire stands
  on it in the middle of her pool, and her head carries him across her water. (Air, coming back
  through the now open gate, could also glide him off it; that is a longer way round, not a
  shortcut, since Water's seat was still needed.)
- **Air** is the only one the breeze lifts, so she is the only way into the loft, and the crate is
  up there. She can carry Fire up on her head.
- **Fire** is the only one who can melt the ice plug, the one way down into the crate's slot.
  He's the one who has to post the crate, and so the one who rides it down.
- `check` confirms it: nobody can finish while any one of them waits at their door.

## The insight

The key to the gate is a seat, and whoever sits in it can't walk through. Water's way out is to
put something else in her seat. The surprise is the delivery: the crate can only be posted down a
chute, the one who posts it can only go the same way, and so the key arrives with a passenger who
needs rescuing by the very player it relieves.

## The interlock

Two steps cost something. Water sitting down is the first: it lets the others through and keeps her
behind. Fire melting the plug is the second: it is the only way to the crate, and it is a door
that closes behind him. From then on his only way is down the chute, into a pool he can't survive,
where he depends on Water. The crate does two jobs at once, and in the wrong order for Fire: it is
Water's stand-in and Fire's only footing.

## Likely failures and how players recover

All four are scripted in `recovery.mjs`. Each mistake is made, then the ordinary steps take over
and the level is won with no deaths (`node levels/passing_loop/recovery.mjs`).

- **Water stands up before Fire and Air are through.** The gate shuts in front of them, or under
  one of them mid-hop. Whoever was hopping drops into the pit, not into anything deadly, walks back
  west under the hall and jumps up through the ledge. Water sits down again. (Recovery: won in
  29.1 s.)
- **Air flies up alone.** The ice plug ignores her (only Fire melts ice), so she comes back down
  the east drop and waits for Fire. (27.6 s.)
- **Fire comes straight back down the breeze** instead of standing on the plug: the breeze can't
  hold him, so he just falls back into the east room. Air carries him up again. (34.9 s.)
- **Water has wandered off** when Fire lands on the crate. He waits on it, safely, and she comes
  back for him. (24.0 s.)
- The crate can't be lost. In the slot it can only be pushed west, into the chute. Once on the
  sludge it can never move again, and it holds the gate for good. Fire can only reach the chute
  behind the crate, so he always lands on it, never in the sludge or the water.
- The only deaths in the level come from walking into a liquid that isn't yours (Fire or Air into
  Water's pool), which no step of the puzzle asks anyone to do.

## Shortcuts that were closed

- **Propping the gate with a head** (the `?` note players find most often). There is no floor
  under the gate, only a one-tile hole, so nobody can stand in the doorway. A partner on the east
  lip with 4 px of themselves over the hole does take the closing gate on their head (measured:
  it rests at 30 px), but the opening it leaves is over the hole, and nobody can get past them.
  Scripted: *Fire props the gate on his head while Water leaves her seat and follows* (Water ends
  up in the pit).
- **Air fetches the crate alone.** The plug is ice, and only Fire melts it. Scripted: *Air goes up
  for the crate alone, without Fire*.
- **Someone else in the seat.** Water's seat hangs over her water and the crate's seat over sludge,
  so no other body can sit in either. A flier only touches a plate for a moment, and the gate can't
  be held, so a moment is useless. Air gliding over the pool to brush the plates also has nowhere
  to land but the water.
- **Climbing to the loft without Air.** The loft floor is eleven tiles above the east room. A
  two-player boost reaches about seven, and nobody but Air rises in a 0.9 breeze.
- **Fire jumping from the crate to the bank** instead of riding Water: the bank is six tiles of
  water away.
- **Getting past a shut gate through the pit.** The pit only leads back west. Air, the only one who
  can jump out of it, meets the bottom of the shut gate before her feet clear the floor.
- **Air carrying two riders** (Fire and Water) up the breeze: Air with two riders doesn't rise,
  and Water has nothing to do upstairs anyway.

## Novelty, and what was tried first

`node tools/novelty.mjs passing_loop`: **PASS (invented)**. `courier-rides-the-key-into-the-pool`
is new to the vocabulary. The level's first half is honestly an existing idea,
`stand-in-carried-back-to-the-doorman` (Understudy, also three players), and is tagged as such.
Here the stand-in isn't carried back through the gates: it is posted down a chute, and the posting
strands its courier inside the keyholder's own liquid. Ideas: `courier-rides-the-key-into-the-pool`,
`stand-in-carried-back-to-the-doorman`, `fan-passenger`, `twist-stranding`.

Tried first, and dropped:

- **Tiebreak**, a seesaw that levels on a tie (Fire + Water weigh what Earth weighs, a crate breaks
  the tie). That is the campaign's **Ballast**.
- **Points for two travellers**: one freezepad, two pools in opposite phase, and Fire and Air each
  holding the key to the other's home on the far bank. Measured: Water shuffling or hopping on the
  pad keeps **both** pools frozen at any grace above about 10 ticks (a greedy shuffler held both
  frozen indefinitely at 15). A grace short enough to stop that kills any partner standing on a
  pool when she moves. The same holds for doors on a Water plate, since a head props them. That
  machine couldn't be made both honest and safe.

## Length

21.6 s, under the 30 s mark. The further phase I built and tried was **Water rowing the crate**.
In that version the chute dropped the crate (with Fire on it) into open water. Water had to push it
east to row Fire to the bank, then hop round it and float it back onto her seat. Measured: a pushed
float does carry its rider. It wasn't real puzzle, for three reasons. Water could simply push the
crate onto her seat before Fire came down, and then Fire fell into the water and died. A crate
pushed off an island can't climb back onto it, which made a soft-lock. And the rowing only added
walking once the idea was seen. Putting the crate's seat on sludge fixed all three, and the rowing
phase went with it. No other phase I could find adds a decision rather than a walk.

## Kinship with the campaign

- **Chimney Sweep** (`l41`): only a passenger on Air's head can reach the hatches up the fans.
  Here Air's passenger is the only one who can open the way down to the crate, and the ride is
  the start of the level, not the puzzle.
- **Elementarium** (`l32`): riding through a liquid on its owner's head. Here the ride is a rescue,
  and only needed because the key landed with its courier on it.
- Repo, three players: **Understudy** (`understudy`), the doorman whose key is in her own pool and
  whose stand-in starts at the far end. Understudy carries the stand-in back through gates and
  sills element by element. Here it is posted in one go, and the posting is what strands Fire.
