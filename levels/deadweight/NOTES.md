# Deadweight

**Introduces:** a stone that has to be *cocked* by the only player who can push it and then
*launched after him*, because the one-seat lift keeps whatever heavy thing it carries to the top
(idea key `cocked-before-its-mover-leaves`, coined here).

Fire + Water + Earth. Motor challenge: **off**. Solution 26.5 s, par 55 s.

## The map

- **The hall** (bottom right): everyone starts here. **Gate S** separates it from the **lift**,
  a one-tile platform in a shaft up to the loft.
- **The lift** carries only heavy things: a heavy plate hangs in every cell of its shaft, so
  anything heavy aboard keeps it climbing, and the top plate holds it at the top for as long as
  the heavy thing stays there. Light players never move it. Earth steps off at the top and it goes
  home empty. The stone never steps off, so once the stone is up, the lift stays up for good.
- **The chute** (left, behind the lift): the stone lies on a shelf. Pushed off the shelf, it
  rolls down the chute and stops against **door C**, a one-tile door on a step. Below C the chute
  runs down onto the lift.
- **The gale** (strength 2.0) runs from the hall up to the loft through a grating. It carries
  Fire and Water up, and never Earth: he walks over the grating, and pressing Down on it drops him
  straight down through the wind. That is his only way back down.
- **The loft**: Water's pit (a lever K over a pool of water, under a grating) and Fire's pit (a
  plate over lava, under a grating). Earth's **post**, a heavy plate, is twelve tiles from the
  lift's mouth. The **exit gate X** comes after the post.

Wiring: lever K (starts **on**) shuts gate S (inverted). Door C opens only while **Fire's plate,
Earth's post and lever K are all on** (`required: 3`). Gate X latches open when the top shaft
plate
(the stone sealed at the top) and Earth's post are both pressed. A one-tile door at the lift's
mouth is open only while something heavy stands at the top, so nobody can walk into an empty
shaft.

## The intended solution

1. Fire and Water ride the gale up to the loft. Water drops into her pit; Fire into his, where he
   can wait for the rest of the level (the chute door needs all three keys).
2. Water throws lever K **off**: gate S opens.
3. Earth walks through the gate, across the lift (it twitches under him, but he keeps walking)
   and up the chute, hops over door C, and climbs onto the shelf.
4. Earth hops over the stone (his gem lies on the slope at the shelf's end) and pushes it off the
   shelf: it rolls down and comes to rest against door C. The stone is **cocked**.
5. Earth hops back over the stone and door C, down the chute and onto the lift, which carries him
   up. Water throws K back **on** (any time after Earth is past the gate): gate S shuts.
6. Earth walks along the loft to his post. The lift has gone home empty by then.
7. All three keys of door C are now on: it opens and the stone rolls down the chute onto the lift.
   It stops against the shut gate S, right on the platform. The lift carries it up and keeps it
   there, and gate X latches open.
8. Fire and Water climb out of their pits, and everyone goes home.

## Why each player is needed

- **Earth** is the only one who can push the stone, so only he can cock it. He is the only heavy
  rider, and the chute door needs him on his post upstairs.
- **Water** is the only one who can stand in her pit, over her own water, to reach the lever. With
  the lever on, Earth can never get past the lift to the stone. With it off, door C will not
  open, and gate S, which has to catch the stone, is open.
- **Fire** is the only one who can stand on the plate in the lava pit, the third key of the chute
  door.

`check` confirms that the level can't be finished with any one of them waiting at their exit.

## The insight

The stone has to end up at the top, and only Earth can move it. Yet it must go up **after** Earth
and **without** him: the lift keeps whatever heavy thing reaches the top, so a stone sent first
would hold the lift up there for good, and Earth could never follow. So Earth's job comes in two
halves on either side of his own departure. Before he leaves he sets the stone up in the chute,
where gravity will deliver it. Once he is upstairs, he is one of the three keys that let it go.

The second half of the idea is the gate. Gate S is the only way from the hall past the lift to the
stone, and it is also the buffer that stops the rolling stone on the lift's platform. The same
lever works both: the gate Earth needed open to reach the stone is the gate that has to be shut to
catch it.

## Likely failures and how players recover

All are proven by `recovery.mjs` (`node levels/deadweight/recovery.mjs`); each recovers in place
and wins:

1. **"Earth up first" without cocking the stone.** The lift carries Earth up the moment he stands
   on it, and the stone is still on the shelf. He drops back down through the gale's grating, walks
   back through the open gate and does it properly.
2. **Water throws the lever back on too soon:** gate S shuts in Earth's face. She throws it off
   again.
3. **Fire steps off his plate the moment door C starts to open:** the door drops back and the
   stone stays cocked. He stands on the plate again.
4. **Earth pushes the stone the wrong way**, up the slope at the shelf's far end: it rolls back out
   against him. He hops, it rolls out under him, and he steps off behind it and pushes it the right
   way. (The slope is there so a stone pushed into the far end can never be pinned against a wall.)
5. **Earth gets onto the lift from the chute side before cocking**, with the lever already back
   on. He rides up, drops down the gale, and Water opens the gate for him again.

What cannot happen:

- **The stone can't go up first.** Door C needs Earth on his post, and Earth can only get upstairs
  by the lift.
- **The stone can't fall into an empty shaft.** When Earth reaches his post, which is twelve tiles
  from the mouth, the lift is always back at the bottom.
- **Nobody can be shut under the lift.** The mouth door keeps everyone out of an empty shaft, and
  anybody in the lift's notch presses a plate that sends the lift up.
- **Water can never end up behind gate S with the lever on.** She has to be upstairs to throw it
  off, and the light players cannot come back down. If Fire wanders through the open gate and is
  shut in, Water opens it again.
- **No death is possible except by walking into another element's pit.** Those are under gratings,
  so stepping into one takes a deliberate press of Down.

## Shortcuts that were closed

Scripted in `solution.mjs` (`shortcuts`); `check` runs each, and each fails:

- **Fire carries Earth up the gale on his head.** At 2.0 the gale lifts Fire and Water, but
  carrying Earth needs about 2.6: Fire flies off and Earth stays in the hall, so gate X never opens.
- **Earth holds the top of the lift himself instead of sending the stone up.** He rides up and
  stands on the top plate while the others wait at gate X. The gate needs that plate and Earth's
  post at once, and he can't stand on both.

Thought through without a script:

- **Sending the stone up first.** Impossible, because door C needs Earth on his post upstairs.
- **Riding beside the stone.** The lift is one tile wide.
- **Earth riding on top of the stone.** The stone only moves once Earth is upstairs on his post.
- **A tower up the lift shaft.** The mouth door is shut whenever the lift is down, so a tower meets
  a closed door. Earth has the lift anyway.
- **`?` note, door C held open by a head.** C opens only with all three keys held, and holding it
  open afterwards skips nothing. Earth hops it freely anyway; it is a stop for the stone only.
- **`?` note, the mouth door held open by a head.** Whoever holds it is standing in a one-tile
  tunnel, where nobody can pass them, so holding it only lets the holder step back into the shaft.
- **`!` "the mouth door stays open only 0.7 s".** Not a window anyone has to run: Earth's own
  weight on the lift holds it open for as long as he stands there, and it shuts only after he has
  stepped through.
- **Gate X held open with a head.** Impossible, because X never opens until the stone is up and
  Earth is on his post, and then it latches.

## Length

The solution runs 26.5 s, under the 30 s aim. Two further phases were tried, and neither was real
puzzle:

- **The stone starting sealed at the top of the lift**, so that the first job would be bringing it
  back down. That needs an undo for the seal. A lever as a second input to the lift
  (`required: 2` with the shaft plates) makes the lift dither forever in mid-shaft on the way down:
  for 6 px of every 32, a body overlaps two plate strips at once. Without an undo, a sealed stone is
  a dead end.
- **The stone starting in the hall.** The lift carries any heavy thing up the moment it touches it,
  so the stone could never be pushed past the lift to the chute without riding up and sealing it.
  The only fix was more walking.

## Review checklist

1. **A campaign level's action?** No; see the kinship section. Nothing in the campaign is cocked
   by one player and launched from upstairs after him.
2. **One barrier per element?** No element barriers. The two pits are seats, and the gale is
   transport.
3. **Order forced?**
   - The stone can't go first: door C needs Earth on his post.
   - Earth can't stand in for the stone: gate X needs the top plate and the post at once, and the
     shortcut is scripted.
   - Nobody can ride beside the stone: the lift is one tile wide.
   - Cocking must come before Earth leaves (recovery case 1 shows the cost).
4. **Invisible rule?**
   - The shaft's plates show the lift is driven by heavy things, and the first ride (Earth's)
     shows that it waits at the top while he stands there.
   - The chute door's three keys show as its inputs.
   - Hint 1 says the lift keeps what reaches the top.
5. **A quirk plus a walk?** No: the level is two linked dependencies (cock and leave; open the
   gate to reach the stone, shut it to catch it).
6. **Interchangeable roles?** No:
   - Water's lever is over her own water.
   - Fire's plate is over his own lava.
   - Earth alone pushes the stone and alone is heavy.
7. **Bookkeeping?** It is the closest call: the chute door has three keys and gate X two. Each
   key is a person in a place a player can see, and the level reads as "everyone at their post",
   not as a circuit.
8. **Padding?** Every walk is between two steps of the puzzle. 26.5 s; see "Length".
9. **A demanding ending with no retry?** No motor beats. The launch can be retried by stepping
   back on the plate (recovery case 3).
10. **A gem each?** Yes:
    - Earth's is at the end of the shelf, on the far side of the stone.
    - Water's is a hop above the lift's mouth.
    - Fire's is a hop past his pit.
11. **A campaign level's name?** No; checked by `tools/audit.mjs`.
12. **A gate held with a head?** The `?` notes (door C, the mouth door) are answered above. Gate
    X latches.
13. **A rider where only the carrier should go?**
    - Earth on Fire's head in the gale is scripted, and fails.
    - A light player on Earth's head on the lift is scraped off at the one-tile mouth and rides
      back down, which is harmless.
14. **A plate on a one-way ledge?** No: the two pit plates hang under gratings, inside the pits,
    where only their owners can stand.
15. **Too long or abstract?** 26.5 s: a lift, a chute, a lever and two pits.
16. **A wrong idea first?** Yes:
    - send the stone up first
    - Earth up first without cocking
    - switch the lift's gate on and expect Earth to walk in

## Kinship with the campaign

The nearest campaign level is **Weighbridge**, a lift that weighs its passengers and stops for
heavy ones. Here the lift's weighing is only the frame. What players actually do here is load a
stone so that gravity delivers it later, leave before it goes, and launch it from upstairs with
three keys. The gate that let the loader in is shut again to catch it. Weighbridge has the boulder
ride with Earth, and nothing in it is cocked or launched.

Among this repo's 3-player levels the nearest are **Both Ends** (Earth and the stone cover the two
ends of a lift) and **Rockfall** (Earth loads the stone, then beats it to the scale). In both of
those, Earth moves alongside the stone. Here Earth must be gone before the stone moves at all, and
the order of his own departure is the puzzle.
