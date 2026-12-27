# Night Shift — notes

**Introduces:** a hush gate: one gate wired inverted to every key in the level at once, so it opens only in a moment when nothing anywhere is held, and the party has to cross the middle between shifts.

Fire, Water and Earth. Motor challenge off: no timing, no jump wider than one tile, no liquid a walker can reach, no window (every gate stays open for as long as its key is held).

## The machine

Five rooms in a row, from the start room (R0) to the exit room (R4), joined by four gates. Each gate hangs one column past a one-tile dry hole in the floor; every hole drops into a crawl that runs back under the level and up a ramp into the start room.

| gate | between | opens while |
|---|---|---|
| G1 | R0 / R1 | the **lever** in R0 is on (it starts on), or **Water's seat** in R2 is held |
| G2 | R1 / R2 | **Earth's heavy plate** in R1, or **Fire's seat** in R4 |
| hush | R2 / R3 | **nothing** is held: not the lever, not Earth's plate, not either seat |
| G4 | R3 / R4 | Earth's heavy plate in R1, or Fire's seat in R4 |

A seat is a plate in a one-tile pocket under a grating in the floor, over its owner's liquid: water for Water (R2), lava for Fire (R4). Only the owner can drop in (Down) and stand there; everyone else walks over the grating.

## The intended solution

1. Water and Earth walk through G1, which the lever holds open. Fire stays in the start room.
2. Fire throws the lever **off**. G1 shuts with him inside. (The hush still can't open while the lever is on, so it has to go off.)
3. Earth stands on his plate: G2 opens (and G4, far away).
4. Water goes through G2 and sits in her seat: G1 opens again, and Fire walks through G1 and G2 into R2.
5. Water stands up and Earth steps off his plate. Now nothing is held anywhere, and the hush opens: Fire and Water go through it into R3.
6. Earth steps back on his plate (the hush shuts behind them): G4 opens. Fire goes into the exit room and sits in his lava seat. Water follows him through G4 to her exit.
7. Earth steps off. Fire's seat now holds G2 for him, so he walks through to the hush, which Fire's seat keeps shut.
8. Fire stands up: silence again, and Earth goes through the hush. Fire sits down again: G4 opens, and Earth walks home. Fire stands up and walks to his own exit.

Recorded solution: 23.9 s, par 50 s.

## Why each player is needed

- **Water** is the only one who can sit in the water seat, and that seat is the only key to G1 from beyond it. Without it, whoever turned the lever off stays in the start room.
- **Earth** is the only one heavy enough for the plate in R1, the only key that opens G2 and G4 from the near side of the hush. Water's seat is past G2, so she can't even reach it without him.
- **Fire** is the only one who can sit in the lava seat beyond G4, the only key to G4 (and G2) from the far side. He is also, by elimination, the one who throws the lever: Water can't (her own seat is the only way out, and she's the one shut in), and neither can Earth (Water can't get to her seat without his plate).

## The insight

The lever that opened the way in is what keeps the middle gate shut: a lever is a keeper with nobody at it. Then the far gate can only be kept by someone already past it, so Fire has to slip through the hush alone (or with Water) in the first silence, before Earth steps back on, and become the far keeper. His seat shuts the hush again, so he stands up once more to let Earth through the middle, and sits down once more for the last gate. In one sentence: *the middle opens only when nobody is keeping anything, so you cross it between shifts.*

## Likely failures and how players recover

No mistake can kill anybody or strand the level: the abstract model of the wiring (rooms, keys, gates, plus "fall into a hole and walk back to the start") has 280 reachable states, and from every one of them the level can still be finished. `recovery.mjs` plays four mistakes through to a win:

- **Earth stays behind to throw the lever.** He's shut in, and Water can't reach her seat because G2 needs his plate. He throws it on again and comes through, and Fire goes back to throw it instead. (27.6 s)
- **Water stays behind to throw the lever.** Nobody else can open G1 from beyond, so she throws it on again and comes through, and Fire goes back. (27.8 s)
- **Fire walks into the hush's hole** instead of hopping it in the silence. He drops into the crawl, walks back up the ramp, and hops up through the grating into the start room. Water sits down again and Earth steps back on to bring him through, and they make the silence again. (34.1 s)
- **Earth walks into G1's hole** at the start: the crawl brings him back, and the run carries on. (27.7 s)

Other wrong ideas are cheap: leaving the lever on and waiting at the hush (it never opens; someone goes back through G1, which the lever holds open); Fire sitting down and waiting for Earth at the hush (he stands up).

## Shortcuts that were closed

- **Holding a gate on your head.** This is the hole that matters most: a partner under the hush gate while Earth stands on his plate would let everyone through the middle without a silence, and a partner under G1 would let Fire out without Water. Every gate hangs one column past a dry hole, over the floor beyond it. So the only place to stand under a gate is on the far side of the hole, and nobody can be under it behind you: a second body would have to stand over the hole, and it falls in. Water can hold a gate on her head, but Fire, coming from behind, can only fall into the crawl. Proved by three shortcut scripts: G1 (after the lever), the hush (with Earth back on his plate) and G2 (walking and jumping). G4 is built the same way.
- **Sludge would have done this too, and kills.** These are dry holes, and the crawl under them leads back to the start, so a misstep costs a walk.
- **Leaving the lever on.** A shortcut script walks everyone east with the lever on: they wait at the hush forever.
- **Stand-ins.** Nothing in the level can hold a key except the owner: the seats are pockets of their owners' own liquid under gratings, and the plate is heavy (only Earth; there is no stone or crate).
- **Check's warnings.** The six "can jump over door G2 / hush" warnings and the two "can be held open" notes on G2 and G4 are false positives. The check sends a runner at each gate holding Right and Jump for four seconds and flags it if they ever end up past the gate's column. Here the runner falls into the hole and walks on east along the crawl underneath the gate, which leads only back to the start. The shortcut scripts above show that nobody gets past a shut or held gate at floor level.

## Kinship with the campaign

The nearest are **Portcullis** (l56: each plate is far from its gate, somebody has to keep the gate from shutting) and **Relay** (l60: each of you holds a bridge for someone, then runs when they press). Both are chains of doormen: each keeper holds a gate for the next. **Hot & Cold** (t02) has the element-locked keys opening someone else's door. What's new here is the gate in the middle that counts every keeper at once, inverted. Holding is no longer pure help, because every hold anywhere shuts the middle. So the party has to arrange its holds so that, at one moment, nobody holds anything, and someone has to go ahead alone to keep the far side. And the lever that starts on looks like help but is what keeps the middle shut.

## Length

23.9 s, under the 30 s aim. Two further phases were tried with the abstract solver and dropped because neither was real puzzle:

- **A sixth room past R4**, with a second key in it. The best extension (31 moves against 22) replays the same shift change with Water as the late one, and the longer ones (up to 43 moves) send Fire back to the start room and forth again: backtracking, not a new insight.
- **A stone** as a keeper, for a phase where Earth must take it off a plate again. A stone in the first room works, but a stone pushed against a wall at the wrong moment can never go back on its plate, which would soft-lock the level. A stone in Earth's plate room made Water's seat unnecessary.
