# Swing Vote

**Introduces:** a rope where the light player has to go up first, as the heavy one's passenger,
to throw down the crate that, with her own half on top, is the only thing that can send him up.

Fire + Air, motor OFF. Nothing is timed; every door that matters stays open for as long as
somebody stands on its key.

## The map

- **The rope.** Pan **A** (two tiles wide, on the left) runs from **the deck** down eight tiles to
  a stop two tiles above **the low landing**. Pan **B** (one tile wide, on the right) runs from the
  deck up four tiles to **the cage**. B hangs from a 2:1 snatch block and has a weight of 1 of its
  own. What each side pulls with:

  | on A | pulls | on B | pulls |
  |---|---|---|---|
  | nothing | 0 | nothing (its own weight, halved) | 0.5 |
  | Air | 0.5 | Air | 0.75 |
  | Fire, or the crate | 1 | Fire | 1 |
  | the crate and Air | 1.5 | | |

  So an empty rope always brings B back to the deck; Fire on A lifts Air on B; the crate on A
  only **ties** with Fire on B (nothing moves); the crate with Air beside it lifts Fire.
- **The cage**, four tiles over the deck, is reached only by riding B. It holds the crate at the
  start, Fire's door, a **torch** and the **key**: a plate over B's raised stop. A hole in its floor
  drops onto the deck. Both openings into the cage (B's shaft and the hole) sit in cells walled by
  one-tile crawls, so nobody can ever stand on a partner's head under them.
- **The wicket**, a door between the deck and A, is open only while someone stands on B at the deck
  (a plate over B's lower stop).
- **Air's gate**, beside A's lower stop, opens only while the torch is lit **and** something stands
  on the key. Behind it, Air's door.
- **The service lift** (two wide, always looping) joins the low landing to the deck at the right.

## The intended solution

1. Air steps onto B. That opens the wicket.
2. Fire walks through it onto A. He outweighs Air (1 against 0.75): A sinks to the low landing, B
   carries Air up into the cage.
3. Air steps off B and pushes the crate along the cage floor and down the hole. It lands on the
   deck in the walled cell under the hole.
4. Air steps back onto B. Fire steps off A at the low landing. Air's half and B's own weight
   outweigh the empty A: B brings Air back down to the deck, and A comes back up empty.
5. Fire rides the service lift up to the deck. Air pushes the crate out of its cell and along the
   deck to the shut wicket, and gets off B so Fire can stand on it.
6. Fire steps onto B. The wicket opens. Air pushes the crate onto A's far half. Crate against
   Fire is a tie, and nothing moves.
7. Air jumps over the crate onto A's near half. Her half is the casting vote: 1.5 against 1. A sinks
   to the low landing with Air and the crate; B carries Fire up into the cage and onto the key.
8. Fire steps off B to light the torch, and back onto the key. Air's gate opens.
9. Air steps off A through her gate. The crate alone still ties with Fire, so he stays up on the key
   and the gate stays open behind her.
10. Fire walks into his door in the cage.

The recorded solution takes 21.8 s; par is 45 s.

## Why each player is needed

- **Air** is the only player light enough for Fire to lift, and the only one who can get into the
  cage before Fire can. On the rope she weighs half, and that half is what tips the crate's tie
  with Fire. Her door is at the bottom of the rope, so she has to ride down to cast the vote.
- **Fire** is the only weight that sends Air up, the only one who can light the torch, and the
  body the key needs at the top. His door is in the cage, which only B reaches, and only crate and
  Air together lift him on it.

## The insight

The weights say Fire is the anchor and Air the passenger, so the obvious plan sends Fire up with
the crate as counterweight, and that is the one thing the rope will never do: the crate alone is an
exact tie. The crate has to be fetched first, from the room that only the rope reaches, and the only
one who can go and fetch it is the light one. So **Air rides up first, on Fire's weight, to throw
down the makeweight that will later send Fire up**; then she rides it down and adds her half on top
of it. And because what she leaves behind is a tie, she can walk out from under her own vote while
Fire stays up holding her gate.

## Likely failures and how players recover

`recovery.mjs` plays each of these and wins with nobody dead (`node levels/swing_vote/recovery.mjs`).

- **Fire walks to A first.** The wicket is shut until somebody stands on B. He waits; Air steps on.
- **Fire steps off A before Air has thrown the crate.** B goes home empty. Air throws the crate
  anyway and drops down B's open shaft to the deck: nothing is lost, the rope is already reset.
- **Fire goes into his door before Air is through.** The key is empty and the gate shuts in her
  face. B is still up (crate and Air outweigh its empty side), so Fire steps back onto it and the
  gate opens again.
- **Air stops at the very edge of B.** She rides up all the same.
- **Air jumps down the hole after the crate** and lands on it in its walled cell. From the crate's
  top she can just jump back up into the cage (from the bare deck nobody can), and carries on.
- **Trying to lift Fire with the crate alone** (the plan the weights suggest) does nothing: a tie.
  Trying to lift him with Air alone does nothing either. Both cost only the walk.
- **Pushing the crate onto A before Fire is on B** cannot happen: the wicket is shut until somebody
  stands on B. If a player holds the wicket open with their head to force it, A sinks with the crate
  to the low landing, and the two-wide service lift carries it, with a player beside it, back up.

The rope cannot be stranded: whenever B is left empty its own weight brings it back to the deck.
There are no liquids and no drop that hurts.

## Shortcuts that were closed

Each of these is a script in `shortcuts` in `solution.mjs`, and `check` reports it failing:

- **Air climbs onto Fire's head on B and jumps into the cage**, skipping her ride: B is one tile
  wide between one-tile crawls, so she can never get onto his head there ("air is not on fire").
  This also rules out a thrown jump (a rider leaping off a jumping partner), which would otherwise
  clear four tiles easily.
- **Fire climbs onto Air's head on B** to reach the cage and throw the crate himself: same walls.
- **Air jumps straight up B's shaft into the cage**: her feet stop 8 px short of the cage floor.
- **The crate alone lifts Fire**, without Air on A: a tie, and Fire waits for ever.

Other holes considered:

- The hole in the cage floor ends in a walled cell too, so nobody stacks under it; standing on the
  crate there (only after the crate has been thrown) puts Air back in the cage, which is harmless.
- The two `?` notes. The **wicket** can be held open with a head; that skips nothing, it only
  lets someone onto A without a partner on B, and at worst sends the crate down to the low landing
  (recoverable, above). **Air's gate** can be held open too; it leads only to Air's own door, and it
  opens only at the very end, when Fire is already in the key.

## Kinship with the campaign

The nearest campaign level for two players is **Ferryman** (a one-seat carrier, with the crate
starting on the wrong side). There, the carrier crosses while switches are held. Here there is no
switch to hold: the carrier is a rope, the two players are each other's counterweight in turn, and
the crate's position at the top inverts the order the weights suggest. No campaign two-player level
uses a rope at all. In this repo, *Sash Weights* and *Hard Hat* share words with the core tag,
not the action: Sash Weights catches a crate on a grating when one of two riders steps off; Hard
Hat has the light player wear a stone to call a lift down. Here the light player rides up first to
fetch a counterweight, and her half then tips a tie.

## Length

The solution runs 21.8 s, under 30. The core is the final vote: 3 steps. The phase beyond it, the
light one riding up on the heavy one's weight to throw the crate down, was planned from the start
and makes the rope run three times with the roles swapping. A further phase was tried: the first
draft fenced the crate into B's pocket on the deck, so that Fire and Air both had to ride A down to
send it up before Air could fetch it. It failed as puzzle: to push the crate off the raised pan
Air has to stand on that pan, and her half plus the crate then outweighs Fire, so the push itself
undid the ride. Keeping it would have needed a timed shove, which motor OFF forbids. The only other
lengthening on offer was more lift rides and walking, which the review checklist calls padding.

## Review checklist

1. *A campaign level's idea?* No campaign two-player level has a rope; the action (go up as the
   passenger to fetch your partner's counterweight, then tip it with your own half) is new.
2. *One barrier per element?* None. The torch is Fire's only element task, at the last beat.
3. *Order forced?* Yes. Air must be in the cage before Fire can be (only Fire lifts her, only crate
   and Air lift him), the crate is in the cage, and the wicket forces Fire onto B before the crate
   onto A. Air must leave before Fire goes home (the key).
4. *Invisible rule?* The weights are the rule. The hints state them in a line each, and the
   wicket teaches the coupling: it opens only while B is ridden.
5. *A quirk as the whole level?* No: it is arithmetic on a visible rope.
6. *Interchangeable roles?* No. Swap them and nothing works: Air cannot lift Fire, Fire cannot be
   lifted by the crate alone, and only Fire lights the torch.
7. *Bookkeeping?* Three doors, each with one visible reason.
8. *Padding?* The lift ride (once) is the only travel; every rope ride is a step.
9. *Demanding ending without retry?* No timing anywhere; the key can be stepped on again.
10. *A gem each?* Fire's over the low landing, Air's over A on the deck.
11. *A campaign name?* "Swing Vote" is not one (`tools/audit.mjs --fast`).
12. *Gate held with a head?* Answered above: holding either skips nothing.
13. *Rider goes where only the carrier should?* B's crawls leave no room for a rider on B; A has
    no ceiling worth reaching.
14. *Plate on a one-way ledge?* The seat plate hangs over B's lower stop, which is a one-way tile
    while B is away; pressing it from below would need someone under the deck, where there is rock.
15. *Too long or abstract?* 22 s. The snatch block is invisible in play; what players see is that
   the right-hand platform is heavier than it looks, which the first ride shows.
16. *Nothing to do but the solution?* The wrong plans (crate alone, Fire first, Air out early)
   are each natural and each visibly fail.
