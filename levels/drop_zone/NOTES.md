# Drop Zone

**Introduces:** a glide nobody can ride to the end. Air is the only flier and lands only on its own
void mist, and the only places anybody else can get off are pockets of their own liquid on the
pillars under the flight path. So every passenger hops off in mid-air, straight up, over their own
pocket, and falls straight down into it while Air flies on; and each pocket is the top of that
element's own road to the far bank.

**Group:** Fire + Water + Earth + Air. **Motor:** on.

## The map

- **Start bank** (left, floor row 7). Under it a well of one-way ledges climbs back up from the pit.
- **The chasm** (cols 5–23). The pit (cols 5–10, floor row 16) catches anyone who falls short and
  leads back to the well. Then three pillars stand shoulder to shoulder, each topped by a pocket:
  - Fire's: lava at col 11, and beside it the open top of a shaft (col 12) that drops onto a lava
    tile at the bottom and into **Fire's tunnel** (row 19), where a **torch** lights the gale.
  - Water's: water at col 14, a shaft at col 15 that drops onto a water tile into **Water's tunnel**
    (row 17). Her **freeze pad** is in that tunnel at col 29, right under Earth's slot; further on
    the tunnel drops into Fire's.
  - Earth's: a three-wide mud pocket (cols 17–19, row 13). From it a one-tile **slot** (row 12)
    runs right over the **landing pool** (row 13), which is ice only while Water stands on her pad
    and for a second after. **Fire's ice block** seals the slot's far end.
- **Air's landing** is a strip of void mist (row 11, cols 20–29), the roof of Earth's slot: open sky
  over its first four tiles, then a one-tile tunnel to the far bank.
- **Far bank** (cols 30–38, floor row 13). Both tunnels end at the foot of a **gale** (2.7, col 38),
  lit by the torch, which lifts Fire and Water (never Earth) up to the bank.

## The intended solution

1. **Fire rides first.** He climbs onto Air at the edge of the start bank. Air jumps and glides;
   over the lava Fire hops straight up off Air's head, falls into his pocket and takes his gem,
   which hangs over the lava, then steps into the shaft. In his tunnel he passes the torch and
   lights the gale, rides it up to the far bank, and leans on the ice block at the end of Earth's
   slot until it melts. Air turns back as soon as Fire is off, drops into the pit and climbs the
   well.
2. **Water rides second.** Same flight. She hops off over the water, takes her gem, goes down her
   shaft and stops on her freeze pad under the slot. The landing pool freezes. She does **not** go
   on up the gale yet.
3. **Earth rides last.** Over the mud he hops off and drops into his pocket (his gem hangs over
   it). Air flies on and lands on its mist (its gem hangs above it), and walks through the one-tile
   tunnel to the far bank. Earth walks the slot over the ice that Water is holding, past the place
   where Fire's ice block was.
4. Once Earth is out of the slot, **Water** walks on along her tunnel, drops into Fire's, rides the
   gale up and goes home. Everyone is in their door.

Solved by the script in 31.1 s; par is 3900 ticks (65 s), twice the solution rounded up.

## Why each player is needed

- **Air** is the only one who can cross the chasm, and the only one who can land on the mist. It
  makes three flights and comes home through the pit twice.
- **Fire** is the only one who can get off over the lava and survive the lava at the bottom of his
  shaft. His tunnel is the only one with the torch, so without him the gale never blows and Water
  can never come up; and only he can melt the ice that seals Earth's slot.
- **Water** is the only one who can get off over the water and walk her tunnel, and the only one
  who can freeze the landing pool, from her pad underneath it.
- **Earth** is the only one who can get off over the mud. His slot is his own road: nobody else can
  reach it, because it is entered only from the mud.

No two are interchangeable. Fire and Water have similar journeys, but Fire's tunnel lights the
gale and his touch melts the ice, Water's pad is the ice under Earth's feet, and each pocket kills
the other.

## The insight

You can only get off where the ground is yours. The glide is not a ferry to the far bank: Air cannot
carry anybody there, because the mist that Air lands on is death to everyone else, and the tunnel
behind it scrapes off anybody still riding. Every passenger has to let go in mid-air, and the way
to do it is to hop straight up: airborne, a body keeps only its own speed, so you fall straight
down where you hopped while Air glides on. The order comes from where each road leads: Fire's
tunnel lights the wind Water needs, Water's pad is the ice Earth walks on, and Fire's touch opens
the end of Earth's slot. So Fire, then Water, then Earth.

The counter-intuitive step is Water's: she reaches the foot of the gale that would take her home
and has to stop short in her own tunnel, under the ice, until Earth has walked over her.

## Motor challenge

- **The hop-off.** Each pocket is two tiles wide (liquid and shaft, or three tiles of mud), next to
  a neighbour's pocket that kills. The passenger can steer the fall, and Air can slow down by
  holding nothing, so it is a fair aim, not a twitch. A hop that misses short lands in the pit,
  which leads back to the well; that costs a flight, not the level. A miss into somebody else's
  liquid is a death.
- **Air's landing.** Air has to come down on four tiles of open mist between the mud pocket (deadly
  to Air) and the start of the one-tile tunnel. The natural glide reaches it with about a tile and
  a half to spare either way.

## Likely failures and how players recover

- **Riding too far.** A passenger who stays on is wiped off into the mist by the tunnel, or falls
  into the wrong pocket. Over the pit the cost is a walk back up the well.
- **Earth or Water first.** Earth in his pocket waits for ice that cannot come yet (Water is not on
  her pad and the slot is still sealed), and Water at the foot of the gale waits for wind that is
  not blowing. Neither loses anything by waiting: Air fetches Fire, then the other. If Air lands
  on its mist too early it is not stranded either: it walks back out along the mist, hops onto the
  rock beside Water's shaft, and glides home over the lava into the pit.
- **Water going straight up.** If she rides the gale before Earth is across, the pool thaws a second
  after she leaves the pad and Earth cannot cross. A one-way ledge in the far bank's floor
  (col 33, between Air's door and Fire's, where nobody's route stops) drops onto a water tile in
  her tunnel, so she presses Down there, walks back to her pad, and comes up again afterwards.
  That ledge is death to anyone else who drops through it on purpose. Earth stepping into the slot
  while the pool is water is a death; he can see that it is not ice.
- **Air missing the mist.** It glides into the pit; walk back and fly again.

## Shortcuts that were closed

All in `solution.mjs` under `shortcuts`, and `check` proves each fails:

- *Earth stays on Air to the mist and walks on from there.* Air can land with him aboard (its own
  liquid carries a rider), but the one-tile tunnel wipes him off onto the mist and he dies
  (x = 23.2, at the tunnel mouth). There is nowhere else for a stack to land.
- *Fire jumps for his pocket from the bank, without Air.* The pocket is six tiles out and the pit
  is five tiles deep, so he falls into the pit and cannot climb any pillar.

Also checked by reasoning:

- **Head-stacks from the pit.** The pockets are five tiles above the pit floor: a rider on a
  partner's head reaches about 3.6, a stack of two about 4.6.
- **Water jumping from her pillar to the slot or the pool.** From the rock beside her shaft the
  pool is four tiles away over Earth's mud; she clears three.
- **Two riders at once.** The start bank's ceiling is just high enough for Air and one rider at the
  top of the jump; a second rider bumps it, the launch is cut short and the glide comes down short
  of the mist. Not scripted; if a group finds a way to carry two, it saves one flight but skips no
  part of the puzzle.
- **Air landing on the ice.** The landing pool lies under the mist strip, inside the one-tile slot;
  Air can reach it only through the mud.
- **`check`'s door-jump warnings** do not apply: the level has no doors.

## Gems

Each gem hangs two tiles over its owner's liquid: over the lava (11, 9), over the water (14, 9),
over the mud (17, 11) and over the mist (22, 8). Fire and Water can drop straight down their shafts
without ever touching their liquid; the gem is the reward for landing in the liquid itself, which
is the narrower target, and then hopping up before stepping into the shaft. Earth and Air take
theirs with a jump in the place they had to land.

## Kinship with the campaign

The nearest campaign level is the one built on `glide-dismount`, where a passenger gets off a glide
halfway onto a pillar in the middle of the gap. There one passenger steps off once, onto rock,
and the puzzle is the pillar. Here getting off is the whole level: three passengers, three
liquids, and the drop is element-locked because the only ground under the flight is somebody's
liquid. Updraft (`l09_updraft`) has a torch that wakes a fan; here the torch is lit in passing, deep
in Fire's own tunnel, for somebody else's ride.

Nearest in this repo: **Return Fare** (`return_fare`, 4p, coined the same day), also a ferry made of
Air with a pool landing that Water freezes and a mist walkway. There Air strands itself on the far
bank and has to be sent home, and the landing is where the passengers get off. Here nobody may get
off on the landing at all, and Air goes home through the pit; the puzzle is where each passenger
can let go.
