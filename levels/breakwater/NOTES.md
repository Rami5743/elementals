# Breakwater — notes

**Introduces:** a buffer stop that hangs in the air. Earth's rolling stone has to come to rest on the
last tile of a lake, right at the lip of a drop, and the only place to stand in its way there is
mid-air over the drop, where a timed updraft holds Water at the stone's height and Earth falls
straight through. A stone that stops on open water can never be moved again, so it is one shot.

**Groups:** Water + Earth. **Motor:** on (one coordinated release, retryable; see the timing below).

## The intended solution

The stone runs a circuit. From the top of a one-tile lift shaft (x=9) it is pushed onto a long
slope, rolls across the bank (x=18-19), over the one-tile lake (x=20) and off its lip into the
drop (x=21-22). At the bottom of the drop a conveyor (lever at x=21, row 18) carries it left
through a tunnel, down a ramp (x=11) and across one tile of mud (x=10) onto the lift, whose heavy
plates in every row of the shaft take it back up to the head of the slope.

1. Earth pushes the stone off the shelf into the shaft; the lift brings it up to the head of the slope.
2. **Earth lets the first stone go.** Nobody can stop it yet: the blower that powers the updraft
   (button at x=33 on the far ledge) is behind a gate (x=31) that latches only when something
   heavy falls down the drop (a heavy plate across the drop at row 17). The stone falls through
   it, the gate latches, and the stone comes to rest on the stopped conveyor.
3. Water drops down the drop after it (the updraft is off) and throws the conveyor lever. The
   stone is between her and the chimney, under a one-tile roof, so she rides the belt ahead of it
   into the tall part of the tunnel, hops it, walks back against the belt and rides the always-on
   chimney (x=22) up to the ledge and on through the latched gate to the blower.
4. Earth followed the first stone down the slope. His gem is in the tunnel (x=16): once the stone
   is riding the lift he drops into the drop, rides the belt past the gem, swims the mud and falls
   into the pocket under the raised lift (the stone holds it up at the top). The one-way stair
   behind the shaft (x=6-7) takes him back up to the start room, behind the stone.
5. Water presses the blower (the updraft at x=21 runs for 7.5 seconds), leaps down onto the lake
   and steps right into the updraft, hanging there with her body at the stone's height. Earth,
   seeing her in place, pushes the stone off the lift. It rolls down, across the lake, and stops
   against Water on the last tile of water.
6. Water slides right into the chimney and rides up to the ledge; her gem hangs high in the hall
   (x=29, row 11), a jump on the way home (x=36). Earth walks across the top of the shaft before the
   empty lift sinks, down the slope, steps onto the floating stone (2 px below the bank) and jumps
   to the ledge (x=23+), home at x=26.

Solved in 30.1 s; par 70 s.

**Timing.** From the blower, Water needs about 3 s to be in the updraft, and the stone about 2.3 s
from Earth's push to the lake. Earth can push anywhere from 0.7 s to 5.2 s after the blower clicks;
pushing when he sees her in place leaves about 2.2 s of updraft to spare. A miss sends the stone
down the drop and round the circuit again (about 12 s), and the blower can be pressed again.

## Why each player is needed

- **Only Earth moves the stone** (Water cannot push a boulder, and nobody can push a float in
  open water: measured). Only Earth can send it down the slope, first and second time.
- **Only Water can stop it on the last tile.** Out past the last tile there is no floor; the
  updraft (strength 2) holds Water at the stone's height, while Earth is not lifted by it at all.
  And only Water can reach the far ledge with the blower (she walks on the lake and rides the
  chimney; Earth is not lifted).
- **Earth needs the moored stone** to reach his exit: from the bank (one tile of headroom over
  x=19) he cannot jump, and the ledge is out of reach from anywhere else.

## The insight

The stone must stop where nobody can stand — so somebody has to stand in the air. The obvious
brake, Water standing on the lake in the stone's path, does not work: the stone arrives at bank
height and slides onto the head of whoever stands in the water, and goes over the edge with her.
The second insight is the order: the blower is locked until something heavy falls down the drop,
so the stone has to be let go once on purpose before it can be stopped.

## Likely failures and how players recover

- **Water stands on the lake** to stop the stone: it rides onto her head; if she then steps off
  the lake it falls down the drop with her (scripted shortcut: the level is not finished). The
  conveyor brings it back; it costs one round trip.
- **Nobody is in the updraft when the stone arrives**, or the updraft runs out: the stone goes
  over the edge, the conveyor and lift bring it back up, Water presses the blower again.
- **Earth pushes too early or too late:** same: one more round trip.
- **Earth jumps off the bank** before the stone is moored: he cannot clear the lake with only one
  tile of headroom over x=19 (scripted shortcut). From the foot of the slope he lands in the drop,
  which only sends him round the circuit.
- **Earth is down in the basin while the stone waits at the top.** The stone holds the lift up
  there and only Earth can push it off, so the lift cannot fetch him. This is what the stair is
  for: he goes on to the bottom of the shaft, drops into the pocket under the raised lift, and
  climbs the one-way ledges (two tiles apart, inside Earth's jump) to the start room. The
  recorded solution takes this route for his gem, so it is proven every time `check` runs.
  He cannot be pinned in that pocket: the lift only comes down after he has pushed the stone off.
- **Water lets the conveyor carry her to the lift.** The belt runs into a tile of Earth's mud in
  front of the lift; she dies there (scripted shortcut). Without it she reached the lift ahead of
  the stone, the stone stopped half on the platform against her, and the lift carried it up
  half on and wedged it in the shaft for good. An idle Water is only carried to the top of the
  ramp; she has to walk down it into the mud.
- **Water falls down the drop:** the always-on chimney takes her back up.

Known weakness: the stone can still be lost into the pocket if Earth *rides or stands on the
lift* exactly while the stone comes along the belt (measured: the stone drops under the raised
platform and the lift settles on it). Nothing in the intended route puts Earth on the lift then;
he has no reason to be on it while the stone is out on the circuit. Likewise Earth swimming the
mud can ferry Water across on his head to the shaft bottom; she can hop out while the lift is up,
and if it settles on her, Earth stepping onto the lift lifts it off her (measured).

## Shortcuts that were closed

- *Water stops the stone standing on the lake* — fails: the stone slides onto her head and never
  floats on the last tile.
- *Water stops the stone from the always-on chimney* — fails: the chimney carries her above the
  stone's height, the stone rolls under her into the drop, and Earth, following it, dies in the lake.
- *Earth jumps the lake from the bank* — fails: he can only reach the drop, never the ledge.
- *Water rides the conveyor ahead of the stone onto the lift* — fails: she dies in the mud.
- *A partner holds a gate open*: the only door (x=31) latches open, so there is nothing to hold
  (check reports no ? notes).
- *Earth rides the stone*: the chute at the head of the slope is one tile high, so he cannot jump
  onto it, and the bank's one-tile roof would scrape him off.
- *The stair*: it joins the pocket under the lift to the start room, which the lift already joins.
  It skips nothing, it is a floor from above, and Water cannot reach its foot past the mud.

The core tag shares only the words "only" and "stone"/"stop" with Cold Convoy and Purchase; neither
is about stopping a moving stone, and nothing in either hangs in a draught.

## Kinship with the campaign

Nearest: **Rockslide** (a boulder that rolls, a plate it rolls past, and a partner in its way) and
**Express** (a boulder racing a timed gate). There a partner standing on the ground is the brake;
here the stop has to be made where there is no ground at all, so the brake is Water hanging in an
updraft at the lip of a drop, and the stopped stone becomes a float nobody can ever move again.
