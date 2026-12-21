# Hop Scotch: design notes

**Introduces:** a ferry whose brake is also its key. It runs only while nobody aboard is standing (a hop ferry), and the gates along its line open only while somebody stands on it over that gate's stretch of track. So whoever opens a gate this way has just parked the only ride to it: the gate is open exactly while the ferry cannot take anyone there. Only Air can leave a parked deck for somewhere it doesn't touch (her jump-glide), so Fire, who can't fly, is the one who parks.

Fire + Air, motor challenge **on**. Solution 22.0 s, par 45 s (2700 ticks, twice the solution rounded up to the next 300).

## The map

- **The room** (x 1–5, floor row 10): both start here. Its only way out is a one-tile slot with a one-tile **door** at x 6. The door opens while somebody stands on the room's **plate** (x 1), or while somebody stands on the ferry at the near end of its run (**Y**, below).
- **The landing** (x 7–8) outside the door, then a second one-tile slot to the **lip** at x 9, four tiles above the ferry's track. Under the lane's roof nobody can jump off the lip, so Air's glide from it carries her about nine and a half tiles (measured: she reaches x 19.6 at deck level).
- **The lane** (x 10–25, rows 9–13, roof at row 8) over **the trench** (rows 14–20). The trench floor is rock: a fall costs time, never a life. A shaft under the landing (one-way ledges at rows 19, 17, 15, 13 and 12, three tiles wide) climbs back up through a one-way hatch in the landing's floor, outside the room door.
- **The ferry**: a three-wide loop lift on row 14, path x 17 → 10 → 22 → 17 at 1.5 px a tick, resting 60 ticks at x 17 between rounds. It is wired **inverted** to a band of plates at rider height covering its whole track, so it halts the instant anybody stands on it and runs only while everybody aboard is in the air. Two stretches of that band are also keys:
  - **Y** (x 10–14), where the deck stops at the near end, also opens the room door;
  - **X** (x 17–21), mid-lane, also opens the **far gate**.
- **The far gate** at x 26: five tiles tall, floor to roof. It opens while somebody stands on X, or while Air touches the **turbine** at x 31 on its far side.
- **The far bank** (x 27–38), and above it **the loft** with both exits, reached only by a 0.9 **breeze** (x 33–35) up through the far bank's roof. The breeze lifts Air, and Air with Fire standing on her head; it never lifts Fire alone. A one-way drop at the loft's far end (x 38) lets Air back down, since she cannot sink through the breeze.
- At the start a **crate** stands on the ferry's deck at X. It holds the ferry there (it presses the band) and holds the far gate open (it presses X).

## The intended solution

1. **Fire stands on the room's plate**; the door opens and Air walks out through the slots to the lip.
2. **Air glides off the lip onto the parked ferry**, beside the crate. (Her gem hangs under the roof over the deck: a full jump from the parked deck takes it.)
3. **Air pushes the crate off the deck** into the trench. The far gate shuts and the ferry is free. This is the step that feels wrong: the crate was holding the gate open.
4. **Air hops the ferry back to the near end and stands there.** Standing halts it at Y, and Y opens the room door.
5. **Fire walks out and drops off the lip onto the held ferry.**
6. **Both hop east.** The ferry runs only while both are in the air; each landing stalls it for a tick or two.
7. **Fire stands still over X.** The ferry stops dead and the far gate opens, but the gate is seven tiles past the parked deck, and the ferry won't move while he stands.
8. **Air jump-glides off the parked deck through the open gate** onto the far bank, and stands on the **turbine**, which now holds the gate.
9. **Fire hops the ferry on to its far end**, stands to stop it beside the far dock, and jumps through the gate. (His gem hangs over the landing beyond the gate: one more jump.)
10. **Air steps off the turbine**, Fire climbs onto her head, and she walks into the breeze, which lifts them both to the loft. Fire steps off to his door, Air flies over the shaft to hers.

Eight or more of these depend on each other. The map is a different place after step 3 (gate shut, ferry free), after step 7 (ferry parked by Fire, gate open) and after step 8 (gate held from the far side, ferry free again).

## Why each player is needed

- **Air** is the only one who can leave a parked ferry for somewhere it can't go: her jump-glide carries about ten tiles off the deck, Fire's jump under three. She is also the only one who can work the turbine, and the only one the breeze lifts. Without her nobody reaches the crate, nobody gets past the far gate, and nobody gets up to the loft.
- **Fire** is the parker: the one who has to stand still on X while the other leaves. He has to be the one, because he can't fly and the gate is too far to jump. If Air parks, she has to leave the deck to use the gate, and leaving the deck is what shuts it. He is also needed at the start to hold the room door for Air, and he is the weight of the stack that the breeze carries up. Fire's role is the less element-specific of the two (any non-flier could park). The level answers review item 6 through Air, whose every job is her element's.

## The insight

The thing that opens the gate and the thing that takes you to the gate are the same ferry, in opposite states. Standing still is the key, hopping is the engine, and you can't be both. The crate at the start is already doing it right, and its gate is useless to anyone who can't fly. The answer is to make the one who can't fly into the crate.

The near-end key Y teaches the rule first, where it is harmless: parking at the dock opens the room, and at a dock, parking is exactly what you want (it holds the ferry still for boarding).

## Likely failures and how players recover

(Each of these is played out in `recovery.mjs` and wins without a death.)

1. **Air misses the parked ferry on her first glide** and lands in the trench. She walks into the shaft, climbs to the landing outside the room door and glides again.
2. **Someone falls off the ferry** (a hop steered the wrong way). They climb out the same way; the partner rides the ferry round to the near end and stands there; they drop on again.
3. **Air parks on X herself and glides for the gate.** The gate starts closing the instant she leaves the deck, top first, and meets her in the air; she lands on the far dock. Fire stops the ferry beside her when it comes round, she steps back on, and this time he parks.
4. **Fire stops standing on X while Air is still gliding.** The gate shuts on her and she drops into the trench. She climbs out; Fire parks again early on X, on the deck's far half, so her glide from the lip reaches the deck; she glides on through.
5. **Air leaves the turbine before Fire is through.** He waits on the deck at the far end with the gate shut until she goes back and touches it.
6. **Fire walks back into the breeze shaft from the loft** and drops to the far bank. Air takes the drop at the loft's far end and carries him up again.
7. **The plausible wrong plans.** Keeping the crate, because it holds the gate open: then the ferry never moves and Fire never leaves the room. Riding both of you all the way to the far dock: the gate is shut, the far dock is one tile wide, and you ride round again. Letting Air do the parking (she is the one who does everything else): she can never use the gate she opens (case 3).

**Nothing strands anyone.** The room door always reopens from Y. The trench always climbs back to the landing. The loft has its drop. The one stranding a mistake could cause would be Fire past the gate with Air back on the ferry's side, where nothing would open it. That can't happen: the turbine stands five tiles from the gate, the gate shuts the moment she steps off it, and it is down before she can run back through (checked at the end of `recovery.mjs`). Nobody can die anywhere in the level: there is no liquid.

## Shortcuts that were closed

Each is a script in `shortcuts`, and `check` reports each failing for the reason given.

- **Air parks and glides herself** (*Air parks on X herself and glides for the gate*): the gate is five tiles tall and closes from the top at 4 px a tick, so it is across her path within about a quarter of a second of her leaving the deck. She ends on the far dock at x 25.7.
- **Fire rides on Air's head as she glides off X**: same gate, same reason. Air glides exactly as far with Fire on her head, but whoever parks has to stay standing, and a rider on the flier is not standing on the deck.
- **The room door held on a head** (*Air props the room door on her head for Fire*; this is the door `check` lists in its ? note): the door is one tile tall, in a one-tile slot. A closing door stops at the height of whoever is under it: 28 px for Air, and Fire is 30 px tall, so he can't follow her under it (he stops at x 5.66). If Fire is the one underneath, nobody is left on the plate to open it.
- **Nobody holds the far gate from the turbine**: Fire reaches a shut gate.
- **Air props the far gate on her head**: same height rule as the room door. The gate rests on her at 28 px and Fire can't get under.
- **Stacking past the slot**: the slot to the lip is one tile tall, so nobody can carry anybody through it. In practice it never matters, because the gate is never open without a parker on the deck, except at the very start, when Fire is still shut in the room.
- **The crate as a doorstop or a second stand-in**: once pushed off it lies in the trench, and nothing carries a crate back up (there is no one-way ledge it can be worn from). Back on the deck it would only park the ferry again wherever it was put.
- **Gliding past it all**: from the lip, under the lane's roof, Air's glide stops short of the far gate by six tiles; she can't jump there.

## Motor

Two precision moments, and no hard timed window:

- **Hop-riding the ferry.** Every hop must be steered back over a three-tile deck moving 1.5 px a tick (it moves about 54 px under a full Fire hop). A miss drops you into the trench, which is survivable, with the climb back to the landing.
- **Air's glides to and from the parked deck.** From the lip, her maximum reach at deck level is x 19.6, and the deck parked at X is x 17–19: a landing span of about 2.3 tiles, with 0.6 tiles of reach to spare. From the deck through the gate, her jump-glide reaches about 10.2 tiles and needs 9.4 to 8.4 of them, depending on where on X the ferry was parked (0.8 to 1.8 tiles to spare); the landing beyond is the whole twelve-tile far bank.
- **The parking windows** (standing still while the deck is over a key) are 167 ticks (2.8 s) for X on each pass, longer when the ferry rests there, and 210 ticks (3.5 s) for Y around the near-end turnaround. Missing one costs a lap, never the level.
- **No synchronised jumping is needed**: the ferry runs whenever both riders happen to be airborne, which with steady hopping is nearly all the time. A badly timed pair only makes it slower.
- No gate is ever opened on a timer: every gate is held (a plate, a parked body, the turbine).

## Length

22.0 s. Under 30 s; these are the further phases that were tried:

- **The return trip** (the exits back in the near room, so the pair re-cross the gate the other way, Fire parking again for Air): it was the same action a second time, mirrored, and added length without a new thought.
- **A second lane with the roles reversed**: Air parks, and Fire leaves the parked deck through a lava channel only he can wade. It needed lava along a lane that Air hops over, so a missed hop would kill her and restart the whole level, against the rule that a mistake costs time and never the level. The map had no room for a second lane above or below the first without one.
- **A lava moat before the exits** that Fire would carry Air across: real Fire work, but lethal to Air in the same way.

The breeze-loft ending stayed as the extra beat, because it turns the level's relationship around: on the ferry Fire stands still so that Air can fly, and at the end Air carries Fire.

## Requirements (references/difficulty.md)

- **Two mechanisms whose interaction is the puzzle**: the ferry's brake band (standing halts it) and the gates keyed by stretches of that same band. The first decides whether you can move, the second whether you can get through, and one body can't serve both.
- **Interlock**: pushing the crate off shuts the gate it was holding open. Parking at X strands Fire on a stopped ferry until Air takes over the gate from the turbine.
- **Counter-intuitive step**: taking away the stand-in that is holding the gate open. Fire, the one who can't fly, has to be the one who gives up moving.
- **One resource, several claims**: the ferry, wanted moving (to carry Fire) and wanted parked (to hold the gate), at once.
- **The order is forced**: crate off, then Y, then X with Fire parking, then the turbine, then Fire's ride. None of it is written on the map, which shows one ferry, a band of plates and two doors.
- **In one sentence**: the ferry only moves while nobody stands on it and the gate only opens while somebody does, so the one who can't fly has to stay behind and stand.
- **At most one element barrier**: one, by `tools/audit.mjs`'s count: Air's turbine beyond the far gate. There are no ice walls, flames or cracked floors. The only other element-locked moves are Air's glide and Air's breeze.

## Review checklist (references/review-checklist.md)

1. **A campaign level's idea?** No. See *Kinship* below. No campaign level halts a vehicle by standing on it, or keys a gate to that halt.
2. **One barrier per element?** No: the one element-locked switch is Air's turbine.
3. **Order forced?** Yes. Every "can a player stand in for it" is scripted as a shortcut that fails: Air as parker, the stack, a head under either door, skipping the turbine. The crate can't be used twice.
4. **A rule nobody can see?** The ferry rule is stated on the sign in the lane. Y teaches that standing on the ferry opens a door before X makes it hurt. The plates are visible along the whole track.
5. **A physics quirk as the whole level?** No. The quirk (hopping to ride) is the frame; the puzzle is who parks.
6. **Interchangeable roles?** Air's are all element-specific. Fire's is "the one who can't fly", which is the point of the level, not an accident.
7. **Bookkeeping?** Two keys on one band and one turbine; nothing to trace.
8. **Padding?** The longest walk is Fire's eight tiles from the room's plate to the lip. The rides are the motor action. See *Length*.
9. **A demanding ending with no retry?** The ending is the breeze, with no precision, and the loft has a drop back.
10. **A gem each?** Air's over the parked deck (a full jump while the crate holds the ferry), Fire's over the landing beyond the gate (proven by `tools/gem-spots.mjs`).
11. **A campaign name?** No campaign level is called Hop Scotch.
12. **A gate held with a head?** Both gates are; both are answered above by the height rule and scripted.
13. **A rider where only the carrier should go?** The slot to the lip is one tile tall; the only carrying the level wants is the breeze at the end.
14. **A plate on a one-way ledge?** None: the band hangs in open air over the track, and the room's plate stands on rock.
15. **Too long or abstract?** 22 s; one machine.
16. **Nothing but the solution?** Three plausible wrong plans (keep the crate; ride to the far dock; let Air park), each tried and recovered in `recovery.mjs`.

## Novelty

`node tools/novelty.mjs hop_scotch`: **PASS (invented)**, through the new key `parker-opens-what-the-ferry-cannot-reach`. The hop ferry itself (`ferry-runs-only-while-you-hop`) comes from Footloose, a three-player level, and no two-player level has used it.

The tool flags three core tags as close in wording: Ice Lid ("each notch the rider is held at opens the melter's next gate"), Deadman Dock ("ferry motor opens complementary workshop") and Escapement ("a gate cannot cut the train, only the seam can"). None is the same puzzle.

- **Deadman Dock** and **Midline Brake** (nearest by ingredients) are relay-and-lever levels: a powered shuttle stopped with a lever, its stops wired to relays. Here the brake is a body standing on the vehicle itself, so the person who stops it is always aboard and stranded on it. That is the whole puzzle.
- **Ice Lid** holds a rider in ice.
- **Escapement** cuts a train of stones.

**Footloose**, the three-player hop-ferry level, makes the parked ferry a two-body key at the far dock, where parking costs the ferry's next trip. Here the key is mid-line, and the parker can never ride to what he opens. Only a glider can leave the parked deck for it.

## Kinship with the campaign

- **Ferryman** (l33): a one-seat gondola that crosses while enough switches are on. There the switches are on the banks and you ride the gondola; here the switch is the rider standing on the ferry, and standing is what stops it.
- **Catch the Lift** (l58): the button is far from the lift and the lift doesn't wait. There the problem is getting to a moving lift in time; here the lift moves only while you're in the air, and the problem is who has to stop being a passenger.
- **Bellows** (l15) is the campaign's other Fire + Air level about holding doors for each other. There each holds the other's door from a switch; here one door is held by a body on a vehicle, and the other by Air's turbine.
