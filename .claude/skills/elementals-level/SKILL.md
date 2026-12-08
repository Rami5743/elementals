---
name: elementals-level
description: Make, fix, test or pack a level for Elementals, the co-op puzzle platformer (Fire, Water, Earth, Air), with the Elementals Level Kit. Use when the player asks for an Elementals level, wants to change one of their levels, play it or send it.
---

# Elementals levels

The Elementals Level Kit is a folder with `kit.mjs` and `AGENTS.md`: this project, if it has them; otherwise the folder the player set it up in (usually `elementals-kit` in their home folder, or the root of their repository in a cloud session). If you can't find it, ask the player.

1. In the kit folder, run `node kit.mjs update` to get the latest kit (the player's levels stay as they are). If it can't download, carry on with the kit you have.
2. Read `AGENTS.md` there and follow it: it has the workflow, the rules and the reference docs.
3. Run every kit command from the kit folder.
