# Lamplighters

**Introduces:** two floor hatches stacked one over the other, each held open from its own storey by either of two posts of different elements, and both torches that relieve them hanging at the bottom two bodies high. Only Fire and one partner can ever reach the bottom while two others hold hatches, so the second rung under Fire is the stone and the partner must be Earth. The roster is read upwards from that pair, and it is the opposite of the posts that look made for each player (`roster-read-from-the-bottom`, coined here; novelty: PASS, invented).

All four, motor challenge off. Nothing is timed: a hatch is open exactly as long as its post is held, a lit torch holds its hatch for good, and the stone only ever falls. Every jump is a hop over a one-tile bump, a hop onto a head or the stone, or a straight jump from a pedestal. Solve 45.0 s (par 90 s). One gem each.

## The map

Three storeys, stacked.

- **Top storey** (rows 2-5, floor row 6). Everyone starts here. The **top hatch** (x 18-20) is a wide door in the floor, with the **stone** standing on it, boxed in by a one-tile bump on each side (x 17 and 21). Two posts hold it open: **Water's seat**, a plate over a one-tile pocket of water against the west wall (x 1), which only Water can stand in, and a **heavy plate** at x 31, which only Earth can hold (the stone is boxed in on the hatch and never gets there).
- **Middle storey** (rows 7-10, floor row 11). The **middle hatch** (x 18-20) lies directly under the top one, with the same bumps. Two posts hold it: **Earth's scale**, a heavy plate on a one-tile step at x 10 (the stone can never get up there), and **Air's middle turbine** at x 30.
- **Bottom storey** (rows 12-19, floor row 20). The exits. The **top torch** (x 7) and the **middle torch** (x 30) hang at row 14, wired to the top and middle hatch. Fire's head reaches 14 px short of a torch from one head and 16 px into it from two (measured: Earth on the stone, or Earth with Air on his head). Both ends of the floor are raised a tile (x 1-6 and 31-35), so the stone pushed all the way to either end stops exactly under a torch.
- **The gale** (x 37-38, strength 2) runs from the bottom storey up to the top one: it lifts Fire, Water and Air, never Earth, and never takes anyone down. It is the way back for a light player who went down too soon.

The sign in the top storey says the torches hang two bodies high.

## The intended solution

1. Water hops left over the bumps (her gem hangs over the way) into her seat. The top hatch opens and the stone falls onto the middle hatch.
2. Air drops through to the middle storey (her gem is under its roof, where only her jump reaches) and stands in the middle turbine. The middle hatch opens and the stone falls to the bottom.
3. Fire drops all the way to the bottom (his gem is over the floor west of the hatch), then Earth.
4. Earth pushes the stone east to the raised end, where it stops under the middle torch, and climbs onto it. Fire climbs onto Earth's head and lights the middle torch: the middle hatch is open for good, and Air is free.
5. Air drops to the bottom. Earth walks to the west end under the top torch, Air climbs onto his head, Fire climbs onto hers and lights the top torch: the top hatch is open for good, and Water is free. (Earth takes his gem from the raised west end.)
6. Water drops all the way down, and everyone goes to their doors.

Either torch can be lit first. The stone is needed for exactly one of them: whichever holder is freed first comes down and becomes the second rung for the other.

## Why each player is needed

- **Water** is the only one who can hold the top hatch while Earth is at the bottom: its other post is a heavy plate, and her seat is a pocket of her own water.
- **Air** is the only one who can hold the middle hatch while Earth is at the bottom: the middle turbine answers to nobody else. She is also the only one who can take her gem under the middle roof.
- **Earth** is the only one who can push the stone under a torch, so he must be the partner at the bottom, and he is the middle rung of both pedestals.
- **Fire** is the only one who can light a torch.

Swap any two in your head and the level stops working: Water cannot turn a turbine, Air cannot stand in the water pocket, nobody but Earth moves the stone or holds a heavy plate, nobody but Fire lights a torch.

## The insight

Two hatches need two holders, so only two players ever stand at the bottom before a torch is lit, and one of them is Fire. A torch needs two bodies under Fire, so the other rung has to be the stone, and the stone is useless unless Earth is the one beside it. So Earth must hold nothing, though a heavy plate waits for him on both storeys above. That puts Air on the middle turbine (Earth's scale is the only other post there) and Water on the top seat (Earth's top plate is the only other one there). The heavy player, who seems to have a post on every floor, is exactly the one who may not take one.

Afterwards, in one sentence: only Earth can set the stone under Fire at the bottom, so Earth holds nothing, Air holds the middle and Water the top.

## Likely failures and how players recover

`recovery.mjs` plays both of the first two (run `node levels/lamplighters/recovery.mjs`; both win with nobody dead).

- **The roster the plates suggest: Earth on the top plate, Air on the middle turbine.** Fire and Water reach the bottom with the stone, and neither can move it. Water rides the gale back up. Earth steps off his plate so the top hatch closes and Water can walk over it to her seat (while a hatch is open its hole splits the storey). Then Earth drops all the way, since Air still holds the middle hatch. Cost: about 13 s.
- **Water seats correctly, but Earth takes the middle scale and Air goes to the bottom with Fire.** Same diagnosis: nobody at the bottom can move the stone. Air rides the gale up. Earth steps off the scale so the middle hatch closes (otherwise she would fall straight through it), Air drops through the top hatch (Water still holds it) onto it and takes the middle turbine, and Earth drops. Cost: about 17 s.
- **Fire tries a torch from one head.** He is 14 px short. Earth fetches the stone (it lies under the hatch) and tries again.
- **A holder lets go too early.** The hatch closes, nothing is lost: sit down again. A lit torch never goes out, and the stone only ever falls, so nothing the level needs is ever spent.
- **The stone pushed to the wrong end.** Each end stops it exactly under a torch, so either end is useful. Once one torch is lit the stone is not needed again.
- **Anyone at the bottom too early** rides the gale back up (Earth never needs to go back up: wherever he is above, he can drop).

## Shortcuts that were closed

Each is scripted in `solution.mjs` (`shortcuts`) and `check` confirms it fails.

- **The roster the plates suggest** (Earth on the top plate, Air in the middle): plays it as hard as it can. Fire jumps from Water's head and from the stone; nothing reaches a torch. Fails: level not completed in 6000 ticks.
- **Earth on the middle scale while Water holds the top:** the same with Fire and Air at the bottom. Fails the same way.
- **Fire lights a torch from Earth's head without the stone:** the right roster, but Earth stands under the torch on the floor. Forty jumps, 14 px short every time.
- **The stone as a stand-in holder.** Pushed into Water's pocket it would hold the top hatch and free Water, and everyone could come down. The one-tile bumps around both hatches box it in. The shortcut script tries it: "the stone is boxed in between the bumps". Earth's scale stands on a step the stone cannot climb.
- **A body propping a hatch.** The hatches are wide doors in the floor, not portcullises: nothing stands under them, and `check` lists no gate as holdable.
- **One player holding both hatches.** Every post is on its own hatch's storey, and a hatch closes 24 ticks after its post is let go, far quicker than anyone can run from a post to the hatch and drop.
- **Earth over the wall into the gale shaft from the top storey** (a two-tile wall; from a partner's head he clears it). He falls straight to the bottom without using the hatches. That skips nothing: Fire still needs both hatches held to come down, so the roster is the same. Riders on his head are lifted off by the gale; it never carries anyone down.
- **The stone carried on a head.** The stone stands boxed on each hatch, and nobody can stand under its column at the moment it falls (bumps on each side, the hatch below closed until it is held), so it never lands on anybody.

Found while building: a wide hatch that starts to open and then closes again carries what stands on it towards its free end (in a draft, Air walking through a turbine on the top storey nudged the stone a tile east, against the bump). It changes nothing here: the stone stays boxed on the hatch. The top post that draft had for Air became Earth's heavy plate, so the level has one turbine and no element barrier counted twice by `tools/audit.mjs`.

## Kinship with the campaign

The nearest campaign level is **Interlock** (`l30_interlock`): there too each player's way is in someone else's hands. There every lock belongs to one element and the problem is the order of the locks. Here every hatch can be held by either of two elements, and the problem is choosing the roster. It is worked out backwards from what the bottom needs, and the obvious roster fails. Lighting a torch from a partner's head is the campaign's (Flue, Hod Carrier). Here the torch is two bodies high and the stone has to be the second rung. In this repository, **Changing of the Guard** (3 players) coined the torch that relieves a post. Here the posts come in pairs per hatch, both torches are at the far end, and the deciding question is who may not hold anything.

## Review checklist

Answered once the level passed `check`: not a campaign action (see kinship); no element barrier at all (posts, not obstacles); the order is forced and scripted (shortcuts); the rule (two bodies high) is visible and on the sign; the roles do not swap; the level is two hatches, four posts and two torches, not a wiring diagram; the 45 s is three drops, one push and two pedestals; the last beat (Fire onto a two-high stack) can be retried at once; one gem each; the name is free; no gate can be propped; nothing rides where only a carrier should go; no plate stands on a ledge.
