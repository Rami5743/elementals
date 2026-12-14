# Change of Hats (`change_of_hats`) — Fire + Air

**Introduces:** the wind treats the crate differently on each of your heads. Fire wearing it sinks
through a 2.7 gale; Air wearing it still flies. So the one crate goes up the wind only on Air and
down it only on Fire, and has to change heads at the top.

Fire + Air, motor challenge off. Solved in 25.9 s (1553 ticks), par 3300 ticks (55 s).

## The map

- **Lower hall** (start, x 9–22). At its east end a bank under a low roof (two tiles), then a
  **lava pocket**: one tile of lava under the **stand** (a grating three tiles over the lava, at
  the foot of a one-wide **chute** from the upper hall), then a one-tile-high lava passage into
  the **updraft** (2.7, always on, x 25).
- **Updraft**: it lifts Fire, Air, and Air in the crate, to a **balcony** nine tiles above the
  upper hall. From the balcony you drop (Fire) or glide (Air) into the hall; nobody gets back up.
  Between the stand and the column there is a two-tall opening at the stand's height, so whoever
  stands on the stand can step into the wind.
- **Upper hall** (floor row 12). The **crate** starts here, on the floor. To the east a one-tile
  **crawl** (crates and bare players fit, a hat does not) runs over a **trapdoor** (a grating at
  x 21, Down drops a player into the lower hall, a crate slides over it) and ends at the **chute**,
  which drops onto the stand. Mid-hall the **shelf** (a grating two tiles up). West of the shelf a
  raised **walkway**, level with the shelf, under a roof two tiles high, ends at the **downwell**.
- **Downwell** (2.7, x 7, wired inverted to the plate below): it lifts anyone bareheaded, and Air
  even in the crate, back up level with the walkway. Fire in the crate sinks through it.
- **Vault** below: the downwell lands on the **plate**. West of it a one-tile **crawl** to Fire's
  exit, whose roof knocks a hat off onto the plate. Above the crawl, a ledge with Air's exit.
- Signs in the upper hall: "In the crate, Fire sinks. Air still flies."

## The intended solution

1. **Fire goes up alone**: across the lava, through the passage, up the updraft, off the balcony.
2. **Fire sends the crate down**: he pushes it east through the crawl, over the trapdoor, into the
   chute. It lands on the stand. He comes back down through the trapdoor.
3. **Air climbs onto Fire** at the bank; Fire walks into the lava under the stand. **Air jumps up
   through the stand** off his head: the crate lands on her head and she lands on the stand.
4. **Air steps into the updraft** with the crate on and rides it up. Fire follows.
5. **Air leaves the crate on the shelf**: up through the grating, then Down through it.
6. **Fire jumps up through the shelf** and comes up wearing the crate, on the walkway.
7. **Fire walks off the walkway into the downwell** and sinks to the vault. He walks into the
   crawl: the roof knocks the crate off onto the plate. The downwell stops.
8. **Air walks into the stilled downwell**, drops onto the crate and hops up to her exit. Fire
   walks on to his.

Gems: Fire's hangs over the upper hall floor (a jump on the way to the shelf). Air's is in the
upper hall's open air, reached by gliding off the balcony instead of dropping.

## Why each player is needed

- **Fire** is the only one who can stand in the lava under the stand, so he is Air's ladder to the
  crate. He is the only one the wind will not lift in the crate, so he is the only way it gets
  down to the plate. And he is the one who can go up alone at the start to send it down.
- **Air** is the only one the wind lifts in the crate, so she is the only way it gets up. Without
  her the crate can reach the stand and no further.
- `check` confirms that neither can finish while the other waits in their door.

## The insight

The kit's own rule says nobody wearing a crate is lifted by a draught. It is only true for Fire.
The crate has to ride up on Air and down on Fire, and those are the only two ways it ever moves
between the halls. Everything else follows from that. It goes on a head only from a grating, and
the only grating a loose crate can reach is the stand at the bottom of the chute. So the crate,
which starts exactly where it is needed, first has to be sent down, away from the job.

## Likely failures and how players recover

- **Fire puts the crate on (from the shelf) expecting to fly it somewhere**: he can only go down
  the downwell with it, which is right. Fire can never put it on in the lower hall: the stand is
  three tiles up, higher than he jumps.
- **Air tries to take the crate down the downwell**: the wind holds her up level with the walkway.
  She walks back out and leaves it on the shelf (recovery case 3).
- **Air walks off with the crate on**: the crawl roof knocks it off onto the hall floor. Push it
  back down the chute and fly it up again (case 2). A crate knocked off the shelf is the same.
- **Both go up before the crate is on the stand**: Air rides up bare off the empty stand. Push the
  crate down the chute, come back through the trapdoor, and do it the right way round (case 1).
- **Air walks into the lava**: she dies, as Air does in lava anywhere. It can only happen in the
  lower hall, in the first third of the level. A checkpoint stands in the lower hall for
  checkpoint mode.
- Nothing is consumed. There are no doors, nothing latches, the updraft always blows, the crate
  always comes back to the stand by the chute, and the trapdoor always takes a bare player back
  down. `recovery.mjs` plays three mistakes and wins after each.

## Shortcuts that were closed

- **Air takes the crate off the stand without Fire** (jumping from the bank): the bank's roof is
  two tiles high, which kills her jump before she is under the stand. She falls into the lava.
  The column can't be used either: it is walled off from under the stand, and the opening to the
  stand is above it, so arriving there puts you on top of the crate, not under it. Shortcut 1.
- **Push the crate into the downwell so it stills it by itself**: the downwell's mouth is at the
  end of the raised walkway. A crate on the floor cannot climb onto it and stops against its foot.
  Shortcut 2.
- **Air rides down on the crate on Fire's head**: the walkway's roof is two tiles high. Fire in
  the crate fits under it; Air on top of the crate is scraped off. Shortcut 3.
- **Air wears the crate down the downwell herself**: the wind lifts her, crate and all.
  Shortcut 4.
- **Fire goes up or down with the crate some other way**: hatted, he cannot enter the crawl (to
  the chute or the trapdoor). He can't reach the balcony (nine tiles above the hall, beyond even
  a boost). Bare, he can't sink in the downwell.
- **Gates held open with a head**: there are no doors.
- `check`'s "can jump over door" and "? held open" notes: none (no doors).

## Kinship with the campaign

The nearest campaign level is **Hod Carrier** ("A crate has to cross a gorge. Crates can't fly.
Air can, with one on its head"): there Air carries a crate across. Here what matters is who the
*wind* will carry with the crate. The crate has to make two vertical trips through the same kind
of wind, and each needs a different head. In this repo, **Pantograph** shares the handoff (drop
through a grating, partner jumps up under it), and **Top Hat** the hat that holds its wearer in
the wind. Neither has the asymmetry this level is built on: Fire and Air in the same gale, in the
same crate, going opposite ways. `novelty.mjs`'s core-tag warnings name Wind Cap, Top Hat, Heavy
Hat and Curtain Call for shared words (crate, wind, goes, fire). None of them sends one object up
and down a wind on two different heads.

## Length

Solved in 25.9 s. The phase beyond the bare core is the first one: the crate starts in the upper
hall, where it is needed, and has to be sent down the chute before it can be flown up. A further
phase I tried was a sealed loft above the upper hall, holding the crate, with its own gale, so
that Fire would first have to wear the crate down out of the loft. It was not real puzzle. It
repeats the final descent (Fire sinking in the hat) as an errand, a step before it is the
answer. It also strands Air in the loft unless she has a bodies-only way down, which adds walking
and no decision. I left it out rather than pad.

## Review checklist

1. Campaign idea: no. Hod Carrier flies a crate across; here the point is that the wind lifts the
   crate on one head and not the other (above).
2. One barrier per element: no element barriers at all.
3. Order forced: the crate can only reach a head at the stand, only Air can be lifted with it,
   only Fire can sink with it, and only the crate on the plate lets Air down. Every carrier is
   sized to its load: the walkway roof scrapes a rider off Fire's hat.
4. Rule nobody can see: Fire sinking in a hat is the documented rule. Air flying in one
   contradicts the docs, so it is taught by the sign in the upper hall and shown the first time
   Air steps into the updraft from the stand.
5. Quirk as the whole level: the asymmetry sets up a three-stage route (send down, fly up, change
   heads, sink down to still the well), not a single trick.
6. Roles interchangeable: no. Swap them and nothing works (only Fire stands in lava and sinks in
   the hat, only Air flies in it).
7. Bookkeeping: no wiring to trace. One plate, one inverted fan.
8. Padding: travel is short. The long fall from the balcony is the one-way part of the up-route.
9. Demanding ending: none, and motor off throughout.
10. Every player has a gem: yes.
11. Campaign name: none (`audit.mjs --fast` passes).
12. Gate held with a head: no gates.
13. Rider on a carrier: Air on Fire under the stand is the intended ladder. A rider on Fire's hat
    is scraped off by the walkway roof.
14. Plate on a one-way ledge: the plate is on rock.
15. Too long or abstract: 26 s, and one physical idea.
16. Nothing but the solution: Fire flying the crate, Air sinking it, and pushing the crate straight
    at the downwell are each tried first by somebody, and each fails visibly.
