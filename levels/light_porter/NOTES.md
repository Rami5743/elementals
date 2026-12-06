# Light Porter

**Introduces:** a stone that changes heads at each shore. Only Earth can push it, nobody can carry
it except as a hat (a stone lying on a grating goes onto the head of whoever jumps up under it), and
each shore has exactly one carrier: Air over the void mist, Water over the water. Earth is the only
one who can move the stone from where one carrier leaves it to where the next picks it up, so he has
to be on both shores, and that decides the order of every ferry in the level.

Earth + Water + Air. Motor challenge off: no timers a player has to race (the one turbine keeps its
gate open for as long as Air stands on it, and ten seconds after), no jump wider than a hop, every
landing three tiles wide or a partner's head.

## The map

- **The start shelf** (x 1–11). The stone, Air's exit (x 1), and two gratings at x 10–11 over a
  pocket whose floor is void mist: only Air can stand down there. The shelf roof is two tiles high,
  so nobody can hop over the stone: Earth is always behind it, and it can only go right, where it
  stops on the grating against the step up into the mist road.
- **The mist road** (x 12–21). Two tiles high, six tiles of void mist: only Air walks it, and it
  is high enough for Air with one thing on her head (a partner or the stone) and too low for anyone
  to jump or glide it. A three-tile nook at its mouth (x 11–13) is where partners climb onto Air.
- **The landing** (x 19–23). A grating at x 21 over Air's cell (where she drops the stone, or the
  one-tile slot at x 22 scrapes it off her head onto the same grating), a ladder of gratings at x 20
  out of the cell, the **winch** (a turbine in the cell, 10 s after Air leaves it) that opens the
  **sluice**, and past the one-tile slot a second grating at x 23 over a pocket of water: only
  Water can stand there. A crawl joins Air's cell to the pocket, so Water can always get in.
- **The water road** (x 25–31). The sluice (three tiles high, at x 25), then six tiles of water
  under a two-tile roof: only Water wades it, carrying one thing on her head.
- **The far shore** (x 32–38). The **key**: a heavy plate over a grating at x 32, with a cell
  under it and a ladder out. It opens the **gate** (x 36) in front of Water's and Earth's exits
  (x 37, x 38). Three tiles of headroom over the key, so anyone can hop the stone once it is there.

## The intended solution

1. **Air ferries Water** over the mist. Water gets off on the landing, walks through the slot and
   drops through the water grating into her pocket.
2. **Air drops into the mist pocket** at the start, and **Earth pushes the stone** along the shelf
   onto the grating over her. **Air jumps up under it** and wears it.
3. **Air carries the stone** over the mist and leaves it on the grating over her cell (dropping
   through it, or walking into the slot, which scrapes it off there). She climbs out of her cell
   and goes back over the mist bareheaded (taking her gem on the way).
4. **Air ferries Earth**, who climbs onto her in the nook. On the landing **Earth pushes the stone**
   through the slot onto the water grating, over Water.
5. **Water jumps up under it** and wears it. **Air goes down into her cell and stands on the
   winch**: the sluice opens.
6. **Water wades the stone** over the water and drops through the key grating: the stone stays on
   the key, the gate opens. She climbs out, hops the stone and wades back bareheaded (her gem).
7. **Earth climbs onto Water** and she wades him over; he steps off, hops the stone and walks
   through the gate. Water follows to her exit. **Air** leaves the winch and walks home over the mist
   to the start shelf, where the ferry began.

The recorded solution takes 30.2 s.

## Why each player is needed

- **Earth** is the only one who can push the stone, and it has to be pushed twice: onto the mist
  grating at the start and onto the water grating on the landing. Neither carrier can do it, and
  the stone cannot be carried from one grating to the other (the slot scrapes any hat off).
- **Air** is the only one who can stand in the mist pocket to put the stone on, and the only one who
  can walk the mist road, so she carries the stone and both partners over it. Her cell is also
  where the winch is, so she keeps the sluice open for the water crossings.
- **Water** is the only one who can stand in the water pocket to put the stone on, and the only one
  who can wade the water road, so she carries the stone to the key and then Earth to the gate.
  The gate guards her exit too, so she needs the stone as much as Earth does.

## The insight

The heaviest player cannot carry the stone, and the lightest one can. The obvious first move, Air
carrying Earth over the mist, is exactly wrong: Earth has to stay behind to load the stone onto Air,
and he has to be over there to load it onto Water, so the stone goes first and Earth follows it.
The second thing to see is that the carriers come back bareheaded each time to fetch a body: Air
crosses the mist five times and Water the water three.

## Likely failures and how players recover

- **Air carries Earth first.** Nobody is left to push the stone. Air carries him back (the mist road
  works both ways) and they start again in the right order; it costs a crossing each way.
- **Water waits on the start shelf** for the stone to come to her. It never can: the water pocket is
  on the landing. Air comes back for her at any time; if the stone is already on the water grating,
  Water drops through the ladder into Air's cell and takes the crawl to her pocket.
- **Earth pushes the stone onto the mist grating before Air is under it.** The pocket has two
  gratings; Air drops through the free one and walks under the stone.
- **Air tries to carry the stone all the way to the water grating.** The slot is one tile high and
  scrapes the stone off onto the grating over her cell, which is where it has to go anyway.
- **Water sets off over the water before the sluice is open**, or comes back after Air has left the
  winch: she waits; Air goes back down into her cell and the sluice opens again.
- **Earth walks into the mist or the water.** Visible liquid; it is the one way to die here.

## Shortcuts that were closed

- **Air carries the stone past the landing to the water grating, so Earth need not come.** The slot
  at x 22 is one tile high: the stone is scraped off onto the grating over Air's cell. Scripted:
  `Air walks the stone on to the water grating herself` fails, with the stone at x 21.
- **Water (or Earth) jumps the mist.** Six tiles under a two-tile roof. Scripted: `Water jumps the
  mist under its low roof` fails (Water dies in the mist). The water is six tiles under the same
  roof for Earth and Air.
- **No stone at all: Earth stands on the key and somebody holds the gate open with their head.**
  This is the kit's `?` note on the gate. The gate's only key is on the far shore, so the one who
  holds the gate is already past it and in front of Earth, and Earth's exit is the farthest one in a
  two-tile corridor where nobody passes anybody: whoever held the gate stands between Earth and his
  door. Scripted: `no stone: Earth stands on the key and Water holds the gate with her head` fails
  (Earth cannot reach x 38). Air cannot get to the far shore at all.
- **Holding the sluice open with a head** (the kit's other `?` note). It skips nothing: the sluice
  has no input but the winch, so Air must still go down and turn it before anyone passes, and a
  body standing in the sluice only saves Air standing on the winch a little longer. The stone, both
  ferries and both pushes are still needed.
- **The key is a plate on a grating, so a head from below presses it.** It has to be on a grating:
  that is how Water leaves the stone on it. Earth could drop into the cell under it and press it
  with his head for an instant, but the gate it opens shuts as soon as he comes down, and getting
  him through it runs into the same exit order as the held gate above.
- **The stone taken off its first grating by someone else.** Anyone can drop into Air's cell and
  jump up under the grating at x 21, but the stone then goes nowhere: the slot and the crawl to the
  water pocket are both one tile high and scrape it off.
- **Earth carries the stone as a hat.** He cannot get under either grating: one pocket is mist, the
  other water.
- **The stone floated over the water.** It never reaches the water: it stops on the water grating
  against the step at x 24, and only a hat gets over that step.
- **Riding beside the cargo.** Every carrier seats one: a partner or the stone, never both, and the
  roofs are too low for a stack of three.

## Kinship with the campaign

The nearest campaign levels are **Two High**, where Air brings a crate through on its head, and
**Ferry**, where a boulder carries one player through a tunnel. Here the stone is never a vehicle
and never a single hat: it has to change heads at each shore, and the pusher has to be on both
shores to hand it over. The puzzle is the order of the ferries, and the obvious order is wrong.

The novelty check flags the core tag as close to Rockfall ("earth loads the stone then beats it to
the scale"), Last Aboard and Headlong, by shared words (earth, stone, loads, after). The ideas
differ: in Rockfall Earth races a rolling stone, here nothing moves fast and the point is that Earth
has to be ferried after the stone, because he is needed again on the other shore.
