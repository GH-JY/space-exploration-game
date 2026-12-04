// Space Surveyor — make.fun competition entry (Node 22, standard library only)
// Pilot a surveyor ship across a hand-crafted galaxy: scan planets and derelict
// stations, manage fuel and oxygen, log discoveries, and recover the Ancient Relic.
// Win by finding the relic; lose when fuel or oxygen runs out.
//
// Serve locally:  node serve.ts  →  http://localhost:8080
// Build output:   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import {
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(here, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// Scorer caps (reference/gate.json): text_max_bytes shapes dossier source budget;
// the rest mirror scorer limits so a local run catches oversize entries before submit.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // Print every refusal buildDossier would make, then its own first-stop message,
  // so a local run shows what to fix before submitting.
  console.error(refusalReport(outputDir, 'game', caps, err));
  process.exitCode = 1;
}

// ---- dossier refusals: same boilerplate in every make.fun kit's main.ts ----

/**
 * Every refusal buildDossier would make of `dir` under `caps`, reported one per
 * line. buildDossier stops at its first; this continues so a local run shows every
 * problem before you submit. `root` is the directory the kit hands in (game or app).
 */
function dossierRefusals(dir: string, root: 'game' | 'app', caps: DossierCaps): string[] {
  const found: string[] = [];
  const n = (v: number): string => v.toLocaleString('en-US');
  const cap = (k: 'max_files' | 'max_bytes' | 'path_max_bytes'): number | undefined =>
    (caps as unknown as Record<string, number | undefined>)[`${root}_${k}`];
  const isDirectory = (p: string): boolean => { try { return lstatSync(p).isDirectory(); } catch { return false; } };
  const listing = (p: string, label: string) => {
    try { return readdirSync(p, { withFileTypes: true }); }
    catch { found.push(`dossier: ${label} cannot be read`); return []; }
  };

  const treeDir = join(dir, root);
  const maxEntries = cap('max_files') ?? Infinity;
  const maxTreeBytes = cap('max_bytes') ?? Infinity;
  const maxPathBytes = cap('path_max_bytes') ?? GAME_PATH_MAX_BYTES;

  if (!isDirectory(treeDir)) {
    found.push(`dossier: ${root}/ is missing or not a directory (it is a directory of static files, its index.html at its root)`);
  } else {
    const files: { path: string; bytes: number }[] = [];
    const longPaths: string[] = [];
    const under = new Map<string, number>();
    let entries = 0;
    const stack: string[] = [''];
    while (stack.length > 0) {
      const rel = stack.pop()!;
      for (const e of listing(rel === '' ? treeDir : join(treeDir, rel), rel === '' ? `${root}/` : `${root}/${rel}/`)) {
        const path = rel === '' ? e.name : `${rel}/${e.name}`;
        const pb = Buffer.byteLength(path);
        if (pb > maxPathBytes) longPaths.push(`dossier cap: ${root}/${path} is a path of ${n(pb)} bytes (max ${n(maxPathBytes)})`);
        entries++;
        const top = path.split('/')[0]!;
        const st = lstatSync(join(treeDir, path));
        if (st.isDirectory()) { stack.push(path); }
        else if (st.isFile()) files.push({ path, bytes: st.size });
        else found.push(`dossier: ${root}/${path} is a symbolic link or special file (${root}/ holds plain files and directories only)`);
        if (rel !== '') under.set(top, (under.get(top) ?? 0) + 1);
      }
    }
    if (entries > maxEntries) {
      found.push(`dossier cap: ${root}/ has ${n(entries)} entries (max ${n(maxEntries)})`);
    }
    const treeBytes = files.reduce((s, f) => s + f.bytes, 0);
    if (treeBytes > maxTreeBytes) {
      found.push(`dossier cap: ${root}/ is ${n(treeBytes)} bytes (max ${n(maxTreeBytes)})`);
    }
    found.push(...longPaths);
    if (!files.some(f => f.path === 'index.html')) {
      found.push(`dossier: ${root}/index.html is missing`);
    }
  }

  // screenshots
  const ssDir = join(dir, 'screenshots');
  if (isDirectory(ssDir)) {
    const ssFiles = listing(ssDir, 'screenshots/').filter(e => e.isFile());
    if (ssFiles.length > caps.screenshots.max) {
      found.push(`dossier cap: screenshots/ has ${ssFiles.length} files (max ${caps.screenshots.max})`);
    }
    for (const f of ssFiles) {
      const p = join(ssDir, f.name);
      const bytes = lstatSync(p).size;
      if (bytes > caps.screenshots.max_bytes) {
        found.push(`dossier cap: screenshots/${f.name} is ${n(bytes)} bytes (max ${n(caps.screenshots.max_bytes)})`);
      }
    }
  }

  return found;
}

function refusalReport(dir: string, root: 'game' | 'app', caps: DossierCaps, err: DossierError): string {
  const lines = dossierRefusals(dir, root, caps);
  lines.push(`buildDossier stopped at: ${err.message}`);
  return lines.join('\n');
}
