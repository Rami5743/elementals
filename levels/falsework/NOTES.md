# Falsework: design notes

**Introduces:** a bridge whose two halves hold each other up. Each half is a wide door, and the
plates that keep it there lie on the *other* half. Nobody can step from one half onto the other
alone, so the bridge is crossed only by leaving loads behind on it. It stands by itself only with a
weight on each half, and whoever is the last load has to ride it down.

Fire + Water + Earth + Air. Motor challenge off: no gap to jump, nothing timed, no liquid anywhere,
and every fall lands in a pit with a lift out.

## The map

- **The start bank** (x 1-10) and **the far bank** (x 19-38), one hall with three tiles of headroom,
  and between them **the chasm** (x 11-18), six tiles deep. Over it lie the two halves of the bridge:
  - **The near half** (`near`, x 11-14) stands while something **heavy** is on the far half (the plate
    `far_plate` over the far half: Earth, nothing else in this level), or while **the falsework**, an
    ordinary plate on the start bank (x 5), is held.
  - **The far half** (`far`, x 15-18) stands only while **both** plates on the near half are loaded:
    `near_left` (x 11-12) and `near_right` (x 13-14). One body on each, or a body and the crate.
- **The crate** waits on the far bank (x 21). A **gate** at the far bank's edge (x 19) is wired to the
  same two near plates as the far half, so it is open exactly while the far half is there: nothing
  goes off the far bank into the chasm, and nothing lands on it from a jump over the missing far half.
- **The pit** under the chasm has two ways out. West, a one-tile tunnel leads to **the lift** (x 2), a
  one-tile platform with a plate in every row of its shaft, so it rises whenever anything stands on
  it and waits at the bottom otherwise. It goes up to the start bank only, and carries a crate as
  readily as a player. East, a tunnel with a one-tile step (two tiles of headroom at the step, then
  one) leads to **Air's breeze** (x 29), strength 0.68, which comes up through a grating into the
  raised end of the far bank, beside the exits. No crate climbs the step.
- The far bank rises one tile at x 26, where the breeze and the exits are, so the crate can never
  be pushed onto the breeze's grating.
- Sign at the start: "Each half holds up the other."

## The intended solution

1. **Air stands on the falsework**: the near half appears.
2. **Earth walks out to the far end of the near half** (x 14), then **Fire** stands on the right-hand
   plate beside him (x 13) and **Water** on the left-hand plate (x 12). Both near plates are loaded,
   so the far half appears.
3. **Earth walks over the far half** to the far bank. Fire and Water stay: the moment either steps off,
   the far half (and the gate) goes.
4. **Earth hops over the crate and pushes it back** through the gate, over the far half and onto the
   near half, where it stops against Fire on the right-hand plate. Earth steps back onto the far bank
   (the falsework still holds the near half).
5. **Fire hops over the crate** and crosses: the crate holds the right-hand plate for him.
6. **Earth stands on the far half.** Now the near half is held from the far half, and Air may let go.
7. **Air leaves the falsework and takes the left-hand plate** beside Water (x 11).
8. **Water crosses**, over the crate and over Earth.
9. **Earth steps off the far half last.** The near half falls with Air and the crate on it, and the far
   half after it.
10. **Air walks the east tunnel, hops the step, and rides her breeze** up beside the exits. Everyone goes
    home.

About 27 seconds when scripted. Par is 55 s (twice the solution, rounded up to the next 5 s).

## Why each player is needed

- **All four, at the first crossing.** Someone has to hold the falsework (nothing else holds the near
  half before anyone is over), two bodies have to stand on the near half's two plates, and a fourth
  has to walk over. The crate cannot help: it is on the far bank behind the gate, and the gate opens
  only while the far half is up. The first shortcut script tries it with three and Earth falls.
- **Earth** is the only weight that holds the near half from the far half (a heavy plate), so he is
  the one who lets everybody else, and the falsework holder last of all, step off the near half. He
  must leave the far half last.
- **Air** is the only one who can be the last load. Whoever stands on the near half beside the crate
  when Earth steps off goes down with the bridge, and only Air has a way up from the pit to the far
  bank: her breeze. It is 0.68, which lifts Air alone but not Air with anyone on her head (measured: a
  rider holds her down at every strength up to 0.75), and the tunnel to it is one tile high.
- **Fire and Water** are the two near loads at the first crossing, and later the one who crosses on
  the crate and the one Air relieves. They are the one pair in the level that can swap roles.
- `check` confirms the level can't be finished while any one of the four waits at the door.

## The insight

The halves hold each other up, so getting onto the bridge and getting off it are the same problem:
something has to stay on the near half for the last one over, and whatever stays there falls when
the far half is let go. The keystone that can stay is the crate, but it starts on the wrong side,
so the first crossing (all four of you, with the falsework) is spent fetching it back. The second
keystone has to be a player, and the only one who can afford to ride the bridge down is Air.

## Likely failures and how players recover

`recovery.mjs` (run `node levels/falsework/recovery.mjs`) plays four of these mistakes, recovers in
place, and wins every time with nobody dying:

- **Air leaves the falsework too early**, before Earth is on the far half: the near half falls with
  Fire and Water on it (and the far half with it). They ride the lift up, Air sits down again, they
  load the plates again, and Earth carries on from the far bank (recovery case 1).
- **Earth steps off the far half too early**, before Water is over: the near half falls with Air,
  Water and the crate. Air rides up first and waits west of the lift, Water pushes the crate onto the
  lift and follows, Water holds the falsework, Air pushes the crate back onto the near half and stands
  beside it, Earth comes back onto the far half, and Water crosses (case 2).
- **Earth walks onto the far half before it is there.** He falls, rides the lift up, and starts again
  (case 3).
- **"Air goes over with everyone."** Water is left on the near half and cannot follow: if she steps
  off, the far half goes. Air walks back over the bridge (over Earth, the crate and Water) onto the
  left-hand plate, and Water crosses (case 4).
- **The crate is left where it is,** and the party tries to cross with players alone. The last one on
  the near half is stranded; anyone stranded can be relieved the same way as in case 4.
- **The crate is pushed into the chasm** or falls with the bridge. It lands in the pit, someone pushes
  it west onto the lift, and it comes up to the start bank, where it can be pushed straight onto the
  near half.
- **Anyone in the pit** walks west to the lift. **Anyone on the far bank** who needs to go back can drop
  through the breeze's grating (the breeze does not lift them) and take the tunnels to the lift
  (measured: Fire, from the grating to the top of the lift in about seven seconds).

Nothing is used up, there is no liquid, and every way into the pit has a way out, so no mistake
forces a restart.

## Shortcuts that were closed

Each scripted one is in `shortcuts` in `solution.mjs`, and `check` confirms it fails:

- **Three make the first crossing** (Air on the falsework, Fire on one near plate, Earth walks over):
  the far half never appears and Earth falls into the pit.
- **Fire rides Air up her breeze**: Fire waits at the foot of the shaft, jumps, and Air steps in under
  him; he lands on her head, and the 0.68 breeze will not lift the pair. At 0.9 it would have (Air
  carries Fire to the top), which is why the breeze is weaker than the usual one. In the one-tile
  tunnel nobody can be on Air's head at all.
- **Fire jumps the gap of the missing far half** from the end of the near half: four tiles is beyond
  him, and the gate stands in the way of any landing while the far half is down.
- **Jumping the chasm**: eight tiles under a three-tile roof. Air was measured to clear five such
  tiles and never six; everyone else less.
- **Climbing out of the pit**: it is six deep. By the measured jumps (Air 3.75 tiles, Fire and Water
  2.69), even the top of a stack of three falls short of the banks.
- **A light stack on the far half's plate**: the plate is heavy and reads the heaviest single body.
- **The gate held open with a head** (`check`'s `?` note): the gate only shuts while the far half is
  gone, and then its doorway leads only into the chasm. A body under it also blocks the doorway, so a
  held gate lets no crate past either. It skips nothing.
- **The crate on the breeze's grating** (where Air rising underneath would take it as a hat and could
  cork her own shaft): the far end of the far bank is one tile higher, and crates do not climb steps.
  The crate also cannot reach the breeze along the pit: the east tunnel has a step.

## Novelty

`node tools/novelty.mjs falsework`: **PASS (invented)**. Two keys were coined for it:
`each-half-holds-up-the-other` (the spine) and `last-load-rides-the-bridge-down` (the twist), with
`twist-backwards` for the crate that has to go back to the start side. The tool warns that the core
tag shares words with four cores here ("last", "down", "half", "held"). None is the same idea: Far
Bank's pits are lids held from below by a pier; Both Banks wants keys on both banks of one gate;
Mezzanine's half is a lift's low-roofed half; Living Stones' last one rides an updraft out because
there is no step. Here no plate is anywhere but on the bridge itself, and the halves are each
other's keys.

## Review checklist

1. **A campaign level's idea?** No campaign bridge holds itself up. The nearest is **Grand Works**
   (`l43_grand_works`, "a bridge that needs a prop"): there a prop is brought to a bridge. Here the
   bridge's two halves are each other's props, and what you have to work out is what to leave on it.
2. **One barrier per element?** There are no element barriers at all.
3. **Order not forced?** The first crossing needs four bodies (scripted); the crate has to be on the
   near half before the last two leave it; Earth has to be on the far half before the falsework is
   released; Air has to be the last load. Who of Fire and Water does which is free, and the crate
   can come back either over the far half or through the pit and the lift.
4. **A rule nobody can see?** The plates are drawn on the halves they belong to, and the sign says
   what they do. The 0.68 breeze not lifting a rider is invisible, but it only closes a cheat.
5. **A physics quirk as the whole level?** No: plates and doors, used as a structure.
6. **Interchangeable roles?** Earth (the only heavy) and Air (the only way up from the pit) are fixed;
   Fire and Water are the one swappable pair.
7. **Bookkeeping?** One bridge, two halves, two plates on one half and one on the other.
8. **Padding?** 27 s. The longest walk is Air's through the pit, which is the payoff of the twist.
9. **A demanding ending with no retry?** The ending is Earth stepping off and Air walking to her
   breeze: no precision.
10. **Gems?** One each: Earth's over the far half, Fire's at the landing, Water's beside the breeze, and
    Air's down the west tunnel in the pit, a real detour after she has ridden the bridge down.
11. **Name?** Not a campaign name.
12. **Gate held open with a head?** Answered above: it skips nothing.
13. **A rider where only the carrier should go?** Up Air's breeze: closed (scripted). On the lift:
    it only goes to the start bank.
14. **A plate on a one-way ledge?** No plate stands on a grating.
15. **Too long or too abstract?** 27 s; the parts are doors and plates.
16. **Nothing to do but the solution?** The wrong first plans are natural: everyone crosses on the
    first bridge you build and the last one is stranded; the crate is left on the far bank; Air goes
    over with the others; the falsework is let go too early. Each fails for a reason you can see.

## Kinship with the campaign

The nearest campaign level is **Grand Works** (`l43_grand_works`), whose bridge needs a prop brought to
it. Here nothing is brought to the bridge to prop it except what you leave on it, and the
plates are on the bridge itself, each on the other half. **Four Corners** and **Quorum** count plates
too, but their plates are switches somewhere else; here standing on a plate is standing on the bridge
it holds up.

## Core tag against near names

`novelty.mjs` flags four cores (Far Bank, Both Banks, Mezzanine, Living Stones) only for shared words
("last", "down", "each", "half", "held", "rides"). None shares an idea: Far Bank crosses its last pit
by climbing out of it off a head; Both Banks keys a gate from its two banks; Mezzanine sets an unloader
down halfway on a low-roofed lift; Living Stones uses a hanging partner as a step. Falsework's core is a
two-part bridge whose halves hold each other up, ending with the last load riding a half down. Both of
its idea keys are used by no other level.
