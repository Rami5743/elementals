# Round Robin

**Introduces:** a ring of seats in which every cell's door is held by the next seat, so sitting down frees the one behind you and standing up locks them in (`ring-of-seats-each-holds-the-last-ones-door`).

Four one-seat cells hang under the top hall, each entered by dropping through a grate, each six tiles deep (nobody climbs out) and each left only by a door on its right that drops down a chute to the hall with the exits. Each seat is somebody's own: Water's sits on water, Fire's on lava, Air's on void mist with a turbine in it, and Earth's is a heavy plate. The doors are wired round a ring that does not follow the map (left to right the cells are Water, Fire, Air, Earth):

| cell | its door is held by |
|---|---|
| Fire (x 15) | Earth's heavy seat (x 29) |
| Earth (x 29) | Water's seat (x 8) |
| Water (x 8) | Air's turbine (x 22), which runs on for 1500 ticks after Air lets go |
| Air (x 22) | Fire's seat (x 15) |

A gale at the left end of the hall carries Fire, Water and Air back up to the top; Earth never comes back up (a sign says so).

The party starts in the wrong places: **Fire is sitting in Earth's seat**, Earth is waiting on top, and Water and Air are down in the hall.

## The intended solution

1. **Water** rides the gale up and drops into her seat. That holds Earth's door, so:
2. **Fire** can stand up out of Earth's seat and fall to the hall.
3. **Earth** walks along the top and drops into his own seat (it is now empty). His weight holds Fire's door.
4. **Air** rides the gale up and drops into her seat, spinning the turbine (which holds Water's door).
5. **Fire** rides the gale up again and drops into his own seat, which holds Air's door. The ring is now full and every door is open.
6. Now the ring has to be emptied, and every departure shuts the door of the cell *behind* it in the ring. The only seat that keeps holding after its owner leaves is Air's turbine, so **Air leaves first** (her door is held by Fire).
7. **Fire** leaves next (held by Earth). Air is already out, so the door his seat held does not matter any more.
8. **Earth** leaves (held by Water). Fire is out.
9. **Water** leaves last, through the door that Air's turbine is still holding on its run-down.

Steps 1 to 5 fill the ring, steps 6 to 9 empty it: about 34 s scripted, par 100 s.

## Why each player is needed

- **Water** is the only one who can sit on water, and her seat is the only key to Earth's door, which Fire needs at the start and Earth needs at the end.
- **Fire** is the only one who can sit on lava, and his seat is the only key to Air's door.
- **Earth** is the only body heavy enough for his seat, the only key to Fire's door. Without Earth, Fire is shut in his own cell for good.
- **Air** is the only one who spins the turbine, the only key to Water's door, and the only key in the ring that goes on holding after its holder has left, without which the last one in the ring can never get out.

`check` confirms that the level cannot be finished with any one of the four idling at their exit.

## The insight

A ring of mutual keys can be filled one seat at a time but can never be emptied by people alone: whoever stands up first locks in the one behind them. It empties only from the one seat whose key outlasts its holder (Air's turbine), and then strictly forward round the ring. Filling it has the same shape: nobody can stand up until the seat ahead of them is taken, so Fire, sitting in the wrong seat, has to wait for Water.

**Interlock:** every departure costs something: standing up shuts the door of the cell behind you in the ring. Fire leaving Earth's seat early is impossible, and Fire leaving his own seat before Air has gone strands Air, so the move that looks finished (the player nearest the exits walks home) is the one that locks somebody in.

**Counter-intuitive step:** the player whose key holds a door after she is gone (Air) has to leave *first*, although the turbine looks like the thing someone should stay with; and Water, whose cell is nearest the start, is the very last one home.

## Likely failures and how players recover

- **Fire tries to get out of Earth's seat straight away.** The door does not open (scripted as a shortcut). Recovery: Water sits down first.
- **Emptying the ring in the wrong order** (say Fire, nearest the exits, leaves first). Air's door shuts with Air inside. Recovery: Fire rides the gale back up and sits down again, which opens Air's door; it costs a lap. The same holds for Water or Air leaving out of turn: both can ride the gale back and sit down again.
- **Air leaves first but the others dawdle.** The turbine holds Water's door for 25 s after Air lets go, which is far longer than the three walks take; if it runs out, Air rides the gale back up and spins it again.
- **Earth stands up too early** (before Fire is out of his cell) strands Fire for good, because only Earth can hold Fire's door and Earth can never come back up. That is the one mistake that costs the level, and the sign in the top hall ("Earth never comes back up.") is there to warn of it. Earth stepping into the wrong cell dies, which restarts the level.

## Shortcuts that were closed

- **Climbing back into a cell from the hall:** the chutes are five tiles deep below the doorway and the doorway is behind the door anyway, so getting in from below would need a door that is already open; nothing is gained.
- **Coming down without a cell:** the only other way between the floors is the gale, which lifts Fire, Water and Air and so only goes up for them. Earth can drop down it only by climbing a stack of two partners onto the four-tile ledge, and that only throws away the one key Fire's door needs.
- **Sitting in somebody else's seat:** three seats are liquids that kill everyone but their owner; Earth's seat can be sat in by anyone, but only Earth's weight presses it.
- **Head-stacks:** every cell takes one body, so nobody can be lifted out of a seat.
- Scripted in `shortcuts`: Fire walking out of Earth's seat before Water sits (fails: Earth's door never opens), and the ring emptied from Fire instead of Air (fails: Air waits for a door that never opens).

## Kinship with the campaign

The nearest campaign level is **Interlock**, where each player's progress is unlocked by another's position. There the dependencies form a chain that is worked through once; here they close into a ring, so the problem is the opposite one: not how to get everybody in, but how to get the last one out, which only a key that outlasts its holder solves. Among this repo's levels, Home Plate Circuit wires homes to each other's plates for the way *in*; Round Robin is about the way *out*, where standing up is what costs.

I set out to invent an idea and did: the vocabulary had no ring of mutually held seats, and `tools/novelty.mjs` reports it as invented.
