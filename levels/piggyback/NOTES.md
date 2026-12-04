# Piggyback

**Introduces:** a rider moves at its carrier's pace, so the slowest player beats a clock only as a passenger, on a road that exists only while the clock runs.

## The intended solution

1. Air rises up the updraft at the left of the start room into the loft, hops the drop hole, fetches its gem at the far end of the loft, and comes back to stand at the turbine.
2. Meanwhile Earth climbs onto Fire's head in the start room (it is three tiles tall there and two everywhere else, so this is the only place to mount), and Fire walks to the end of the rock, x = 7–8.
3. The road (two tiers of wide-door bridges over a pit) is there only while the hidden crate is up on its plate **and** Air stands at the turbine. The crate rises and falls on a shuttle about every 22 seconds and stays up about 11 seconds (660 ticks). Fire waits for the bridges to slide out and then runs: right along the upper tier (Fire's gem), down the drop at the far wall, left along the lower tier (Earth's gem is at a rider's head height there), and through the tunnel into the landing room.
4. Earth steps off onto the heavy plate at x = 3 (its own door). The plate opens the hatch in the start room's floor.
5. Air leaves the turbine (the road vanishes, which no longer matters), drops through the hole into the start room and down the hatch to its own door at x = 1. Fire is at x = 2. Everyone is home.

Solution: 37.1 s. Par: 120 s.

## Why each player is needed

- **Earth** is the only one who can hold the heavy plate under the hatch. Air can reach its door only through that hatch, because Air cannot cross the road while it is keeping the clock.
- **Air** is the only one who can turn the turbine, and the road needs the turbine *and* the crate. So Air is pinned in the loft for the whole crossing. That is why Air, the fastest runner and the obvious carrier, never carries anybody.
- **Fire** is the carrier. Earth walks 2.6 px a tick and Fire 3.2, and a rider goes at its carrier's speed. Measured, the window is about 660 ticks and the round trip takes Fire, with Earth aboard, about 595. Earth on foot needs about 700, and the road vanishes with Earth five tiles from the rock (scripted as a shortcut).

## The insight

The slow one does not run at all: it rides, and the obvious carrier is the one who cannot go. The road cannot be outwaited either. Every tile of it disappears between windows, so nobody can stand halfway along it or wait at its far end, and nobody can hold a window open, because the crate is sealed away.

**Interlock:** keeping the clock strands Air on the start side. The only way Air ever reaches its door is the hatch, and the hatch opens only after Earth, the one who could not cross alone, has been carried over and stands on the scale. Air's own job is what makes Air need rescuing. Meanwhile Fire's time with Earth is the one resource with two claims on it: the crossing needs both of them inside a single window.

## Motor challenge

There is one precise moment: start running as the bridges slide out, and run the round trip without stopping. That leaves Fire about 65 ticks (just over a second) of slack. The bridges show the window as they appear and vanish, and they come round every 22 seconds. A miss drops Fire and Earth into the pit, whose loop lift at the right brings them up into the loft and back down the drop hole into the start room. Air never has to move, so a retry costs one cycle, never the level.

## Likely failures and how players recover

- **Fire runs alone and Earth tries to follow on foot.** The road goes with Earth five tiles short. Earth falls into the pit and comes back by the lift. Recovery is one cycle.
- **Air carries Earth (it is the fastest).** With nobody at the turbine the road never appears. The fix is to swap roles.
- **Fire starts late, or stops on the road.** The pair falls into the pit, with Earth still aboard or not, and rides the lift back.
- **Air leaves the turbine too early, before Earth is on the scale.** The road vanishes under the pair and they fall. Air goes back to the turbine and they retry.
- **Fire waits with a foot on the first bridge.** It is dropped into the pit when the bridges slide away. Wait on the rock.

## Shortcuts that were closed

- **Earth walks the road on its own feet** from the first tick of a window: the road vanishes under it at x = 13.5 (scripted in `shortcuts`; check reports that Earth ends in the pit).
- **Waiting on the road or at its far end:** every road tile is a bridge that exists only during a window. The rock at either end belongs to the start room and the landing room, and nobody reaches the landing room except over the road.
- **Holding the window open:** the crate's shuttle is sealed in rock and runs on its own. The turbine alone is not enough (`required: 2`).
- **Air glides into the landing room** while the bridges are gone (start room and landing room are stacked on the left). A 0.9 updraft fills the whole space between the two tiers, so Air can never sink to the tunnel mouth. Fire, Earth and the Fire+Earth stack are too heavy for it to lift, so they cross as normal.
- **Climbing up from the pit:** the lower tier is six tiles above the pit floor, and the lift shaft is walled off from both tiers.
- **Mounting on the road to skip the start room:** the road is two tiles tall, enough for the stack (60 px) to walk but too low to jump onto a head.

## Kinship with the campaign

The nearest campaign level is **Updraft** (`l62_updraft`), a gale that blows for a few seconds and a long way to go. There, the window is beaten by the right body in the wind. Here it is beaten by the right body *under* the slow one, and the clock-keeper is shut out of the race. Among this repo's 3-player levels, the turbine-as-clock levels (turbine-self-timer) are about launching a machine and riding it yourself. Here the clock is a machine nobody can hold, and the point is who carries whom.
