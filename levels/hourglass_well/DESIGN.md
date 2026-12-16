# Hourglass Well: design (written before any JSON)

**Core:** the well is a queue of bodies. You can only get in at the top (drop onto the heads already
in it) and only get out at the bottom (walk out through a crawl one tile high, which scrapes everyone
above off the leaver). When the foot leaves, every body above sinks exactly one storey, onto the
plate below the one it was pressing.

Coined idea: `stack-sinks-a-storey-when-the-foot-leaves`.

Plates hang in the well at storey heights (a plate senses only the bottom 8 px of its tile, and a
stack of 30 px bodies puts exactly one body in each storey's strip), so each plate is read by
whoever stands at that height:
- a heavy plate at storey 2 opens the mouth (Earth must sit on the one who leaves);
- a freeze pad at storey 3 freezes the moat in the lower hall under a one-tile roof (only Water wades
  it; Air cannot glide under the roof);
- Air alone can jump out of the top of the well from storey 4 and drop back in, so Air is the only
  way to reorder the queue.
- Fire: the one element barrier (ice), on the way back up from the lower hall.

Twist: the queue cannot be loaded in an order that serves everybody: three people need the moat
frozen and only two can stand under Water at storey 3, so somebody has to come back up and go
through the well a second time, and the stack has to be loaded "wrong" (Water not last).
Details to be settled in the generator.
