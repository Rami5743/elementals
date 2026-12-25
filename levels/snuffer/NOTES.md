# Snuffer: design notes

**Introduces:** a block of flames is one thing however big, so Water puts out a bridge in the hall by
touching the foot of its pillar from a cell far below, without ever standing on it or under it, and
whatever is on the bridge goes down the shaft. Here the thing that must be on it is Earth.

Fire + Water + Earth + Air. Motor challenge off: nothing is timed, no jump is wider than a hop over
a one-tile bump, the only crossing of the open shaft is riding Air (who waits for her rider), and
every fall lands in the vault, which has a stairwell back up.

## The map

- **The hall** (rows 2-8, floor row 9) is cut by **the shaft** (x 17-20), four tiles wide. Filling
  the shaft is **the pillar**, one firewall 4 x 7 tiles; its flat top is **the bridge** between the
  **start side** (x 1-16) and the **far side** (x 21-38). Sign: "Bridge and pillar are one flame:
  touch any of it and all of it goes."
- **Water's cell** (x 13-16, rows 12-13) lies under the start side, beside the pillar's middle. She
  starts in it and cannot leave it. Its east wall is **the window** (x 16), a door onto the pillar's
  side. It opens only while **all three** of its keys are on (`required: 3`):
  - **Fire's plate** (`lp`, x 2), in a lava pocket under a one-tile roof at the far left of the start
    side: only Fire can stand there.
  - **The bridge plate** (`hb`, heavy, x 18-19), on top of the bridge itself.
  - **The far plate** (`hw`, heavy, x 22), hung over **one tile of sludge** set into the far floor
    right beside the bridge. Nobody can stand there. Only **the stone**, which floats on the sludge
    and is then held by the far lip, can press it.
- **The stone** starts on the start side (x 15). A one-tile **bump** (x 12) stops it ever being
  pushed into Fire's lava; the far lip of the notch stops it going past the notch.
- **The vault** (rows 16-18) lies under everything. Water's home is in a nook at its east end (x 29),
  past **Water's pocket**: a plate (`wp`, x 23) over three tiles of water under a one-tile roof, which
  only Water can stand on. It holds **the gate** (x 30) of the exits room on the far side, where the
  homes of Fire, Earth and Air are.
- **The stairwell** (x 6-7): one-way ledges every two rows, from the vault floor up to the start
  side. It is the vault's only way out, and leads only to the start side.

## The intended solution

1. **Earth pushes the stone** over the bridge into the sludge notch on the far side, where it floats
   on the far plate. He walks back and **stands on the bridge plate**.
2. **Fire walks into his lava pocket**. All three keys are on; the window opens.
3. **Water touches the pillar through the window.** The whole flame goes out at once: the bridge
   with Earth on it, and the shaft below it. Earth falls into the vault. Water walks into the shaft
   after him and falls too.
4. **Water goes to her pocket plate**, over Earth: the gate of the exits room opens and stays open
   while she stands there.
5. **Earth climbs the stairwell** to the start side. Fire is there too: the douse has stranded both
   keepers on the start side, and the shaft is too wide for anyone but Air.
6. **Air flies Fire over**: Fire climbs onto her head at the start side's edge, she jumps and glides
   over the shaft. Fire walks through the gate to his home.
7. **Air flies back and fetches Earth** the same way. Earth and Air go home.
8. **Water leaves her plate last** and goes home in her nook.

About 21 seconds when scripted. Par is 45 s (twice the solution, rounded up to the next 5 s).

**Length.** The level ends under 30 s. Three further phases were tried. (a) Moving Earth's home to
the far side, so the douse strands him on the start side too and Air must fly twice: kept, it is
steps 5 to 7, but it runs alongside Fire's flight and adds little time. (b) Starting the stone on a
plate in the vault, so it must first be lifted up to the hall: a lift would have to carry it, and a
pushed stone drops into any one-wide hole (measured), so a stone pushed into the lift's pit while
the lift was up would jam it for good and lose the stone: a soft-lock, not puzzle. (c) Making the
exits gate a second flame whose foot Water reaches in the vault: it took away her holding job and
asked no question, so the level got shorter and simpler.

## Why each player is needed

- **Water** is the only one who can put out flames, and she is shut in the cell under the start
  side: the only flame she can reach is the pillar's foot. She is also the only one who can stand on
  the pocket plate that opens the exits room.
- **Earth** is the only one who can push the stone, and the only heavy body that can stand on the
  bridge plate: the stone is needed over the sludge, where no body can stand. So the douse always
  drops Earth.
- **Fire** is the only one who can stand in the lava pocket, so he must be on the start side at the
  moment of the douse.
- **Air** is the only one who can cross the open shaft, and the only one who can carry someone over
  it: she flies Fire, then Earth.

Swap any two in your head and the solution breaks: the four jobs are four different elements' bodies.

## The insight

The bridge and the pillar under it are the same flame. Water cannot get anywhere near the bridge,
but she can put it out from below. Then the second thought: the window wants weight on the bridge,
the stone is needed over the sludge, so Earth has to stand on the bridge he knows Water is about to
put out, and ride it down. And whoever held the window from the start side (Fire, and now Earth too,
who comes up there by the stairwell) has to be flown over afterwards.

## Likely failures and how players recover

Proved in `recovery.mjs` (`node levels/snuffer/recovery.mjs`, five cases, all win with nobody dead).

- **The stone left on the bridge plate**, with Earth looking for a way onto the far plate: the
  window stays shut. He pushes the stone on into the notch and takes its place. (Case 2.)
- **Earth tries to stand on the far plate himself**: it is over sludge. This one is a death, early
  in the level and plainly marked; it is the shortcut script below.
- **Fire crosses to the far side first**, so as not to be stranded: the window needs him in his
  lava, and the bridge is still there, so he walks back. (Case 3.)
- **Air is on the bridge when it goes out**: she falls into the vault, climbs the stairwell and flies
  the others as usual. (Case 1.)
- **Fire tries to jump the open shaft**: four tiles is wider than he jumps; he lands in the vault,
  climbs the stairwell and is flown over. (Case 4.)
- **Air glides over without her rider**: she glides back for him. (Case 5.)
- Nothing can be lost. The stone cannot reach the lava (the bump) or pass the notch (the lip), and
  the window opens only with Earth on the bridge, so the douse always drops him into the vault, which
  always has the stairwell, and Air can always fetch anybody over. The only deaths are walking into a
  visible liquid: the lava pocket, the notch before the stone fills it, and Water's pocket at the far
  end of the vault, where nobody else ever needs to go.

## Shortcuts that were closed

Each is a script in `solution.mjs`'s `shortcuts`, and `check` fails if one finishes.

- **Earth holds the far plate himself** and leaves the stone on the bridge: he dies in the sludge.
- **The stone rides the bridge instead of Earth**, Earth waiting beyond the notch: the far plate is
  empty, the window never opens.
- **Fire jumps the open shaft** after the douse: it is four tiles wide, one more than his widest
  jump; he falls short into the vault.
- **Air holds the lava plate so Fire can cross before the douse**: the pocket's floor is lava, and
  its roof is one tile up, so nobody but Fire can be on that plate.
- **Water douses from above**: impossible, she never leaves her cell before the douse.
- **Two `?` notes from `check`**: the window can be held open by a body under it, but only Water is
  ever there, and she puts the pillar out the moment it opens, so holding it skips nothing. The gate
  of the exits room can be held open by a body once Water has opened it, which only spares her a
  little waiting: she still had to put the bridge out and reach her pocket to open it at all.
- The kit's door warnings: none. The window and the gate both reach rock above them.

## Kinship with the campaign

The nearest campaign level is **Grand Works**, where a bridge needs a prop to stay up; here the
bridge is a flame that must be brought down, from below, with the right player standing on it.
**Convergence** has Water douse flames as one link of a chain; there she walks up to them. In this
repository the nearest is **Catchment** (four players too), where Water opens a flame floor from
underneath and therefore always catches what falls through. Snuffer turns that rule round: because
the flame is one block from the bridge down to her window, she puts it out from the side, a room away,
and what falls lands past her, onto the vault floor, not on her head.
