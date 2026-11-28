# Holdfast

**Introduces:** lifts that hold themselves up. Each lift has a plate hung at its own top stop, so
whatever it carries up holds it there: nothing below can call a loaded lift back, and only taking
the load off at the top sends it down. (Idea key `cargo-seals-its-own-lift`, new.)

The machine, in full:

- **Hoist** (x=8, hall to loft). Runs while Air touches the **turbine**, or while the **seat** plate
  is pressed, or while the **crown** plate is. The seat is a heavy plate hung at *rider* height over
  the hoist's top stop: the stone alone does not reach it, Earth alone does not reach it, only Earth
  standing on the stone does.
- **Cage** (x=20, dais to vault). Runs while the seat or the crown is pressed. The crown is a light
  plate just above the cage's top stop, so anything standing on the cage at the top holds it — and,
  through the same wire, holds the hoist up and is one of the vault door's two keys.
- **Turbine** hangs in the cage's shaft, three bodies above the cage floor: Air reaches it only
  standing on two partners standing on the cage.
- **Vault door** (needs both): the crown, and the heavy **key** plate in the hall, at the foot of the
  hole beside the hoist's top.
- One-way tiles sit at the foot of each lift, with the platform resting in a pocket underneath, so a
  lift is never a hole in the floor that the stone could fall into and jam. The cage stands on a
  one-tile dais the stone can never be pushed up.

## The intended solution

1. Fire stands on the cage (on the dais), Water climbs onto Fire. Earth stands on the hoist's foot.
2. Air climbs onto Water: up there it touches the turbine, and the hoist carries Earth up alone.
   Nothing seals it — it stays up only while Air keeps still on the tower.
3. Earth steps off into the loft, hops over the stone and pushes it back onto the hoist, stopping
   with it on the platform (pushed too far, it drops down the hole onto the key — see below).
4. Earth climbs onto the stone. The seat sees him: the hoist is now held, and the same plate sends
   the cage up, carrying the whole tower (Air leaves the turbine, which no longer matters).
5. At the top the tower stands on the cage: the crown is pressed, so the cage, the hoist and half
   the vault door are held by whoever is still on it.
6. Earth steps off the stone onto the loft and pushes it the other way, off the hoist and down the
   hole. It lands on the key plate in the hall. The vault door opens (key + crown).
7. Air and Water step off the tower into the vault. Earth crosses the loft, hops the small hole by
   the door and goes through.
8. Only then does Fire step off the cage: the crown goes off, the door shuts behind Earth, and both
   lifts sink back down empty.

Recorded solution: 22.4 s (par 80 s).

## Why each player is needed

- **Air** is the only one who can turn the turbine, and the turbine is the only thing that starts
  the hoist from rest. It is hung so that Air reaches it only on a two-person tower on the cage.
- **Fire and Water** are that tower. Earth cannot be part of it — he has to be riding the stone on
  the hoist at the same moment, because only his arrival there sends the cage up — and nobody else
  is left. A tower of one leaves Air a body short (jumping off one head only taps the turbine, and
  the hoist sinks again between taps — scripted below).
- **Earth** is the only one who can push the stone, and the only body heavy enough to press the
  seat. Only Earth riding the stone holds the hoist, and only the hoist arriving held raises the
  cage. Then he has to put the stone on the key, which nobody else can do either.
- `check` confirms the level cannot be finished with any one player idle in their door, and the
  abstract search over the machine (every position of the five bodies and both lifts) finds no
  solution without any one of the four.

## The insight

The load is the lock. A lift holds itself up with whatever it brought, so the stone has to ride up
*with Earth on it* to fire the cascade — and the cascade is the only way the tower gets up — and
then the same stone has to be thrown straight back down onto the key so that Earth can follow the
others in. The stone goes up only to come down again; Earth goes up the hoist twice in effect, once
held by the turbine (alone, unsealed) and once held by himself on the stone. And whoever stands on
the cage at the top is holding up both lifts and half the vault door, so the tower leaves the cage
in a fixed order: the last one off waits for Earth.

What makes the order unreadable from the map: the turbine is in the *cage's* shaft but drives the
*hoist*; the cage has no switch of its own; and the vault door's key plate sits at the bottom of the
level, far from the door, in the hall everyone starts in.

## Likely failures and how players recover

- **The stone is sent up (or left on the hoist) without Earth riding it.** The hoist sinks back the
  moment Air steps off the turbine, and the cage never moves. Recovery: do it again with Earth on
  the stone. (Scripted shortcut: fails, the cage never rises.)
- **The stone goes straight onto the key** (pushed across the hoist and down the hole, or pushed
  onto the key in the hall). The key is held but the vault door needs the crown too, and the cage
  rises only for Earth on the stone. Recovery: Earth drops down the hole, pushes the stone off the
  key from its left onto the hoist's foot, and the cascade is fired from the hall instead. This is
  slower but a full second route, not a dead end. (Scripted: fails at the vault door.)
- **Earth pushes too far while loading the stone at the top** and it drops onto the key: the same
  recovery as above.
- **The tower leaves the cage before Earth is through.** The crown goes off: the door shuts, the
  cage and the hoist sink, and Earth is left in the loft (or rides the hoist down). Recovery: Earth
  pushes the stone off the key, everyone drops back down the cage's shaft from the vault, and the
  cascade is fired again from the hall. (Scripted: fails, the door never opens for Earth.)
- **Air climbs up before Earth is aboard the hoist.** The hoist leaves empty and stays up while Air
  stays on: Air steps down, the hoist comes back, Earth boards.
- **Anyone falls into a hole in the loft** (the stone's hole, or the small one by the door). Both
  lead back to the hall; the small one is there so the stone can never be wedged against the vault
  door, where Earth could not get behind it.
- **A mistaken push never jams a lift:** at both feet the platform rests below a one-way tile, so
  the stone always stands on the tile and is picked up, never fallen under.
- The abstract search over the machine (2765 states) found no reachable state from which the level
  cannot be finished.

## Shortcuts that were closed

- **Air on one partner's head** jumping at the turbine: a tap starts the hoist for a moment and it
  sinks again between taps; it never reaches the top. Scripted, fails ("earth timed out waiting for
  the hoist at the top").
- **The stone holds the hoist by itself:** the seat is at rider height, so only Earth on the stone
  presses it. Scripted, fails ("timed out waiting for the cage to rise").
- **Key first:** the vault door needs the crown as well, which needs the cage up, which needs the
  cascade. Scripted, fails ("timed out waiting for the cage to rise").
- **Earth rides a partner's head instead of the stone** would press the seat too, but then only one
  light player is left for the tower and Air cannot reach the turbine; the stone can never get onto
  the cage (dais) to stand in. The search covers it.
- **Earth into the vault by the cage:** the cage rises only on the seat, which needs Earth on the
  hoist, so Earth can never be on the cage when it goes up.
- **Boosting up the shafts.** Both shafts are two or three tiles wide (so that riders need no
  alignment) and 13 tiles tall. A probe of four-high stacks jumping in sequence found only Air, on
  top of all three others, can reach the vault floor — and Air there is useless: the only way to
  start either lift is Air on the dais. Nobody else gets close, and the loft gives nothing without
  the cascade.
- **Doorstops:** the vault door reaches the ceiling and holding it with a body achieves nothing —
  the door is the last obstacle and only Earth needs it.
- **The tower beside the cage instead of on it** can still touch the turbine, but then the cage goes
  up empty when the seat fires and drops again as soon as Earth steps off the stone.

## Kinship with the campaign

Nearest are **Paternoster** (two lifts, each worked from the wrong side) and **Lend a Hand** (a
human ladder, then a lift for whoever stayed below), and **Weighbridge** (a lift that weighs its
passengers). None has a lift that holds itself up with its own cargo: there the lifts answer to
switches somebody works. Here no switch can bring a loaded lift down; the cage has no switch at all
and rises only because the other lift arrived holding itself; and the one stone is first the seat
that holds the hoist and then the key that opens the door. Ideas tried first and dropped: two lifts
each held up by the other's top plate (an "arch" that collapses when either rider steps off), which
read as too opaque to work out.

## Gems

The gems sit on the path each player already walks, added after the level was built: the level was
first published without them, which left the third star — take every gem — out of reach. A later
level in this shape should earn them with a small detour instead.
