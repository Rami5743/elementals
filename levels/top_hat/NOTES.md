# Top Hat

**Introduces:** the crate worn as a hat grounds its wearer in the wind. Measured, Fire and Water
climb a strength-2 updraft bareheaded and do not rise at all wearing the crate (not even at 2.7), so
a windwell is a lift for the bareheaded, a floor only the wearer can stand on, and, walked into from
the top in the hat, the way down.

Fire + Water, motor off: nothing has to be timed and nothing can be missed by a hair.

## The layout

- **West hall** (start). Its only way on is the **windwell** (five wide, strength 2) up to the gallery.
- **Gallery** across the top. At its west end, behind Water's door `dw`, is her exit; next to it a
  small **pool** in the floor with a one-tile **grating** over it, and on the grating the **crate**
  (the hat), between two rock posts so nobody can knock it off; there is headroom above to hop out
  of the notch wearing it.
  East of the well the **gallery plate** `pu`; then the **chimney** (a second updraft, from the east
  hall); at the far east end a **drop hole** into the east hall.
- **The well floor** is rock with a two-wide grating in it, behind a post on its west side, and on
  that grating the **well plate** `pg`, which holds `dw` open. Bareheaded, nobody can stand
  there: the wind takes them.
- **Fire's exit** is in a niche at the foot of the well, opening only onto the well floor.
- Under the well-floor grating a **cell**, and from it a one-tile-high **crawlway** east, shut by the
  door `dp` (held by the gallery plate), to a hole in the floor of the **east hall**.

## The intended solution

1. Both ride the well up bareheaded. Fire steps off east onto the gallery plate `pu` (the crawlway
   door opens) and stays.
2. Water goes west into her pool and jumps up under the grating: she is wearing the crate.
3. Water hops out of the notch and walks back into the well wearing it. The wind cannot hold her:
   she falls the whole shaft, lands on the post and steps down onto the grating, the one place
   nobody else can stand.
4. On the middle grating (the well plate) she presses Down: she drops into the cell and **the crate
   stays behind on the plate**. Her door upstairs opens.
5. She crawls east through the crawlway (Fire is holding its door), climbs into the east hall and
   rides the chimney up bareheaded. She fetches her gem at the east end of the gallery.
6. **The swap.** Fire leaves the gallery plate and Water takes it. Fire goes down the drop hole into
   the east hall, down the hole into the crawlway (Water holds its door), takes his gem, and from
   the cell jumps up under the crate: he is wearing it, standing on the well floor, on the plate.
7. **Fire stays on the plate.** With him standing there in the hat, Water's door is open: she
   walks west over the top of the well and home.
8. Fire walks off the plate into his niche at the foot of the well, wearing the hat. Only a
   hat-wearer can stand there, so only now can he go home.

Solved in 33.2 s; par 120 s.

## Why each player is needed

- **Water** is the only one who can put the hat on: the stand is over her pool. She is also the
  one who holds the crawlway door the second time, because Fire has to be in it.
- **Fire** holds the crawlway door the first time (Water cannot get out of the cell otherwise),
  fetches the hat back from under the plate, and holds the plate *in* it while Water walks home.
- Fire's door can only be entered in the hat, and the hat can only reach him from under the well
  floor, through the crawlway, whose door only the gallery plate opens: so he cannot do it alone.
  Water's door is held only by the crate or its wearer on the well floor: she cannot do it alone.

## The insight

The wind is a lift for everybody except whoever is wearing the crate, and the crate is the only
thing that can stand on the floor of the well. The same crate has two claims: it must lie on the
well plate while Water is still out (her door), and it must be on Fire's head at the end (his door).
They are reconciled only by Fire *wearing* it on the plate while Water goes home, which means the
crate has to be given away (dropped through the floor) before it can be passed on, and Fire has to
go the long way round, underneath, to fetch it.

The counter-intuitive steps: the hat that keeps you on the ground is what takes you *down* the
well; Water has to give up the hat the moment she has it in place; and Fire, standing a step from
his own door in the hat, has to wait on the plate instead of walking in.

## Likely failures and how players recover

- **Water goes home as soon as the crate is on the plate** (her door is open by then). Fire is
  then alone: nobody holds the crawlway door, he can never get under the crate, and he can never
  enter his niche. Recovery: Water walks back out of her exit (nothing closes behind her) and holds
  the gallery plate. It costs the walk back.
- **Fire walks into his niche bareheaded.** The wind lifts him up the well before he gets there and
  sets him down in the gallery. Costs a few seconds.
- **Water drops the hat while nobody holds the gallery plate.** She is shut in the cell and
  crawlway. Recovery: she jumps up under the crate from the cell (it goes straight back on her
  head) and stands on the well floor until Fire is on the plate. Nothing is lost.
- **Fire walks off the plate with the hat before Water is home.** Her door shuts. Recovery: he steps
  back onto the plate; he can, because he is wearing it.
- **Water walks into the well bareheaded hoping to drop.** The wind takes her back up. Without the
  hat the well only goes one way.

Nothing in the level can be lost: the crate can only ever lie on one of the two gratings or be on
somebody's head, and both gratings can be got under again. It cannot be knocked off either: on the
pool stand it sits between two rock posts (probed: jumping at it from either side moves it 0 px),
and on the well floor a bareheaded player can only come at it from the west, where the post is,
while nobody but a hat-wearer can stand east of it.

## Shortcuts that were closed

All four are scripted in `solution.mjs` and fail in `check`:

- **Fire walks into his niche bareheaded** — the wind lifts him up the well; he ends in the east hall.
- **Fire takes the hat from Water's stand**, jumping in from beside the pool — he dies in the pool.
- **Water leaves the hat on the plate with nobody on the gallery plate** — she is stuck at the
  crawlway door (x 21).
- **Water goes home while the crate holds her door** — Fire can never get past the crawlway door
  to reach the crate.

`check` warns that `dp` "can be jumped from the left": the crawlway is one tile high and nobody can
jump in it. The only way up from the cell is through the grating, into the well, which is the
intended route and does not pass the door.

Also checked by hand: the hall floor at the foot of the well is rock except the middle grating, so
nobody bareheaded can drop into the cell from above; the cell is one tile high, so nobody can jump
from it except straight up under the crate; and the well top is open to the whole gallery, so a
player who misjudges a crossing is always set down on the gallery, never stranded in the wind.

## Kinship with the campaign and this repo

The nearest level here is **Pantograph** (`pantograph`), the crate worn as a hat that changes heads
through gratings. Top Hat keeps the hat's on/off rule but its puzzle is the wind: the hat is weight
the wind cannot lift, so it decides where a player can stand and which way the well runs. Among the
campaign's 2-player levels the nearest by ingredients is **Box Relay**; nothing in the campaign puts
a wind and a worn crate together.
