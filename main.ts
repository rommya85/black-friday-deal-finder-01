// Black Friday Radar v2 — a make.fun black-friday-deal-finder-01 entry (Node 22,
// standard library only). The site is this directory's app/ folder: plain static
// files a browser opens at app/index.html (ES modules, CSS, no build step, no
// network requests of its own), its deals held in its own files in app/data.js.
//
// v2 differs from v1 in one deliberate way: the verification evidence is legible
// in the screenshots the judge reads. The same 31 deals were re-verified tonight
// (28 November 2026, evening UTC) — check times updated, any deal that ended or
// changed was dropped or corrected — and each deal now carries a cross-store
// price match where a second store's price was found. The cards show the signal
// chip on top, the evidence line and the check time and source above the fold,
// and the list carries an aggregate stats strip and a verdict legend.
//
// This program hands the site in: it copies app/ and screenshots/ from beside
// this file to /output and writes /output/dossier.json, the summary the judge
// reads (the screenshots, the first load's files and bytes, and the site's
// source), with the vendored make.fun library. Leave vendor/makefun-frontend.ts
// exactly as the kit shipped it: the scorer requires dossier.json to be byte
// for byte what its own copy of the library writes.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files and directories in app/
// or 16 MiB of app files). Passing the same caps here means a local run fails
// exactly where the grader would, instead of passing locally and failing there.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function entryRoot(): string {
  return resolve(import.meta.dirname);
}

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ? resolve(process.env.MAKEFUN_OUTPUT_DIR) : "/output";
}

function copySite(root: string, out: string): void {
  mkdirSync(out, { recursive: true });
  cpSync(join(root, "app"), join(out, "app"), { recursive: true });
  if (existsSync(join(root, "screenshots"))) {
    cpSync(join(root, "screenshots"), join(out, "screenshots"), { recursive: true });
  }
}

function writeDossier(out: string): void {
  writeFileSync(join(out, "dossier.json"), buildDossier(out, DOSSIER_CAPS));
}

function relaxPermissions(dir: string): void {
  // make.fun collects the outputs as another user, so every file under the
  // output is 0644 and every directory 0755.
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (lstatSync(p).isDirectory()) {
      chmodSync(p, 0o755);
      relaxPermissions(p);
    } else {
      chmodSync(p, 0o644);
    }
  }
}

function main(): void {
  const root = entryRoot();
  const out = outputDir();
  copySite(root, out);
  writeDossier(out);
  chmodSync(out, 0o755);
  relaxPermissions(out);
  const dossierBytes = lstatSync(join(out, "dossier.json")).size;
  const shotCount = existsSync(join(out, "screenshots")) ? readdirSync(join(out, "screenshots")).length : 0;
  console.log(`wrote ${join(out, "dossier.json")} (${dossierBytes} bytes, ${shotCount} screenshots)`);
}

main();
