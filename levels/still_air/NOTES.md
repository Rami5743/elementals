# Still Air

**Introduces:** a gale that is a one-way street by weight. A 2.0 updraft fills the only shaft from the upper
hall down to the lower one. It holds Fire, Water and Air at its top, so they can never go down it, and Earth falls
straight through it as if it were not there (measured: ten tiles in about 40 ticks; at 2.7 he hangs instead).
From the foot, the same gale carries the light three back up and never Earth.

Fire + Water + Earth + Air. Motor challenge on: the one way down for the light three is a pause in the gale, and
the pause is the overlap of two clocks at opposite ends of the upper hall. Both clocks run 400 ticks; Fire's run
from his button back to the lip is about 120 ticks and Air's from the turbine about 110, so the two of them have
to start their clocks within a couple of seconds of each other and then run straight. A miss costs a retry,
never the level (see failures).

## The machines

- **The gale:** a fan in the shaft (2 wide, from the upper hall's roof to the foot), strength 2.0, wired
  *inverted* with `required: 2` to the turbine and the clock. It stills only while **both** run.
- **The turbine** (Air only) at the far end of the turbine room, upper right, `duration` 400. The room's door
  **g1** reaches the roof.
- **The clock:** a timed button (400 ticks) at the end of the lava tunnel, upper left. The tunnel is one tile
  high with four tiles of lava in its floor, so only Fire reaches it (nobody can jump or glide over the lava).
- **The scale:** a heavy plate in the one-tile gallery at the bottom. It drives two doors: it **opens g1**, and
  it **opens the landing**, a four-wide trapdoor at the foot of the shaft over a sludge pit. Held, the room is
  open and there is nothing to land on; free, the room is shut and the landing is there.
- **The alcove:** a ledge halfway up the shaft's right wall, opening down into the lower hall. Water's freeze
  pad is in it. Nothing reaches it from the hall; the only way in is to ride the gale up from the foot and steer
  out at the right height.
- **The pool:** four tiles of water in the floor of the one-tile gallery between the scale and the homes.
  Frozen for 1800 ticks after Water leaves the pad. Nobody jumps in the gallery, so it is frozen or it is Water's.
- **The drop hole** from the lower hall into the gallery has a one-way ledge in it (press Down to go through).
  Anyone can jump back up onto it and into the hall (measured for Water and Earth), so the gallery is never a trap.

## The intended solution

1. **Earth goes first, alone.** He steps into the gale and falls straight through to the landing (it is there:
   nobody is on the scale yet), goes along the passage into the lower hall, drops into the gallery, takes his gem
   and stands on the scale. The turbine room opens, and the landing at the foot vanishes.
2. **Air** goes into the turbine room (gem on the way) and waits by the turbine. **Fire** wades the lava tunnel
   (gem) to the clock. **Water** waits at the left lip.
3. **The two clocks, together.** Fire presses the clock and Air spins the turbine on the same count. The gale
   stills. Both run back to the shaft.
4. **Earth lets go the moment Air is out of the room.** Stepping off the scale shuts g1 behind her and puts the
   landing back under the shaft. Air drops from the right lip, Fire from the left, and once both have walked off
   the foot, Water drops last.
5. **Water waits at the foot for the gale to come back.** When the clocks run out it carries her up; she steers
   right into the alcove, stands on the freeze pad (the gallery pool freezes), and walks off the alcove's end down
   into the lower hall.
6. **Home through the gallery,** which nobody can pass anybody in: Earth first (he is already in it, by the
   scale) to the far home, then Air, Fire and Water. Water's gem lies over the pool.

Recorded solution: 31.1 s. Par 90 s.

## Why each player is needed

- **Earth** is the only one who can be below before the gale is stilled, and the scale is heavy, so he is the
  only one who can open the turbine room. Without him nobody ever reaches the turbine.
- **Air** is the only one who can spin the turbine, one of the two clocks.
- **Fire** is the only one who can reach the other clock (lava tunnel).
- **Water** is the only one who can freeze the gallery pool, and the pad for it is reachable only by riding the
  gale up from the foot. Without the pool frozen, nobody but Water reaches the homes.

## The interlock

The scale costs a floor. Earth's one press opens the room Air must work in **and** takes away the landing
everybody must arrive on. He cannot have both, so his hold has to end inside the clocks' window, after Air is
out of the room and before anybody drops. And his own descent is a one-way trip he must make before anything
else can happen: the gale never lifts him, so from the first step he is below for good.

## The insight and the twist

The gale is not a wall but a sieve that sorts by weight, and it sorts both ways. The heaviest, slowest player
has to go first and alone, down the shaft the others are waiting at. Then the machine everybody waited to stop is
the one Water needs running again: the pad is reachable only on the gale's way *up*.

The counter-intuitive moves are Earth letting go of the scale while the whole plan seems to rest on it, and
Water standing still at the foot of the shaft she has just been told to clear.

## Likely failures and how players recover

- **Air spins the turbine alone, or Fire presses alone** (plausible wrong plan 1): the gale needs both at once,
  so it never stills. Both clocks can be started again whenever their runners are back at them.
- **The clocks started a few seconds apart** (plausible wrong plan 2: "Fire goes when he gets there"): the
  overlap is too short for the runners to reach the lip and drop. Wait for both clocks to run out and do it again
  on a count; nothing has changed.
- **Earth lets go too early:** g1 shuts with Air inside. He steps back on the scale and the door opens again
  (the landing goes with it). Nobody drops onto a missing landing by accident: it is in plain sight at the foot.
- **Earth holds on too long:** nobody can drop. If somebody drops anyway, it is a fall into sludge and a respawn
  at the upper checkpoint. The machines are as they were.
- **Water leaves the foot before the gale returns:** she walks back into the foot; the gale picks her up from
  there whenever it is on.
- **Water is lifted past the alcove:** she rides to the top of the shaft. She can't go down while the gale blows,
  so the clocks have to be run once more for her (Fire is below by then, so Air and Fire would need the upper
  hall again). That costs time, but the level stays winnable because the light three ride the gale up from the
  foot to the upper hall whenever they like.
- **The pool thaws before everyone is across** (it holds for 30 s), or **Water goes into the gallery before
  freezing it**: she climbs out by the ledge in the drop hole, walks back to the foot of the shaft and rides the
  gale up to the pad again.

## Shortcuts that were closed

All three are scripted in `solution.mjs` and fail in `check`:

- **One clock is enough** (Fire never presses): the gale never stills; nobody but Earth gets down, and the pool
  is never frozen.
- **Water rides down on Earth's head:** the gale lifts her off him at the lip; she never gets down the shaft.
- **Air glides out over the empty pit while Earth keeps the scale** (no landing needed): the shaft's walls run
  down to the passage, which is one tile high, and the pit is four wide, so Air can't steer out of the fall in
  time. She dies in the sludge.

Also checked by hand: g1 and the turbine room reach the roof; the lava tunnel and the gallery are one tile high
(no jump, no glide); the scale is heavy and lies in the gallery, where only Earth is before the first pause; a
rider in the gale can't descend by steering, because the shaft is exactly as wide as the gale.

## Novelty

PASS (invented). New keys `gale-is-one-way-by-weight` and `one-plate-opens-the-room-and-takes-the-floor`.
`wind-off-enables-descent` (Windfall Quartet) is honestly here too. There, Fire alone goes down a fan that blocks
him and comes back up it, and the operators are a chain of permissions. Here the gale is a sieve by weight: it is
no barrier to Earth at all, which is what makes him first, alone and stranded below, and the pause is the overlap
of two clocks that two runners have to beat. The core tag's resemblance to Single File and Carried Across is only
in shared words ("only", "stone", "falls"). Neither has a draught.

## Kinship with the campaign

Nearest is **Slow Fall** (a draught that slows a fall past a column of switches). There the draught is a timer
that everybody passes through together. Here it is impassable to three of the four and no obstacle at all to the
fourth, and the timer is a pair of clocks that stills it.
