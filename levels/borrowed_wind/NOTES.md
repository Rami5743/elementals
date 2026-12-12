# Borrowed Wind

**Introduces:** a far clock that can only be wound while the near key lets go. Earth's heavy plate makes the gale over the chasm, and Earth is the one body that gale never lifts. The only other wind is a turbine on the far bank, and its door is shut for as long as Earth stands on his plate. So Air crosses on his wind and he switches it off. She winds the far turbine and flies **back** across on that borrowed wind to fetch him, and the return, the climb aboard and the carry all have to fit inside one run-down.

Fire + Earth + Air. Motor: one time-pressure beat (Air's round trip on the turbine), measured below. No liquid anywhere: nobody can die in this level.

## The map

- **West bank** (start), with **Earth's heavy plate** by the lip.
- **The chasm**, sixteen tiles wide, filled with a **gale (strength 2)** from just under the banks' height down to its floor. The gale blows while the plate is held **or** while the turbine runs. Fire and Air walk across it at full speed, bobbing at its top. Earth is never lifted: he crosses only standing on Air's head (measured: Air with Earth rides every gale from 1.54 to 2.7; Fire with Earth sinks at 2.2 and below). The chasm floor is plain rock five tiles down. Stairs at its west end lead back up to the west bank, and its east wall is five tiles of rock.
- **East bank**: the three exits (Air's at the lip, then Earth's, then Fire's), Fire's **hold plate**, and a nook with the **turbine** (on while Air touches it and for 690 ticks, 11.5 s, after she leaves). The nook has two doors in series. The **outer door** is wired *inverted* to Earth's plate, so it is open only while nobody holds the plate. The **inner door** is open only while the hold plate is held.
- A sign over the chasm: *The turbine keeps the wind up for a while after Air lets go.*

## The intended solution

1. Earth walks down the stairs for his gem on the chasm floor and back up (the gale is off, so the floor is just a floor). Fire jumps for his gem over the start.
2. **Earth stands on his plate.** The gale blows, and the outer nook door shuts.
3. **Air crosses** on it (hopping over Earth) and waits at the nook. **Fire crosses** and stands on the hold plate, so the inner door opens.
4. **Earth steps off his plate.** The gale dies, with nobody over the chasm, and the outer door opens.
5. **Air goes in**, hops for her gem over the turbine and touches it. The gale blows again, now on the turbine.
6. Air comes out (Fire may leave the hold now and go home) and **flies back west** across the chasm on the turbine's wind, landing beside the plate.
7. **Earth climbs onto Air's head.** Air walks into the gale with him and carries him over, landing on her own door at the lip. Earth steps off into his.

Recorded: 22.9 s (par 50 s), three gems.

## Why each player is needed

- **Earth** is the only body heavy enough for the plate, so the only one who can make the first wind. He is also the only one the wind cannot carry by himself, so he can never hold the wind *and* use it.
- **Air** is the only one who touches the turbine, and the only one who can carry Earth in the gale (Fire sinks with him).
- **Fire** holds the inner nook door while Air is inside. At that moment Earth is on the far bank and Air is the one in the nook, so there is nobody else. (Fire's role is the one body-only role here; a Water would do the same job.)

## The insight

Two things look wrong and are right. The one who makes the wind has to **switch it off**, with everyone he needs already across, to get at the other wind. Then the flier who has just arrived has to **turn round** and go back the way she came, because the passenger is on the near bank and the clock is on the far one.

## The motor beat (measured)

The turbine runs for 690 ticks after Air leaves it. Air needs that clock to come out of the nook, fly sixteen tiles west, land beside the plate, take Earth aboard and fly sixteen tiles east. The recorded solution uses 551 ticks, so **the window has 139 ticks (2.3 s) to spare**. It is the only precision moment in the level, and it is legible: the sign names the run-down, and the wind visibly stops. Everything before it is untimed (Earth's plate wind lasts as long as he stands there).

A miss costs a round, never the level. If the wind dies with Air and Earth over the chasm, they drop five tiles onto rock, walk west, climb the stairs, and Earth takes his plate again (`recovery.mjs`, case 1).

## Likely failures and how players recover

All five are played out in `recovery.mjs` (`node levels/borrowed_wind/recovery.mjs`), each ending in a win with nobody dying.

1. **Earth climbs on Air beside his plate and they set off on his own wind** (the first plan everyone tries). The wind dies the instant he leaves the plate, and they drop into the chasm. They climb out, and now they know.
2. **Air goes for the turbine while Earth still holds the plate**: the outer door is shut. Earth has to let go, and seeing why is the first half of the puzzle.
3. **Earth lets go while Fire is still over the chasm**: Fire drops to the floor and climbs the stairs. Earth steps back on and Fire crosses again.
4. **Fire steps off the hold with Air in the nook**: the inner door shuts and Air is shut in with the turbine. Fire steps back on, and Air touches the turbine again on her way out so her clock starts fresh.
5. **Too slow on the round trip**: see the motor beat. Retry from the west bank.
6. **Air flies back west after the carry**, and the wind dies behind her. Air is stranded west and Earth east, with no wind and no plate-holder. Earth jumps down into the chasm, walks back up the west stairs and makes the wind again. The chasm floor runs one way, east to west, so whoever is on the east bank can always get back to the plate, and the plate always makes a wind. Nothing is ever stranded for good.

## Shortcuts that were closed

Each is a script in `solutions.sets[0].shortcuts`, and `check` reports each failing for the reason named:

- **Earth rides Air on his own wind**: the wind dies as he leaves the plate (they end on the chasm floor).
- **Air reaches the turbine while Earth holds the plate**: the outer door is inverted on the plate (Air stops at x=32.7).
- **Earth climbs the chasm's east wall off a stack of Fire on Air**: Earth's best jump from the stack tops out 0.8 tiles below the bank.
- **Fire flies back on the turbine's wind and ferries Earth himself**: Fire and Earth sink into the chasm (strength 2 lifts that pair nowhere; it takes 2.7).
- **Air glides the chasm without wind**: from a full run-up she lands on the chasm floor before x=20, seven tiles short.

Gates held open (the two `?` notes from `check`):

- **Outer door**: a body under it while Earth steps back on his plate keeps it open. That skips nothing. The carry still needs Earth off the plate, so it still runs on the turbine's clock, which starts when Air leaves the turbine. And holding the door needs a third body on the east bank, where Fire is already needed on the hold.
- **Inner door**: Air under it when Fire steps off holds it, but she then has to go deeper to touch the turbine and it shuts behind her. Fire has nothing else to do at that point, so there is nothing to skip.

Also checked: the gale strength (2.0) sits well inside both behaviours it is for. Fire hovers from 1.6, and Fire with Earth only rises at 2.7.

## Kinship with the campaign

Nearest is **Hoist** (`l72_hoist`, Fire + Water + Earth). There a heavy plate powers a gale, a boulder takes Earth's place on the plate, and Earth rides up on Fire's head. Here nothing can take Earth's place. The wind that replaces his is on the far side of the chasm, and its door opens only when he lets go. So the carrier must cross first, have the wind switched off under the key, wind the far clock, and come back for him inside its run-down. **Updraft** (`l62_updraft`) also has a gale on a clock that its starter must beat. Here the starter's run is a round trip, and the clock is the only wind there is.

The novelty check flags the core tag's words ("earth", "wind") as close to **Sky Key** (`sky_key`). There, Earth is flown *into a lock* on Air's head while a third player runs a gate the wind holds open. Here Earth is never a key on the wind. He is the key *to* the wind, and what has to be worked out is that he lets go of it and that the far clock has to be fetched back across the chasm. Novelty: `PASS (invented)` on `far-clock-wound-only-while-the-key-lets-go`.

## Review checklist

1. Campaign idea: see above. 2. No element barriers at all. 3. Order forced: the turbine cannot be reached until Earth lets go, Earth cannot cross until the turbine runs, and nobody but Fire can hold the inner door. Every stand-in is scripted as a failing shortcut. 4. The run-down is on a sign, and the inverted door is visible (it drops as Earth steps on). 5–7. No. 8. The time is crossings that are the mechanism; the only detours are the three gems. 9. The motor beat is at the end but retryable from the west bank. 10. One gem each: Fire's over the start, Earth's on the chasm floor, Air's over the turbine. 11. Name checked against the campaign. 12. Both `?` gates answered above. 13. A rider on Air goes nowhere Air cannot. Fire on Air's head floats off in the gale. 14. Both plates stand on rock. 15. 23 s. 16. Two wrong plans that feel right (ride the plate's wind; go for the turbine with the plate held).

## Weak spots, honestly

- Fire's job is a body on a plate; a Water would do the same.
- 23 s is above the 20 s floor and short of the 30 s aim. I didn't stretch it: another crossing would be the same idea again.
- What I tried to invent first: a fan as a walkway in the air (Fire and Water hover at its top at full running speed from about 1.6). That alone is the existing `fan-band`, so it became the ground the idea stands on, not the idea.
