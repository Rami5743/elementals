# RESUME — census (2p, Water + Earth, motor off)

**Design (two sentences):** One doorway is an exact-count gate (an ordinary door that opens at k
pressed plates beside an inverted door that shuts again at k+1), and the plates it counts lie on
BOTH sides of it; one body standing on the join of two plates is two keys (only Earth on a heavy
join), so where a foot stands sets the count. Water, Earth and one crate must all get through
(the crate is the last step up to the exits on the far side), and every crossing has to leave
the count exactly k behind it — the obvious "everyone help hold the gate" shuts it.

- Ideas: coined `straddle-overshoots-the-count` + `exact-count-gate` + `seam-is-two-keys`.
- Status: design only. Next: BFS over plate layouts (scratchpad) to pick k and the plate rows,
  then level.json via a generator in the scratchpad.
