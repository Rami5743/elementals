# Oarlock

**Introduces:** a stone floating in a tunnel one tile high, which no body can push, rowed by
shutters: each element rows it over its own liquid from a seat beyond it, and while one rows, the
other gets through.

Water + Air, motor OFF. Nothing is timed: every shutter and the wicket stay as they are for as long
as their seat is held, and draw back or shut again the moment it is left, as often as you like.

## The map

- **The tunnel**, one tile high, runs under the whole level. Its west half is Water's lake, its east
  half Air's mist. **The stone** floats at its west end: in a tunnel this low it is a wall, and
  floating, nobody can push it (Water leaning on it in her own lake moves it not a pixel).
- **Two shutters** (wide doors) lie along the tunnel's row. **Oar 1** is hinged at the west end
  and, shut, reaches to the first mist tile; **oar 2** is hinged there and reaches to the last.
  A shutter shooting out shoves the stone ahead of it to its tip, and whoever stands in the
  stone's path stops it until they step aside.
- **Two seats**, one per shutter, each in a little bay over the tunnel, entered only by jumping up
  through a grating from the liquid below: Water's seat over the lake (just east of the stone's
  start), Air's seat over the mist. A shutter is out while its seat is held. So only the lake's
  owner can row the lake, and only the mist's owner can row the mist, each from beyond the stone.
- **Two stairs** (two gratings each) join the tunnel to the middle hall: Water's down to the end
  of the lake, Air's down to the start of the mist. Between them in the middle hall stands **the
  wicket**, open while *either* seat is held.
- **Up top**, west to east: the start, **Air's mist strip** (seven wide, Water cannot cross it),
  the middle hall, **Water's strip** (eight wide, under a roof two tiles high, so Air cannot glide
  it), the east hall, **the gate** (opened by **the scale**, a heavy plate under the stone's last
  stop at the far end of the mist) and the exits.

## The intended solution

1. Water climbs onto Air; Air walks over her mist into the middle hall.
2. Water goes down her stair into the lake, beyond the stone, walks west to her bay and sits.
   Oar 1 shoots out and rows the stone east along the lake, under her, to the first mist tile.
   The wicket opens.
3. Air goes through the wicket, down her stair onto the mist (her gem is a few steps east), and
   waits for the stone to reach the mist. Then she sits: oar 2 rows the stone to the far end, onto
   the scale. The gate opens.
4. Water stands up (her shutter draws back under her), takes her gem where the stone first lay,
   climbs her stair and goes through the wicket, held open now by Air.
5. Air stands up and climbs her stair.
6. Air climbs onto Water; Water walks over her water to the east hall. Both go through the gate.

## Why each player is needed

- **Water** is the only one who can stand under her seat (it is over her lake) and the only one
  who can carry Air over the water strip.
- **Air** is the only one who can stand under her seat (over her mist) and the only one who can
  carry Water over the mist strip.
- The wicket needs a seated rower for every passage, so neither can get to the other half of the
  middle hall alone. `check` confirms that neither can finish while the other idles in their door.

## The insight

The stone cannot be pushed, only rowed, and the oar for each liquid is worked from that liquid,
beyond the stone. So each player has to be carried over the *other's* liquid to row their own, and
the one door between the two stairs is held by whoever is rowing: Water must row first so that Air
can get through, and Air, her stone delivered, must stay seated so that Water can get through.

`novelty.mjs`: PASS (invented), with both ideas, `float-rowed-by-the-shutter` and
`rowers-hold-each-others-wicket`, new to the vocabulary. The nearest levels here by ingredients are
*Cold Convoy* and *Hatted Scale* (a stone as the only heavy thing); in both, Earth pushes the stone.
Here no body can move it at all.

## Likely failures and how players recover

(All proved in `recovery.mjs`.)

- **Air sits too soon.** If Water has stood up with the stone still in the lake, and Air, already
  through, sits, Air's shutter shoots out empty. When Water sits again her shutter can bring the
  stone only to a tile short of the mist, against Air's. Air stands up (her shutter draws back,
  Water's pushes the stone on), then sits again.
- **Water stands up before Air is through.** The wicket shuts in Air's face. Water sits again.
- **Air stands up as soon as the stone is on the scale.** The wicket shuts in Water's face. Air
  goes back down to her seat and stays there until Water is through.
- **Water tries to push the stone.** She walks west along the tunnel and leans on it: it does not
  move. She goes back to her bay and rows.
- **A rower stands up mid-crossing.** The stone stops where it is; sitting again carries it on.
- Nothing can be lost. The stone only moves east and only by a shutter, every shutter can be
  shot out again, and the gate opens for good once the stone is on the scale, because nothing
  moves it from there. The two strips are the only lethal places a mistake can reach: Water
  cannot jump the mist and Air cannot glide the water. Both are plain to see, and the second, the
  late one, has a checkpoint in the middle hall before it.

## Shortcuts that were closed

All are in `solution.mjs` as `shortcuts`, and `check` reports each failing for the reason given.

- **Air props the wicket for Water.** A shutting door rests at the height of whoever stands under
  it: 28 px on Air, and Water is 30, so Water cannot follow her through (`water could not reach
  x=19`). Air needs no prop: she passes while Water sits.
- **Air rows first.** The wicket is shut until somebody sits, and Air's stair is beyond it
  (`air could not reach x=18`).
- **Air glides over the water strip.** Under its two-tile roof she comes down in the water
  (`air died`).
- **Riding the shutters or the stone.** The tunnel is one tile high: nobody stands on a shut
  shutter or on the stone, and nobody rides anybody inside it.
- **Seats from the wrong side.** Each bay is roofed by the hall floor and open only to the liquid
  under it, so nobody else can reach it; nothing up top presses a seat.
- **The gate held on a head** (`?` note): the gate matters only once the stone is on the scale, and
  then it is open for good. **The wicket held on a head** (`?` note): see the first shortcut.
  Water holding it skips nothing, since she can only be under it while Air is seated anyway.

## Kinship with the campaign

The nearest campaign levels for two players are **Stamp Mill** (a closing door is the only thing
that moves a crate, hitting it down through a grating) and **Portcullis** (somebody has to keep a
far-off gate from shutting). Here the door moves a float *along* a liquid where no body can, it is
the owner of that liquid who works it, from beyond the cork, and the far-off door is kept by the
rower, so keeping it and rowing are one action and the two rowers hand the door to each other. No
campaign level uses a wide door as a ram on anything floating.

## Length

The solution runs 22.5 s, under 30. The core (each element rows the stone over its own liquid) is
two rows; the phase beyond it, planned from the start, is the wicket relay and the two crossings by
carrying, which make the rows depend on each other. Two further phases were tried and dropped:

- In the first draft the stone was rowed out onto a grating, Air wore it on her head back west,
  and a lintel stripped it onto the scale. That leg was a walk with a hat: no decision in it.
- A cut-off: the stone's last stop between Air's seat and her stair, so that rowing shuts Air in
  behind it and Water has to fetch her over the water a second time. It needed a one-way breeze
  chimney out of the mist that split the middle hall in two, and what it added was a second
  identical ferry: walking, not puzzle.

## Review checklist

1. *A campaign level's idea?* No: no campaign level rows a float with a shutter, and the seats are
   reachable only by the liquid's owner.
2. *One barrier per element?* There are no element barriers; the two liquids are the machine.
3. *Order forced?* Yes. Air cannot reach her stair until Water sits; Air's shutter cannot touch the
   stone until Water's has brought it to the mist; Water cannot leave the middle hall's west half
   until Air sits.
4. *Invisible rule?* The sign says nobody can push a floating stone; leaning on it shows it. The
   first seat taken shows the rest: a shutter shoots out and the wicket opens.
5. *A quirk as the whole level?* The ram on a float is the mechanism, but the puzzle is the relay
   between the two rowers and the two crossings.
6. *Interchangeable roles?* No. Swap the elements and nothing works: each seat, each crossing and
   each carry belongs to one element.
7. *Bookkeeping?* Two seats, two shutters, one wicket, one gate, each with one visible reason.
8. *Padding?* Every walk is to a stair, a seat or a crossing.
9. *Demanding ending without retry?* No timing anywhere.
10. *A gem each?* Water's where the stone first lay (reachable only once it has gone), Air's a few
    steps along her mist.
11. *A campaign name?* "Oarlock" is not one (`tools/audit.mjs --fast`).
12. *Gate held with a head?* Answered above for both doors.
13. *Rider goes where only the carrier should?* Riders only ride up top over the strips; the
    tunnel and the stairs leave no room for one.
14. *Plate on a one-way ledge?* The seats hang above gratings, which is the point: only someone
    standing on the grating, having come up from the liquid, presses one. From above there is rock.
15. *Too long or abstract?* 22.5 s, two physical machines in plain view.
16. *Nothing to do but the solution?* The wrong plans (push the stone, Air rows first, Air props
    the wicket, Air sits too soon, stand up too early) are each natural and each visibly fail.
