# Push Rod

**Introduces:** a ram. It is a one-tile lift laid sideways along the floor, looping for ever, and it shoves the one thing in front of it. It stalls the moment that thing meets a second one and waits for as long as the second stays. So the stone runs on until it meets somebody, parks against them, and follows whoever walks away ahead of it. Nobody can outrun it. Only Earth can push it back, and only while the ram is away at the far end. (`ram-runs-the-stone-to-the-first-body` and `the-relief-is-whoever-goes-home-at-the-end-of-the-line`, both coined here. Novelty: PASS, invented.)

All four, motor challenge off. Nothing has to be raced. The ram rests 7 s at each end of the line, and pushing the stone back takes Earth about 3 s of the 10 s it is away. The pool stays frozen for 60 s after Water steps off her pad, and she can step back on. Every jump is a hop onto the parked ram, a hop over a tile of sludge, or a straight jump up a ladder of wooden ledges. Solve 42.3 s (par 85 s). One gem each.

## The map

- **The hall** (rows 15-17, floor row 18). Everyone starts at its west end. Fire's **torch** (x 3) and Air's **turbine** (x 7, at head height) stand here. Together they open the **signal** (x 12), a one-tile door across the line, latched.
- **The line** runs along the hall floor from x 9 to the end of the hall. The **ram** (one tile, loop, 4 px a tick, rests 420 ticks at each end) starts at x 9 with the **stone** in front of it, and pins the stone against the shut signal. Over x 9-12 the roof is one tile high, so nobody can stand on the ram or the stone before they are let go. East of the signal the hall is three tiles high. Two heavy plates lie on the line: **mark B** in the middle (x 19) and **mark E** where the stone stops at the end (x 26).
- **Gate B** (x 6, upstairs, over a tile of sludge) opens while mark B is held. It is the way into **the west room**: a pool (x 14-16) with Water's freeze pad beyond it, then the homes of Water, Fire and Earth. A ladder of wooden ledges (x 1-2) climbs from the hall's west end to the gate. The room has two wooden hatches in its floor, one each side of the pool, that drop back into the hall.
- **Gate E** (x 34, upstairs, over sludge) opens while mark E is held. It is the way into **Air's room** and her home. A second ladder (x 28-30) climbs to it from the east end of the hall. Her room has a hatch too, into the corridor under it.

A sign over the line says: "The ram drives the stone on until it meets somebody."

## The intended solution

1. Fire lights the torch and Air spins the turbine: the signal opens and the ram drives the stone the length of the line to the end, onto mark E, in about two seconds. Gate E opens; gate B stays shut.
2. Earth and Air follow it east and cross over the parked ram (hop up onto it, step over the stone, drop off the far side). Fire and Water stay in the west of the hall.
3. The ram sets off back west. Earth pushes the stone west after it, **past** mark B, to the tile before it, ending on the mark himself. Gate E shuts (and gate B opens for as long as Earth stands on his mark).
4. **Air** steps in just east of Earth. Earth jumps up onto the stone. The ram comes back, drives the stone (with Earth on it) forward onto mark B, and stops it against Air. Gate B is held open for as long as Air stands there.
5. Earth jumps off west over the ram and joins Fire and Water. Water climbs the west ladder first, goes through gate B and over her own pool to the pad, and freezes it. Fire and Earth follow over the ice, and the three go home.
6. Air walks away east. The stone follows her to the end of the line, gate B shuts behind the three, and gate E opens. Air climbs the east ladder and goes home.

## Why each player is needed

- **Earth** is the only one who can push the stone. Without him it can only ever go east, and it never comes back to the middle mark once it has passed it.
- **Fire** lights the torch, the first of the signal's two keys. Without him the stone never moves.
- **Air** spins the turbine, the signal's other key. She is also the relief: hers is the only home that opens when the stone reaches the end, so she is the only one who can let it go last.
- **Water** is the only one who can cross the pool in the west room and freeze it for Fire and Earth. That is also why she cannot be the relief.

`check` confirms each of these: with any one player idling in their own home, the level cannot be finished.

## The insight

The stone only ever goes forward, and it stops only against a body. So the middle mark can only be held by somebody standing just past it, and that somebody can never go through the gate it opens. Two things have to be seen. First, the stone has to be *taken back*: let it run to the end, and let Earth push it back while the ram is away. Second, the person who holds it last has to be the one whose home is at the end of the line, so Air must not go home the first time her gate opens.

The finer point is the handover. Earth cannot just push the stone onto the mark and step away: the ram drives it on until it meets the next body. He pushes it a little *past* the mark, so Air can stand where the stone has to stop, and the ram puts it there.

The design answers the bar in `references/difficulty.md`:

- **Size:** 42.3 s, all of it phases of the puzzle. The waiting is for the ram's rest at the end of the line, about 3 s.
- **Eight dependent steps, three map states:** torch, turbine, the run to the end (gate E open), the crossing, the push back (both gates shut), Air in, the ram parks the stone (gate B open), Water freezes the pool, the three home, Air lets go (gate E open again).
- **Two mechanisms whose interaction is the puzzle:** the ram, which only drives forward and only stops against a body, and Earth's push, which only goes back and only works while the ram is away.
- **Interlock:** the push back shuts gate E, and the relief holding gate B can never go through it.
- **Counter-intuitive step:** pushing the stone back against the machine, and pushing it past the mark it is meant to sit on.
- **One resource, several claims:** one stone, two gates. Also one body that has to be the relief, wanted by Water's pool as well.
- **Two plausible wrong plans:** race the released stone to the middle mark (nobody outruns the ram), and Earth holding the middle mark himself (he can never go through the gate he holds). Also Water as the volunteer relief, and Air going home early.
- **Forced order, not readable off the map:** the map shows one stone and two gates. That the stone has to visit the end first and come back is not on the wall.
- **One sentence:** the ram only drives the stone forward, so Earth pushes it back past the middle mark and the last one home holds it there.

## Likely failures and how players recover

`levels/push_rod/recovery.mjs` plays three of these to a win with nobody dead. Nothing in the level is ever spent. The ram loops for ever, so a stone that is let go always comes back to the end of the line, where Earth can push it again on the ram's next trip away. Every room has a wooden hatch back down into the hall, so nobody is ever shut in.

- **Air goes home as soon as her gate opens.** Earth pushes the stone back, her gate shuts behind her, and nobody is left to hold the middle mark. She drops out through the hatch beyond her door and walks back under her room. *(recovery.mjs, case 1)*
- **Water volunteers as the relief.** Fire and Earth climb into the west room and stop at the pool: nobody can freeze it. Water lets the stone go, the two drop back through the hatch, and Earth pushes the stone back again with Air in Water's place. *(case 2)*
- **Earth starts pushing too late.** The ram comes back and pins the stone against him short of the mark. He walks back east, the stone follows him to the end of the line, and he pushes again on the next trip. *(case 3)*
- **Earth pushes the stone only onto the mark, not past it.** When he steps away the stone creeps on to the next body, and usually off the mark (if Air stands tight against him it can just stay on). He steps back in front of it, lets it run to the end and pushes again.
- **Somebody stands on the line when the ram comes.** A lone body is shoved along to the end of the line and left there, and anyone can hop up onto the ram to ride instead. Nothing is lost.
- **Somebody falls down a hatch.** They land in the hall, and the ladders lead back up.

## Shortcuts that were closed

- **Getting ahead of the stone on its first run**, to stop it on the middle mark. The ram runs at 4 px a tick, faster than anyone (Air 3.4). Nobody can be east of the signal before it opens. The roof over the start of the line is one tile high, so nobody can stand on the ram or the stone and step off in front of it. Before that roof went in, a rider could step off the stone's front mid-run, and the stone stalled against them on the spot. Script: *Air races the stone to the middle mark* (fails: the stone ran past the runner to the end of the line).
- **Earth holding the middle mark himself** while the others go home, with Air bracing him so the ram cannot sweep him off. Fire and Water get home, but Earth's own home is behind the gate his weight holds. Script: *Earth holds the middle mark himself* (fails: Earth is left outside gate B). Without Air bracing him, the ram shoves him off the mark at its next pass anyway.
- **Gates held open with a head.** Gates B and E stand over a tile of sludge. Someone at the edge can take the gate on their head, but nobody can pass them. `check` reports no gate that a body can hold.
- **Climbing into a room from below through its hatch.** The hatches are wooden tiles over shafts nine tiles deep. Nothing climbs them from the hall, not even Air from the top of a three-body tower.
- **Riding the stone later on** is allowed and harmless: a rider is carried, and stops nothing. Earth rides it onto the mark in the intended solution.

## Kinship with the campaign

The nearest campaign level is **Avalanche**. There, Water runs ahead of a rolling boulder and stops past a heavy plate, so the boulder stops against her on it. Push Rod builds on the fact that this stop is held only by a body, and then takes away the run: the ram outruns everybody, so nobody can ever get ahead of a moving stone. Getting a body past the mark means letting the stone overshoot and having Earth push it back against the machine while it is away, then handing the brace over. Here the holding body is the one who must go home last, which is a matter of whose home opens where.

In this repo, **Four-Stage Ram** pushes a stone with sideways *doors* (pistons) in a fixed relay. Push Rod's ram is a lift on a loop. It is never switched: it drives forward for ever, and where the stone stops is decided by bodies alone.

## Measured for this level

- A sideways loop lift shoves a lone body or the stone along its row, and stalls when that thing meets a second body (it does not push a queue). It waits indefinitely, loop or powered, and resumes the moment the second leaves. A body that hops onto it rides.
- A shut door across the line stops the stone the same way, so the one-tile signal holds the stone at the start.
- Earth pushes the stone back eight tiles in about 170 ticks. The ram is away for about 600 ticks.
