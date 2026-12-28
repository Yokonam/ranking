import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const SITE_DIR = resolve('.vercel/output/static');
const TOP_TILE_COUNT = 8;

const html = readFileSync(join(SITE_DIR, 'index.html'), 'utf8').replaceAll(
  '"/_astro/',
  `"${pathToFileURL(SITE_DIR)}/_astro/`,
);
const rankings = readdirSync('src/data')
  .map((file) => JSON.parse(readFileSync(join('src/data', file), 'utf8')))
  .sort((a, b) => b.id.localeCompare(a.id, undefined, { numeric: true }));
const workDir = mkdtempSync(join(tmpdir(), 'ranking-thumbnails-'));

const shoot = (name, target, extra = '') => {
  const page = join(workDir, `${name}.html`);
  const png = join(workDir, `${name}.png`);
  const outDir = resolve('public/assets/img', name);
  const style = `<style>
    body { visibility: hidden; overflow: hidden; }
    ${target} { position: fixed; inset: 0; z-index: 9; visibility: visible; aspect-ratio: auto; border-radius: 0; }
    .c-thumbnail .c-thumbnail__duration { display: none; }
  </style>`;

  writeFileSync(page, html.replace('</body>', () => `${style}${extra}</body>`));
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
  console.log(`public/assets/img/${name}/thumb_01.jpg`);
};

const pickTopImages = () => {
  const rounds = Math.max(...rankings.map(({ items }) => items.length));
  return Array.from({ length: rounds }, (_, round) => rankings.flatMap(({ items }) => items[round]?.img ?? []))
    .flat()
    .slice(0, TOP_TILE_COUNT);
};

const topExtra = () => {
  const years = `${rankings.at(-1).id}–${rankings[0].id}`;
  return `<style>
    #top-thumbnail { grid-template-columns: repeat(${TOP_TILE_COUNT / 2}, minmax(0, 1fr)); }
    #top-thumbnail .c-thumbnail__year { margin-block: 0.08em 0.14em; }
    #top-thumbnail .c-thumbnail__label:last-child { font-size: 5cqi; }
  </style>
  <script>
    const thumbnail = document.querySelector('.c-thumbnail').cloneNode(true);
    thumbnail.id = 'top-thumbnail';
    const [image, ...rest] = thumbnail.querySelectorAll('img');
    rest.forEach((element) => element.remove());
    image.replaceWith(...${JSON.stringify(pickTopImages())}.map((src) => {
      const tile = image.cloneNode();
      tile.src = src;
      return tile;
    }));
    const setText = (element, text) => {
      element.textContent = text;
      element.dataset.text = text;
    };
    setText(thumbnail.querySelector('.c-thumbnail__year'), '総集編');
    const range = thumbnail.querySelector('.c-thumbnail__label').cloneNode();
    setText(range, '${years}');
    thumbnail.querySelector('.c-thumbnail__caption').append(range);
    document.body.append(thumbnail);
  </script>`;
};

try {
  rankings.forEach(({ id }) => shoot(id, `a[href="/${id}/"] .c-thumbnail`));
  shoot('top', '#top-thumbnail', topExtra());
} finally {
  rmSync(workDir, { recursive: true, force: true });
}
