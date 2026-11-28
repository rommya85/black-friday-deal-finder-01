// Black Friday Radar v2 (fix) — make.fun black-friday-deal-finder-01 entry.
//
// What this program does: it stages the static site (app/) and its three
// screenshots into the output directory and writes the dossier.json the
// judge reads, using the kit's vendored buildDossier. Nothing else.
//
// Why this file exists in its current form: the previous v2 main.ts called
// chmodSync on the output directory itself and on everything under it. On
// the grader the output directory belongs to the harness (root, mode 777),
// so a program running as user 65534 may write into it but may not chmod
// it — chmodSync threw EPERM and the graded run exited 1. The v1 entry,
// which never chmod'ed anything, passed the same grader. So this version
// does no chmod at all. Outputs are still readable by the collector: the
// files are copied from the repository (world-readable) and dossier.json
// is written with the process umask set to 022, which yields 0644 files
// and 0755 directories without touching the harness-owned output dir.
//
// Run it anywhere like this:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// Scorer caps from the kit's reference/gate.json. Only text_max_bytes
// shapes the dossier bytes; the rest make a local run refuse exactly
// where the grader would (a screenshot over 256 KiB or more than 4 of
// them; more than 993 app entries or 16 MiB of app files).
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

const STAGED_DIRS = ["app", "screenshots"] as const;

function repoDir(): string {
  return resolve(import.meta.dirname);
}

function outDir(): string {
  const given = process.env.MAKEFUN_OUTPUT_DIR;
  return given ? resolve(given) : "/output";
}

function stageSite(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  for (const dir of STAGED_DIRS) {
    const source = join(from, dir);
    if (existsSync(source)) {
      cpSync(source, join(to, dir), { recursive: true });
    }
  }
}

function dossierText(out: string): string {
  return buildDossier(out, CAPS);
}

function run(): void {
  // World-readable outputs (0644 / 0755) without chmod'ing anything:
  // the umask only shapes files this process creates itself.
  process.umask(0o022);

  const root = repoDir();
  const out = outDir();
  stageSite(root, out);
  const text = dossierText(out);
  writeFileSync(join(out, "dossier.json"), text);

  const shotDir = join(out, "screenshots");
  const shots = existsSync(shotDir) ? readdirSync(shotDir).length : 0;
  console.log(`dossier: ${join(out, "dossier.json")} ${text.length} bytes, ${shots} screenshots`);
}

run();
