// Laci — program penyerahan entry (Node 22, pustaka standar saja).
//
// Situsnya tinggal di app/ sebagai file statis biasa (index.html, CSS,
// modul JS — tanpa build step, tanpa permintaan jaringan). Program ini
// menyerahkan situs itu ke grader: menyalin app/ dan screenshots/ dari
// samping file ini ke direktori keluaran, lalu menulis dossier.json —
// ringkasan yang dibaca juri (screenshot, byte first load, dan sumber
// situs) — memakai pustaka make.fun yang di-vendor.
//
// vendor/makefun-frontend.ts dibiarkan apa adanya: scorer mengharuskan
// dossier.json sama persis byte-nya dengan yang ditulis salinan pustaka
// miliknya sendiri. Di luar container grader, MAKEFUN_OUTPUT_DIR
// mengganti /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Batas scorer: hanya text_max_bytes yang membentuk byte dossier;
// sisanya menolak entry yang memang akan ditolak scorer (lebih dari
// 4 screenshot atau satu di atas 256 KiB; app/ lebih dari 993
// file+direktori atau 16 MiB — app/ berbagi cap 1000 entri /output
// dengan screenshots/ dan dossier.json, jadi sisakan ruang).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
