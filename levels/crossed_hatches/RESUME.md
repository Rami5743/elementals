# RESUME — crossed_hatches (3p, Fire + Water + Air, motor off, order 291)

**Design.** Every way down is a hatch its owner cannot open, its top reachable only through its
owner's own liquid. Fire's lamp opens Water's trapdoor; Water douses Fire's flames (end of the lava
tunnel) from the pocket below; Fire's gale loop lights the torch, which opens a drain in Water's
crawl down to a spur under Air's flames (end of a one-tile **mist** tunnel under the hall); Water
douses those from below too, Air drops through a grating to her room and sits a second seat (the
deck, wired to the tunnel gate only) for Fire's second trip.

**Passes (this commit):** `check` no problems, 3/3 gems, **25.9 s**. Old four shortcuts fail
(the two "hatch" ones now fail for new reasons and must be renamed/rewritten).

**Fails:** 25.9 s < 30 s: Water's new douse runs in parallel with Fire's walk back from the torch.

**Next:** add a real dependency that serialises the new phase (e.g. the deck or Air's arrival must
gate something Fire needs before his second trip, or the drain wired to need Fire elsewhere);
then rename shortcuts, NOTES, hints, novelty, audit, build, catalog.
