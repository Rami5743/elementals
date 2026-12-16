# Crossed Lids

**Introduces:** two wells whose lids are wired crosswise: the plate at the bottom of your own well shuts your partner's lid, never yours, so taking turns can never swap two players' banks, and the only thing that holds both lids is a crate floated onto the strip of sludge between the two plates.

Fire + Water, motor off. Fire starts on the left and lives on the right; Water the other way round.

The map: a lava well (left) and a water well (right), each four wide and four deep, each under a lid
(a wide door flush with the floor). Between them stands a one-tile pillar with the crate on top.
Under the pillar the lava and the water meet at a one-tile strip of sludge (the seam), behind a
small gate. Fire's plate is at the seam end of the lava well and shuts the **water** lid; Water's
plate is at the seam end of the water well and shuts the **lava** lid. The seam gate opens only
while both plates are pressed. Each well is entered and left by its owner through a sloped
stairwell under a grating on the owner's home bank, through a one-tile crawl.

## The intended solution

1. Water goes down her stairwell into the water well and stands on her plate: the **lava** lid shuts.
2. Fire walks over the lava lid onto the pillar. (Gem: from the top of the crate, while it is still
   up there, he jumps to the fire gem over the pillar; nothing else is high enough.)
3. Water steps back from under the pillar's edge. Fire pushes the crate off the pillar into her
   well, the only one whose lid is open (his own plate is not pressed).
4. The crate floats beside the seam gate, on Water's plate: it now holds the lava lid shut by itself.
   (Gem: Water climbs onto the floating crate and jumps for the water gem hanging just under her own
   lid, which is possible only until Fire reaches his plate and her lid shuts.)
5. Fire is stranded on the pillar: the water lid is open in front of him, and he cannot drop into
   his own well because the crate holds its lid shut over it. He walks back over the lava lid,
   down his stairwell, along his crawl, onto his own plate. The water lid shuts; with the crate on
   Water's plate and Fire on his, the seam gate opens.
6. Water floats the crate through the gate onto the sludge, as far as she can push it without
   touching the sludge herself. There it lies on both plates: both lids are shut for good.
7. Both climb out of their wells and cross, Fire to the right, Water to the left, passing each other
   on the bridge.

The mirror image works the same way: Fire goes down first, Water walks onto the pillar and knocks
the crate into the lava well, waits there until Fire has floated it onto his plate (which shuts
her lid again under her), walks home and down onto her plate, and Fire floats it onto the seam.
`recovery.mjs` plays it (case C).

## Why each player is needed

- **Water** is the only one who can stand in the water well: her plate is the only thing besides
  the crate that shuts the lava lid, so Fire can only reach the pillar while she is down there; and
  only she can push the crate along the water to the seam.
- **Fire** is the only one who can stand in the lava well: his plate is the only thing that shuts
  the water lid, and the seam gate wants it pressed while the crate goes through.
- Neither can do their own part for themselves: your own plate never shuts your own lid. `check`
  confirms the level cannot be finished with either player idle in their door.

## The insight

Each of you can only build the other's bridge, and you are on opposite sides. Count it out: the
first crossing, done with the partner standing in their own well, leaves both of you on the same
bank, and the second crossing then needs help from the bank you have just left. So no sequence of
taking turns ever swaps you. What swaps you is a third weight on both plates at once, and the only
spot that touches both plates is the sludge seam, where no body can stand. The crate is not a pier
for either well: it is a pier for both, lying half under each lid.

Design requirements (references/difficulty.md), answered:
- **Steps that depend on each other:** pier down, walker across, pier aside, knock, walker back the
  long way, walker down onto his plate, gate opens, float onto the seam, both out, both across.
  Map states: lids open; lava lid shut by a body; lava lid shut by the crate with the walker
  stranded; both lids shut for good.
- **Two mechanisms whose interaction is the puzzle:** the crossed lids and the seam gate. The crate
  that the lids need on the seam can only pass the gate while both plates are pressed, and pressing
  your plate is exactly what shuts the other lid.
- **Interlock:** knocking the crate strands the knocker on the pillar (the lid in front of him stays
  open) and takes his short way home away (the crate now holds his own well's lid shut over it).
  What his own push did is also what lets him back: the lid the crate holds shut is his bridge home.
- **Counter-intuitive step:** the knocker has to go back the way he came and down into his own well,
  away from where the crate is, because the gate in front of the crate answers to his plate.
- **One resource, several claims:** the crate is wanted on Water's plate (holding the lava lid for
  Fire's way back), on the seam (holding both), and under Water's feet for her gem.
- **Order not readable off the map:** nothing shows that the crate must go into the partner's well,
  or that the walker must end up as the second pier.

Length: the recorded solution is 21.6 s, under the 30 s aim. The further phases I tried were (a) a
second crate and the rule that a plated crate roofs the other well, so the first crate must not be
plated until the second is in: but two crates can be pushed as a train into a two-tile seam from
one side, which makes the second well pointless, and a first crate plated too early could never be
taken off again (a soft-lock); (b) the crate starting on a bank and carried to the pillar: from a
bank it can always be dropped straight into its owner's open well, so one player could do the whole
level alone; (c) exits under the lids, so that the lids would have to be opened again at the end:
the crate on the seam can never leave both plates, so that phase could never be reached. None of
those was real puzzle, so the level stays at one idea played through once, with the walker's forced
return as its second phase.

## Likely failures and how players recover

No mistake strands the level. The crawls are one tile high and every well ends in a slope, so a
crate can never be cornered; `recovery.mjs` proves four cases.
- **Taking turns:** Water piers, Fire walks over, then finds the water lid open and nobody to shut
  it. He walks back (the lava lid is still shut while Water stands on her plate) and they think again.
- **Water stays under the pillar when the crate comes down:** it lands on her head. Walking into her
  one-tile crawl scrapes it off into the water on the well side of her (case A).
- **Water steps off her plate while Fire is still on the lava lid:** it opens and he drops into his
  own lava, which is safe; he climbs out up his stairwell (case B).
- **Water pushes the crate at the seam straight away:** the gate is shut until Fire is on his plate;
  she waits.
- **Fire tries to drop from the pillar into his own well:** its lid is shut by the crate; he walks
  round.
- **A crate pushed the wrong way, home along a crawl:** it jams on the slope at the foot of the
  stairwell. Its owner climbs onto it, steps down behind it and pushes it back (case D).
- **Walking into the sludge, or into the other player's well:** death and a restart, as in any level
  with liquids; the level is twenty seconds long, and each bank has a checkpoint for the checkpoint
  mode.

## Shortcuts that were closed

All are scripts in `solution.mjs` (`shortcuts`), and `check` reports each one failing:
- **Fire walks on from the pillar** over the open water lid: he falls into the water.
- **Fire rides out on Water's head:** he can drop from the pillar onto her in her well, but her
  only way out is a one-tile crawl, which scrapes him off into the water.
- **Water floats the crate onto the seam without Fire on his plate:** the seam gate stays shut.
- **Water jumps the open lid** from her bank: four tiles, nobody clears them; she lands in her well.
- Lids and the seam gate cannot be held open with a head: the lids are floors, and nobody can stand
  in the seam gate's doorway (sludge). `check` lists no ? notes.
- Boosting out of a well onto the pillar would need the partner down in your well with you (on your
  head), and they can only get there after they have already crossed.

## Kinship with the campaign

Nearest: **Ice & Flame** ("each of you can only clear the other's way") and **Hot & Cold** (each
wades their own liquid to open someone else's door). There, helping the partner is a one-way favour
done once each. Here the help is a bridge over the partner's well that exists only while you stand
in your own, and the arithmetic of the swap means favours alone can never finish the level: the
crate on the seam is the one move neither campaign level has. **Foundry** and **Box Relay** use a
crate in a pool on a plate; here the crate's job is to lie on two plates at once, on a strip no
body can enter.

The novelty tool flags core tags that share words with Clearance, Linked Rings, Two Wells, Service
Lift, Shoulder Keys, Escapement, Backstop and Doldrums ("each", "only", "plate", "crate", "seam").
Closest in substance is Shoulder Keys (a key hung over the other player's liquid), but there the
key belongs to the player who cannot reach it; here each player stands on their own key, in their
own liquid, and it is the bridge that belongs to the other.
