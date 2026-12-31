r"""Refresh catalog/campaign.json from the published game.

Why the published bundle and not the game's source repository: the owner has collaborator access
to the game's repository (a private fork, rami5743/elementals_fork), but it also holds campaign
levels that are not released yet, and this repository is public. The catalogue may only describe
what players can already see. On 2026-12-05 the extraction below was checked against that source
for all 90 released levels -- names, groups, par, hint counts and every mechanism count agreed --
so there is nothing to gain from switching, and something to leak.

The game is at https://play.elementalsgame.workers.dev/ ; its index.html names a few modules under
assets/ (since December 2026: the entry script and two preloaded ones), and one of them -- today
`hud-*.js` -- carries every campaign level as a JS object literal keyed "../../levels/<id>.json".
The many small per-level chunks the entry script names (`l123_name-<hash>.js`) are only the
computer partners' scripts, loaded on demand; they hold no level data and need not be fetched.
This reads every file it is given with a scanner and regexes only -- it never imports or executes
them -- and writes the fingerprint of each level: id, name, order, supports, par, description,
hints, tile palette, entity counts and the notable options. Tile maps are deliberately not stored.

A campaign level whose tile map is byte-identical to one of ours is tagged `"ours": "<our id>"`,
because the author has shipped many of this repo's levels; tools/catalog.mjs then lists such a
level once, under this repo, instead of twice. A campaign level whose map differs but whose name is
exactly the name of one of ours, for the same groups of players, is a level of ours the author
edited before shipping: it is tagged
`"ours"` too, with `"map_differs": true`, and printed so the match can be checked by eye (a name
can collide by chance; drop the tag by hand if so).

Hand-made tags already in the output file (`ideas`, `map_differs`, and an `ours` set by hand) are
carried over to the refreshed entry of the same id, so a refresh never loses them.

    cd <repo> && mkdir -p /tmp/g && cd /tmp/g
    curl -sS -o index.html https://play.elementalsgame.workers.dev/
    for a in $(grep -o 'assets/[^"]*\.js' index.html); do
      curl -sS -o "$(basename "$a")" "https://play.elementalsgame.workers.dev/$a"; done
    cd <repo> && python3 -I tools/extract-campaign.py /tmp/g/*.js catalog/campaign.json levels
    node tools/catalog.mjs

Then tag the new campaign levels that are not ours with `ideas` (the vocabulary of tools/ideas.mjs)
-- the script does not invent them -- and run `node tools/novelty.mjs` over the repo to see what
the new levels collide with.
"""
import hashlib, json, re, sys
from pathlib import Path

if len(sys.argv) < 4:
    sys.exit("usage: extract-campaign.py BUNDLE.js [BUNDLE.js ...] OUT.json LEVELS_DIR")
bundles = [Path(a) for a in sys.argv[1:-2]]
out_path, levels_dir = Path(sys.argv[-2]), Path(sys.argv[-1])

def slice_balanced(s, i):
    """s[i] is '{' or '['; return the slice through its match, respecting backtick strings."""
    open_ch, close_ch = s[i], {"{": "}", "[": "]"}[s[i]]
    depth, j, in_tick = 0, i, False
    while j < len(s):
        c = s[j]
        if c == "\\":
            j += 2
            continue
        if c == "`":
            in_tick = not in_tick
        elif not in_tick:
            if c == open_ch:
                depth += 1
            elif c == close_ch:
                depth -= 1
                if depth == 0:
                    return s[i:j + 1]
        j += 1
    raise ValueError("unbalanced")

def field(obj, name):
    m = re.search(r"\b" + name + r":`((?:[^`\\]|\\.)*)`", obj)
    return m.group(1).replace("\\`", "`") if m else None

def num(obj, name):
    m = re.search(r"\b" + name + r":(-?[0-9]*\.?[0-9]+(?:e[+-]?[0-9]+)?)", obj)
    return m.group(1) if m else None

def array(obj, name):
    m = re.search(r"\b" + name + r":\[", obj)
    return slice_balanced(obj, m.end() - 1) if m else None

def ticks(obj, name):
    for item in re.finditer(r"`((?:[^`\\]|\\.)*)`", obj):
        yield item.group(1).replace("\\`", "`")

SPECIAL = set("=/\\LWMVS")
def literals():
    """(id, object source) of every level literal in the bundles, each id once."""
    seen = set()
    for b in bundles:
        src = b.read_text(encoding="utf-8")
        for m in re.finditer(r'"\.\./\.\./levels/([a-z0-9_]+)\.json":\{', src):
            if m.group(1) not in seen:
                seen.add(m.group(1))
                yield m.group(1), slice_balanced(src, m.end() - 1)

levels = []
for lid, obj in literals():

    sup = array(obj, "supports") or "[]"
    supports = ["+".join(re.findall(r"`([a-z]+)`", g)) for g in re.findall(r"\[[^\[\]]*\]", sup)]

    tiles = list(ticks(array(obj, "tiles") or "[]", "tiles"))
    palette = sorted({c for row in tiles for c in row if c in SPECIAL})

    ents_src = array(obj, "entities") or "[]"
    counts, options = {}, set()
    for e in re.findall(r"\{(?:[^{}`]|`(?:[^`\\]|\\.)*`|\{[^{}]*\})*\}", ents_src):
        et = field(e, "type")
        if not et or et in ("gem", "exit", "sign", "checkpoint"):
            continue
        counts[et] = counts.get(et, 0) + 1
        if "latch:!0" in e:
            options.add("latch")
        if "invert:!0" in e:
            options.add(f"invert({et})")
        if (r := num(e, "required")):
            options.add(f"required:{r}")
        if field(e, "weight") == "heavy":
            options.add("heavy plate")
        if et == "belt":
            if (s := num(e, "speed")): options.add(f"belt speed {s}")
            if (md := field(e, "mode")): options.add(f"belt:{md}")
        if et == "button":
            if (d := num(e, "duration")): options.add(f"button dur {d}")
            if (md := field(e, "mode")): options.add(f"button:{md}")
        if et == "elevator":
            if (s := num(e, "speed")): options.add(f"elevator speed {s}")
            if (md := field(e, "mode")): options.add(f"elevator:{md}")
        if et == "fan" and (s := num(e, "strength")):
            options.add(f"fan {s}")
        if et == "pool" and (d := num(e, "duration")):
            options.add(f"pool dur {d}")
        if et == "seesaw" and (r := num(e, "range")):
            options.add(f"seesaw range {r}")
        if et == "turbine" and (d := num(e, "duration")):
            options.add(f"turbine dur {d}")

    par = num(obj, "parTicks")
    rec = {
        "order": int(num(obj, "order") or 0),
        "id": lid,
        "name": field(obj, "name"),
        "dark": "dark:!0" in obj,
        "supports": supports,
        "parTicks": int(float(par)) if par else None,
        "description": field(obj, "description"),
        "hints": list(ticks(array(obj, "hints") or "[]", "hints")),
        "palette": palette,
        "entities": counts,
        "options": sorted(options),
        "_tiles_sha": hashlib.sha256("\n".join(tiles).encode()).hexdigest()[:16],
    }
    levels.append(rec)

# which of these are levels of ours that the game has since shipped?
mine, by_name = {}, {}
for lv in sorted(levels_dir.glob("*/level.json")):
    d = json.loads(lv.read_text())
    mine[hashlib.sha256("\n".join(d["tiles"]).encode()).hexdigest()[:16]] = lv.parent.name
    sups = tuple(sorted("+".join(g) for g in d.get("supports", [])))
    by_name.setdefault((d.get("name", "").strip().lower(), sups), []).append(lv.parent.name)
old = {r["id"]: r for r in json.loads(out_path.read_text())} if out_path.exists() else {}
for rec in levels:
    sha = rec.pop("_tiles_sha")
    if (own := mine.get(sha)):
        rec["ours"] = own
    elif len(cands := by_name.get(((rec["name"] or "").strip().lower(), tuple(sorted(rec["supports"]))), [])) == 1:
        rec["ours"], rec["map_differs"] = cands[0], True
    prev = old.get(rec["id"], {})
    if "ours" not in rec and prev.get("ours"):          # set by hand earlier
        rec["ours"] = prev["ours"]
    if "ours" in rec and prev.get("map_differs") and prev.get("ours") == rec["ours"] and mine.get(sha) != rec["ours"]:
        rec["map_differs"] = True
    if prev.get("ideas") and "ideas" not in rec:
        rec["ideas"] = prev["ideas"]

levels.sort(key=lambda r: r["order"])
out_path.write_text(json.dumps(levels, indent=1) + "\n")
ours = [r for r in levels if "ours" in r]
print(f"{len(levels)} campaign levels; {len(ours)} of them are ours "
      f"({sum(1 for r in ours if r.get('map_differs'))} with the map edited):")
for r in ours:
    print(f"  {r['id']:28} = levels/{r['ours']}{'   (map differs)' if r.get('map_differs') else ''}")
