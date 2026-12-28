import { defineConfig } from 'astro/config';

import vercelStatic from '@astrojs/vercel/static';

// https://astro.build/config
export default defineConfig({
  site: 'https://today-recommend-song-popular-song-ranking.vercel.app',
  output: 'static',
  adapter: vercelStatic()
});
