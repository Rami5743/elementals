# Linked Rings — notes

**Introduces:** the Chinese rings puzzle (baguenaudier) as a lock. Four levers, and each one can be
reached only while the lever before it is ON and every lever before that is OFF. Lever 1 is always
in reach, and lever 4 opens the way home, so the only route is the Gray-code sequence
**1, 2, 1, 3, 1, 2, 1, 4**: eight throws, and lever 1 alone is thrown four times, twice back off.

Group: Fire + Water. Motor challenge: **off**. Nothing is timed, every gate is held by a lever, and
the only jumps are onto three-to-ten-tile-wide ledges.

## The layout

- **The hub** (x = 15-24) is a shaft of one-way ledges (rows 16, 14, 12, 10, 8, 6) joining four
  wings and, at the top, the exit room behind the exit gate (x = 25, wired to lever 4).
- **Fire's wings** (left) start with a one-tile-high tunnel over lava, so only Fire gets in and
  nobody can stand on anybody there. **Water's wings** (right) start the same way over water.
- **Ring 1** (lower left, lever at x = 6): no gates at all.
- **Ring 2** (lower right, lever at x = 37): one gate (x = 32) open while lever 1 is ON.
- **Ring 3** (upper left, lever at x = 2): a gate open while lever 2 is ON (x = 8), then an inverted
  gate open while lever 1 is OFF (x = 6). Fire's gem is inside, at x = 4.
- **Ring 4** (upper right, lever at x = 38): gates open while lever 3 is ON (x = 31), lever 1 is OFF
  (x = 33, inverted) and lever 2 is OFF (x = 35, inverted). Water's gem is inside, at x = 36.
- **Chutes.** The floors of rings 3 and 4 have a two-tile one-way hatch (Down to drop) falling six
  tiles into the room below: ring 3 into ring 1's room, ring 4 into ring 2's. Nobody can climb back
  up them. They are the way out of an upper room whose gates have shut behind you.
- A sign in the hub states the rule; each lever has a "Ring n" sign.

## The intended solution

States are written lever 4 3 2 1.

1. **Fire throws lever 1 ON** (0001). Ring 2's gate opens.
2. **Water throws lever 2 ON** (0011), and walks back out of ring 2's room.
3. **Fire throws lever 1 OFF again** (0010). Ring 2's gate shuts, and ring 3's two gates are now
   both open (2 on, 1 off).
4. **Fire climbs the hub, crosses his lava tunnel, takes his gem and throws lever 3 ON** (0110).
   Then he drops down his chute, which lands him right beside lever 1.
5. **Fire throws lever 1 ON** (0111). Ring 2's gate opens again.
6. **Water throws lever 2 OFF** (0101) and walks back out.
7. **Fire throws lever 1 OFF** (0100). Now 3 is on and 1 and 2 are off: all three of ring 4's
   gates are open.
8. **Water climbs to ring 4, takes her gem and throws lever 4 ON** (1100). The exit gate opens and
   both climb to the top of the hub and go home.

Recorded solution: 31.4 s; par 100 s.

## Each player's role

- **Fire** works rings 1 and 3: lever 1 four times (on, off, on, off) and lever 3 once.
- **Water** works rings 2 and 4: lever 2 on and back off, then lever 4, the exit gate.

## Why each player is needed

Each player's levers are behind their own liquid, entered through a tunnel one tile high, so the
other can neither wade it, jump it, nor ride across on a head. Neither player can make the eight
throws alone: Fire never reaches levers 2 and 4, Water never reaches 1 and 3. The throws alternate
hands (F, W, F, F, F, W, F, W), so both are busy all the way through and have to keep telling each
other where they are.

## The insight

To move a ring you need the ring before it on and everything before that off, so the way to the
last ring is to switch the first rings on and **off again**, over and over, counting down. The
obvious plan (1 on, 2 on, 3 on, 4 on) jams at the second gate of ring 3, and the only way on from
there is to take lever 1 back off, the lever that looked finished after the first move. Working
backwards from the goal gives the sequence: 4 needs 3 on with 1 and 2 off; 3 needs 2 on with 1 off;
so 2 has to come on and then go off again after 3, and lever 1 has to follow every step.

The second insight is about bodies, not levers: whoever is in a room when the partner throws the
lever ruling its gate is shut in. Water has to leave ring 2 before Fire throws lever 1 off. (Water
may also stay inside on purpose: she is shut in, but can still throw lever 2 from inside, and Fire
lets her out by throwing lever 1 on. It is the same eight throws.)

## Likely failures and how players recover

- **Switching everything on in order.** Ring 3's inner gate stays shut while lever 1 is on, and
  ring 4's last gate stays shut while lever 2 is on. Every lever toggles back, so the fix is simply
  to throw the right ones back off: nothing is lost but walking.
- **Water still inside ring 2 when Fire throws lever 1 off.** She is shut in; Fire throws lever 1
  on again (or Water uses the time and throws lever 2 from inside, then waits for Fire).
- **A gate shuts behind someone in ring 3 or ring 4** (the partner threw a lever too early). The
  chute in the floor drops them into the room below and they walk back into the hub. Ring 3's chute
  lands Fire next to lever 1, which is also where the next move is.
- **Water drops down ring 4's chute** into ring 2's room while lever 1 is off: shut in until Fire
  throws lever 1 on, which he can always reach, because ring 1 has no gate and Fire can always get
  out of ring 3. There is no state in which both players are shut in for good.
- **Somebody waits in the exit room** before lever 4 is thrown: the exit gate only opens with lever
  4, so this cannot happen early. Once it is open, Water can always reach lever 4 again (nobody can
  change levers 1-3 while Fire is in the exit room), so even throwing it back off is undoable.

## Shortcuts that were closed

- **Throwing the levers on in order 1, 2, 3, 4** — blocked by ring 3's inverted gate (x = 6) while
  lever 1 is on. Scripted: `throw the levers on in order 1, 2, 3, 4` fails at x = 7.3.
- **Lever 3 thrown properly, but lever 2 never taken back off** — blocked by ring 4's inverted gate
  (x = 35). Scripted: `lever 2 is never taken back off` fails at x = 34.7.
- **Water working lever 1 herself** — the tunnel to ring 1 is lava. Scripted: Water dies.
- **Riding on a partner's head through the other's tunnel** — the tunnels are one tile high, so
  nobody can jump or stand on anybody there.
- **Waiting between gates.** Ring 3 and ring 4 have gates in series with standing room between
  them, so a player can pass them one at a time rather than all at once. Checked by hand: that
  changes nothing, because the later gates in each corridor answer levers that the player standing
  there cannot throw, and the shortest finish is still the same eight throws.
- **Propping a gate with your body** (a closing door rests on whoever is under it). The only gates a
  player can stand in are their own corridor's; each one answers a lever the propper cannot throw
  while standing there, and any route it opens still needs the same eight throws.
- **Jumping the exit gate from a head** — the gate is three tiles tall and meets the rock ceiling.

## Kinship with the campaign

The nearest campaign level by parts is **First Steps** (levers and gates, one player opening the
other's way). There each lever opens a door and stays thrown; here a lever's gate depends on the
state of *all* the earlier levers, so the levers form a counter rather than a list of keys, and
half the work is switching levers back off. No level in either the campaign or this repo is built
on the Chinese rings.

I set out to invent from the start: the coined idea is `chinese-rings-lock` in `tools/ideas.mjs`.
