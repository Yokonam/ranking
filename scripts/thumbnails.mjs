import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const SITE_DIR = resolve('.vercel/output/static');

const html = readFileSync(join(SITE_DIR, 'index.html'), 'utf8').replaceAll(
  '"/_astro/',
  `"${pathToFileURL(SITE_DIR)}/_astro/`,
);
const ids = readdirSync('src/data').map((file) => JSON.parse(readFileSync(join('src/data', file), 'utf8')).id);
const workDir = mkdtempSync(join(tmpdir(), 'ranking-thumbnails-'));

try {
  for (const id of ids) {
    const page = join(workDir, `${id}.html`);
    const png = join(workDir, `${id}.png`);
    const outDir = resolve('public/assets/img', id);
    const style = `<style>
      body { visibility: hidden; overflow: hidden; }
      a[href="/${id}/"] .c-thumbnail { position: fixed; inset: 0; z-index: 9; visibility: visible; aspect-ratio: auto; border-radius: 0; }
      .c-thumbnail .c-thumbnail__duration { display: none; }
    </style>`;

    writeFileSync(page, html.replace('</head>', `${style}</head>`));
    execFileSync(
      CHROME,
      [
        '--headless',
        `--user-data-dir=${join(workDir, 'chrome')}`,
        '--window-size=1200,630',
        '--virtual-time-budget=15000',
        `--screenshot=${png}`,
        pathToFileURL(page).href,
      ],
      { stdio: 'ignore' },
    );
    mkdirSync(outDir, { recursive: true });
    execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '85', png, '--out', join(outDir, 'thumb_01.jpg')], {
      stdio: 'ignore',
    });
    console.log(`public/assets/img/${id}/thumb_01.jpg`);
  }
} finally {
  rmSync(workDir, { recursive: true, force: true });
}
