# Borrowed Wind: design on paper (written before any JSON)

Group: Fire + Earth + Air. Motor: ON (one time-pressure moment).

## Core, in one sentence

Earth's heavy plate keeps the gale over the chasm blowing, but the turbine across the chasm can
only be reached while he lets go of it, so Air has to fly over on his wind, have him switch it
off, wind the far turbine, and fly *back* across on that borrowed wind to carry him over before
it runs down.

core tag: `far-clock-is-reached-only-while-the-key-lets-go`
ideas: `key-lets-go-to-open-the-far-clock` (coined), `turbine-self-timer` (new at 3p),
`hold-switch`, `twist-backwards`.

## Measured before designing (probes in the scratchpad)

- A gale of 1.8 over a sixteen-tile chasm: Fire and Air walk across it at full speed, bobbing at
  the fan's top. Earth is never lifted.
- Air carries Earth across any gale from 1.54 to 2.7. Fire carrying Earth sinks at 2.2 and
  below (only 2.7 lifts the pair). So at 1.8 Earth crosses only on Air's head.
- Air's widest gap is 10 tiles; the chasm is 16, so nobody crosses without wind.

## The map

- West bank (start): Earth's heavy plate P near the lip.
- Chasm 16 wide, gale G over it (on while P OR the turbine T runs). No liquid anywhere: the
  chasm floor is plain rock five tiles down, with stairs back up to the west bank, so a fall
  costs a climb, never a life.
- East bank: exits, Fire's plate F, then two doors in series into a nook holding turbine T
  (run-down of about 12 s): N1 is open only while P is NOT held (inverted), N2 only while F is.

## Each player's job, and why only they can do it

- **Earth**: the only body heavy enough for P, so the only one who can make the first wind.
  Also the only one who cannot cross on the wind, and so has to give the plate up.
- **Air**: the only one who touches a turbine, and the only one the gale lifts with Earth on
  her head.
- **Fire**: crosses on Earth's wind and holds F, the second door into the nook, while Air is in
  there. Earth is across the chasm from F and Air is the one inside, so it can only be Fire.

## Forced order (not readable off the map)

1. Earth onto P: the gale blows. (N1 shuts.)
2. Fire and Air cross on it.
3. Fire onto F: N2 opens.
4. **Earth steps OFF his plate**: the gale dies (nobody is over the chasm), N1 opens.
5. Air goes in, touches T: the gale blows again, on T's clock.
6. Air comes out (Fire may now leave F).
7. **Air flies back west** across the chasm on the borrowed wind.
8. Earth climbs onto Air's head beside his plate.
9. Air carries Earth east before T runs down. Motor moment: steps 6–9 inside one run-down.
10. Everyone home.

## The twist

Two of them. The switch that makes the wind has to be switched off for the wind's other switch
to be reached. Then the flier, having arrived, has to turn round and go back the way she came.

## Plausible wrong plans, and why they fail

- "Air winds the turbine, then Earth rides over on Earth's own wind": the turbine's door is shut
  while Earth holds the plate, and the plate's wind dies the instant he steps off it to climb on
  Air. Recovery: nothing lost; the plate is still there.
- "Earth lets go first, then everyone crosses on the turbine": nobody reaches the turbine
  without a wind, and Air cannot glide 16 tiles. Recovery: Earth back on the plate.
- "Air winds the turbine, Earth steps back on the plate so the wind never dies, Air strolls back
  and then they cross": the carry needs Earth off the plate, so it runs on the turbine's clock,
  which started when Air left the turbine. Too late; they drop into the chasm and climb out.
- Too slow on the round trip: the wind dies over the chasm and Air and Earth drop to its floor,
  climb the stairs, and go again. Costs one round, never the level.

## Shortcuts to prove closed

- Earth climbs out of the chasm on the east side from a stack (east wall 5 tiles; Earth on Fire
  on Air reaches about 4.2).
- Fire carries Earth across (sinks at 1.8).
- Air glides the chasm without wind (16 > 10).
- Earth reaches the turbine nook without the second door (it needs F, which is on the far bank).

## Recovery (no soft-lock)

Anyone on the east bank can drop into the chasm and walk back up the west stairs, so Earth can
always get back to his plate, and the plate always makes a wind for Air. No liquid anywhere, so
there are no deaths.
