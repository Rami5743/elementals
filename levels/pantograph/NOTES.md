# Pantograph — notes

**Introduces:** a crate worn as a hat. A crate lying on a grating (a one-way ledge) is lifted onto
the head of whoever jumps up under it, and from then on it fills the tile above its wearer's head.
The plates in the upper gallery hang at exactly that height. Nobody can hold one with their own
body. A jump only taps it, and standing on your partner's head ties up both of you. Only the
wearer of the crate can stand under one and keep it pressed. The hat comes off only by dropping
through a grating, where it stays lying, and it goes on only from directly underneath a grating.
So handing it to your partner means dropping through the floor and letting them climb in under it.

## The layout

Two storeys. The **gallery** (rows 12–13, two tiles tall) runs over the **hall** (rows 15–17).
The gallery floor has three gratings: `s0` at x3, `sH` at x14, `sX` at x27. Under each one a
two-tall plinth with a step either side lets someone stand one tile below the grating and jump up
through it. Under `s0` the plinth's top is **lava**, so only Fire can stand there.

| switch | where | opens |
|---|---|---|
| `c1`, hung at hat height | gallery, x10 | `d1`, the west hall door (x17) |
| `c2`, hung at hat height | gallery, x19 | `d2`, the east hall door (x30), into the exit room |
| `pa`, on the floor | hall, x10 | `ga`, the gallery door between gallery 1a and 1b (x6) |
| `pg`, on the floor | lava tunnel, x31 | `g1`, the gallery door above `d1` (x17) |

A lava tunnel runs from a pit in the east hall (x20), under `d2`, and up into the exit room
(x36). Only Fire can use it. It is Fire's way home, and its plate `pg` is the only switch for the
gallery door `g1`.

The crate starts on `s0`, over the lava.

## The intended solution

1. **Fire** climbs into the lava on the west plinth and jumps up under `s0`: the crate lands on
   Fire's head and Fire is in gallery 1a.
2. **Water** stands on the hall plate `pa`, and the gallery door `ga` opens.
3. Fire carries the crate through `ga` to the middle grating `sH` and **drops through it**. The
   crate stays lying on `sH`, and Fire lands on the plinth below and steps aside.
4. Water climbs the plinth and jumps up under `sH`. **Now Water wears the crate.**
5. (For Water's gem) Fire steps back onto `pa`. Water carries the crate through `ga` to the far
   end of gallery 1a, takes the gem and comes back.
6. Water stands under `c1`, and the west hall door `d1` opens. Fire walks through into the east
   hall and drops into the lava tunnel.
7. Fire stands on `pg` in the tunnel, and the gallery door `g1` opens. Water carries the crate
   through `g1` to the east grating `sX`.
8. Water **drops through `sX`**. The crate stays there, Water lands on the plinth and steps off
   towards `d2`.
9. Fire comes up out of the tunnel, climbs the plinth and jumps up under `sX`. **Fire wears the
   crate again.**
10. Fire stands under `c2`, and the east hall door `d2` opens. Water walks into the exit room.
11. Fire drops through `sX` (the crate stays behind; nobody needs it any more), goes back down
    the pit and through the lava tunnel (Fire's gem is in it), and up into the exit room.

About 32 seconds when played straight. Par is 100 s.

## Each player's role

- **Fire** puts the crate on first, because only Fire can stand under the grating it starts on.
  Fire holds the gallery door `g1` from the lava tunnel, wears the crate for the last door, and
  comes home through the lava.
- **Water** holds the gallery door `ga` from the hall, wears the crate to hold the west door for
  Fire, carries it east through `g1`, and walks in first through the east door.

## Why each player is needed

Every door in the level needs someone else to hold it:

- `d1` and `d2` open only from a plate hung at hat height, so only the wearer can open them, and
  the wearer, up in the gallery, is never the one who walks through.
- `ga` opens only from the hall, so whoever is carrying the crate through it needs a partner below.
- `g1` opens only from the lava tunnel, so only Fire can open it, and the crate crosses it on
  Water's head.

The lava decides who wears the crate where. Fire alone can put it on at the start (lava plinth),
hold `g1` (lava tunnel) and get home last (lava tunnel). So Fire must be the one who walks through
`d1` (Water wears), and the one who holds `d2` (Fire wears). The crate has to change heads twice,
and each change means dropping through a grating your partner is standing under.

## The insight

The hat is the only way to hold a hanging plate alone, and you cannot take it off where you
stand. You can only leave it lying on a grating for someone underneath. So the puzzle is to work
out, door by door, **who must be wearing it**, and to plan each hand-over: carry the crate to a
grating your partner can get under, then drop through the floor yourself.

Why it is not the obvious plan:

- Fire puts the crate on first, so it is natural for Fire to keep it and hold the west door for
  Water. Then Water is in the east hall and the next door opens only from the lava.
- At the end it is natural for whoever has the crate to hold the east door and send the other
  in. If that is Water, Fire walks in and nobody is left outside to hold the door for Water.

## Likely failures and how players recover

- **Fire keeps the crate and holds `d1` for Water.** Water reaches the east hall, but `g1` is
  held from the lava tunnel and Water cannot go there. Recovery: Fire holds `c1` again, Water
  comes back, and the crate changes heads at `sH`. A minute lost.
- **Fire drops the crate back on `s0`.** The plinth under it is lava, so Water cannot pick it up.
  Fire picks it up again and carries it on to `sH`.
- **Water holds `d2` and sends Fire in first.** Fire is in the exit room and Water is outside
  with nobody to hold the door. Fire goes back out through the lava tunnel and up under `sX`,
  and they swap.
- **Someone walks into the crate and pushes it off a grating.** It is only a crate on the
  gallery floor: anyone can climb over it (the gallery is two tall, measured) and push it back
  onto the grating.
- **Water walks into lava** (the pit at x20, the tunnel mouth at x36, the west plinth). Water
  dies and respawns. Nothing is lost. The lava is in plain sight, and Water's route never
  crosses it.
- No state is unwinnable. The crate can never reach the hall (only a grating takes it off, and
  a grating keeps it in the gallery), and every grating has a plinth below it, so somebody can
  always get under it. If the crate is east of `g1`, Fire is east of `d1`, because the crate only
  crosses `g1` while Fire stands in the tunnel.

## Shortcuts that were closed

All are scripted in `solution.mjs` (`shortcuts`) and fail in `check`:

- **Water keeps the crate to the end**, holds `d2`, and Fire walks in first. Water then waits
  outside for a door nobody holds (*water timed out waiting for the east hall door*).
- **Fire keeps the crate from the start** and holds `d1` for Water. Water has to cross the
  tunnel's lava to reach `pg` and dies (*water died at x=20*).
- **Fire hands the crate over on the lava grating.** Water cannot stand under `s0` and dies
  (*water died at x=4*).
- Not scripted, closed by construction:
  - Jump-tapping a hanging plate. It holds a door for one tick, and every hanging plate is far
    up in the gallery while its door is down in the hall.
  - Standing on a partner's head under a plate. It holds the plate, but both players are then in
    the gallery and nobody is at the door.
  - The crate cannot be dropped into the hall (no holes in the gallery floor, and a grating
    keeps it), so it can never be a weight on a hall plate.
  - Nothing but Fire can stand in the tunnel.

## Kinship with the campaign

Nearest by parts is **Box Relay** (`l05_box_relay`), and in this repo **Service Lift**: in both,
a crate stands in for the player who would otherwise have to hold a plate. Here the crate holds
nothing on its own. It is a hat. It only presses its plate while somebody wears it and stands
there, and the hard part is moving it from one head to the other, which can only be done
through the floor. (At another player count, **Caryatid** carries crates on heads to call a lift;
here the head-borne crate is the hand that holds the door.)
