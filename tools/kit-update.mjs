#!/usr/bin/env node
// Is the level kit on the game's site newer than the one in this repo?
//
//   node tools/kit-update.mjs             # compare only: exit 0 unchanged, 10 changed, 1 error
//   node tools/kit-update.mjs --install   # and if it changed, copy the new kit into the repo
//
// The game page names one bundle under assets/; the bundle names the kit's zip
// (kit/elementals-kit.zip). This downloads both through curl, which honours the session's proxy,
// unpacks the zip into a fresh temporary folder, and compares the kit's files byte for byte with
// the repo's. It never runs anything it downloaded: the comparison reads bytes, and the version
// number is read from the type declarations as text.
//
// kit.config.json is this repo's own and is never overwritten. (The root CLAUDE.md is the kit's since
// 2026-12-08: kit.mjs rewrites it itself; this repo's instructions are in .claude/CLAUDE.md.)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const install = process.argv.includes('--install');
const GAME = JSON.parse(fs.readFileSync(path.join(ROOT, 'kit.config.json'), 'utf8')).game.replace(/\/?$/, '/');

/** Files and folders the kit owns. Everything else in the repo is ours. */
const OWNED_FILES = ['kit.mjs', 'kit.d.mts', 'AGENTS.md', 'GEMINI.md', 'README.txt'];
const OWNED_DIRS = ['docs', 'examples', 'types'];

const get = (url, out) => execFileSync('curl', ['-sSfL', '--max-time', '120', ...(out ? ['-o', out] : []), url],
  { encoding: out ? undefined : 'utf8', maxBuffer: 1 << 28 });

function walk(dir, base = dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, base, acc); else acc.push(path.relative(base, p));
  }
  return acc;
}

const formatOf = (root) => {
  const f = path.join(root, 'types', 'shared', 'src', 'format.d.ts');
  return fs.existsSync(f) ? (fs.readFileSync(f, 'utf8').match(/LEVEL_FORMAT = (\d+)/) ?? [])[1] ?? '?' : '?';
};

try {
  // 1. the page, its bundle, and the zip the bundle points to
  const page = get(GAME);
  const bundle = (page.match(/assets\/[^"']+\.js/) ?? [])[0];
  if (!bundle) throw new Error(`no assets/*.js named on ${GAME}`);
  const zipPath = (get(GAME + bundle).match(/kit\/[\w.-]+\.zip/) ?? ['kit/elementals-kit.zip'])[0];

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-'));
  const zip = path.join(tmp, 'kit.zip');
  get(GAME + zipPath, zip);
  const unpacked = path.join(tmp, 'unpacked');
  fs.mkdirSync(unpacked);
  execFileSync('unzip', ['-q', zip, '-d', unpacked]);
  const top = fs.readdirSync(unpacked);
  const kit = top.length === 1 && fs.statSync(path.join(unpacked, top[0])).isDirectory() ? path.join(unpacked, top[0]) : unpacked;

  // 2. compare every file the kit owns
  const theirs = new Set([...OWNED_FILES.filter((f) => fs.existsSync(path.join(kit, f))),
    ...OWNED_DIRS.flatMap((d) => walk(path.join(kit, d)).map((f) => path.join(d, f)))]);
  const ours = new Set([...OWNED_FILES.filter((f) => fs.existsSync(path.join(ROOT, f))),
    ...OWNED_DIRS.flatMap((d) => walk(path.join(ROOT, d)).map((f) => path.join(d, f)))]);
  const changed = [], added = [], removed = [];
  for (const f of theirs) {
    if (!ours.has(f)) added.push(f);
    else if (!fs.readFileSync(path.join(kit, f)).equals(fs.readFileSync(path.join(ROOT, f)))) changed.push(f);
  }
  for (const f of ours) if (!theirs.has(f)) removed.push(f);

  const fmt = `level format ${formatOf(ROOT)} -> ${formatOf(kit)}`;
  if (!changed.length && !added.length && !removed.length) {
    console.log(`kit unchanged (${zipPath}, ${theirs.size} files, level format ${formatOf(kit)})`);
    fs.rmSync(tmp, { recursive: true, force: true });
    process.exit(0);
  }
  console.log(`KIT CHANGED on the game site (${zipPath}; ${fmt})`);
  for (const [label, list] of [['changed', changed], ['added', added], ['removed', removed]]) {
    if (list.length) console.log(`  ${label}: ${list.sort().join(', ')}`);
  }

  // 3. install: the kit's files over ours, and drop what the kit no longer ships
  if (install) {
    for (const f of [...changed, ...added]) {
      fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true });
      fs.copyFileSync(path.join(kit, f), path.join(ROOT, f));
    }
    for (const f of removed) fs.rmSync(path.join(ROOT, f));
    console.log(`installed: ${changed.length + added.length} written, ${removed.length} removed. ` +
      'Now follow ops/KIT_UPDATE.md from "After installing".');
  } else {
    console.log('run again with --install to take it, then follow ops/KIT_UPDATE.md');
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  process.exit(10);
} catch (e) {
  console.error(`kit check failed: ${e.message}`);
  process.exit(1);
}
