// DealSleuth — a Black Friday deal finder, handed in as a Node 22 program.
// The site itself is plain static files in app/ (index.html, style.css, three
// ES modules, no build step, nothing loaded over the network); this program
// copies app/ and screenshots/ next to it into /output and writes the dossier
// the judge reads, using the vendored make.fun library, which must be left
// exactly as the kit shipped it.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The whole of app/ goes over, file for file, so the hosted site is the one
// that was screenshotted and checked locally.
mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });

// Screenshots are the maker's own renders of the site; the first by name is
// the cover the judge sees first.
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The dossier must be byte for byte what the scorer's own copy of the library
// writes from the same files, so the options below match the gate's caps:
// at most 4 screenshots of 256 KiB, at most 993 app files of 16 MiB, and a
// dossier text capped at 160 KiB. The run is deterministic: two runs over the
// same files write the same bytes.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
