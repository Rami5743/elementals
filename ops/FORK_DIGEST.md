# Daily fork digest: what the game's author did since we last looked

The game's repository is private; the owner reads it through a private fork, `rami5743/elementals_fork`,
which a workflow in the fork syncs from the original every six hours. This digest turns what arrives
there into this repository's own rules, so that level building learns from it. It runs in the
owner's working session, which is the one that has the fork attached, at 16:43 Israel every day.

**Nothing from the fork is ever copied into this repository.** This repository is public and the
game's is not: what lands here is a design rule or an engine fact in our own words, never a quote,
a review verdict, a level of the game's, or code.

## The run

```bash
cd /home/user/elementals_fork && git fetch --depth=50 origin master && git log --oneline -1 origin/master
cat /home/user/elementals/ops/fork-digest.last
```

If the fork's master is the commit in `ops/fork-digest.last`, say so in one line and stop.

Otherwise look only at what changed since that commit (`git diff <last>..origin/master --stat`), and:

1. **`docs/LEVEL_KIT_COLLECTION.md`** — a new review of this repository's levels. Read what is new.
   A reason for leaving a level out that `references/review-checklist.md` does not yet state goes
   in as a rule; a fix made while porting goes in under "What gets changed when a level is ported".
   Name no level and quote nothing.
2. **`shared/src/`** — the simulation. A changed rule that `references/engine-facts.md` states, or
   should, is checked against `kit.mjs` and written up. (A change here usually arrives as a new kit
   too, which the 17:11 kit check takes.)
3. **`levels/`** — new campaign levels. Their names go into nothing here (they may be unreleased),
   but if one shares a name with a level of ours, rename ours, as with Piggyback → Slowcoach.

Commit what changed in the skill, write the fork's new master into `ops/fork-digest.last`, push
`main` and `main:gpt`, and tell the owner in a few lines what was new and what the skill learned.

## Forward only

The owner's rule (2026-12-06): a lesson from the fork changes how **new** levels are built — the
`new-level` skill, its checklist and engine facts — and nothing else. Do not go back over levels
already built to apply it, do not offer to, and do not list old levels it would affect. A level
that breaks under a new kit is still fixed per `ops/KIT_UPDATE.md`; that is a different matter.
