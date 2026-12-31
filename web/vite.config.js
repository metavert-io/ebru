// The page: `npx vite web` to work on it (127.0.0.1 only), `npx vite build web` for web/dist, a static site.
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { daedala } from 'daedala/vite';

// (daedala/vite lets the dev server read `<root>/web` instead of the project when a project has no plugins: named here)
const project = fileURLToPath(new URL('..', import.meta.url));

// The picture a link shows when it is shared needs the site's whole address: SITE_URL=https://example.com/ebru/ npm run build
const card = site => ({ name: 'ebru:card', transformIndexHtml: () => !site ? [] : [['og:title', 'Ebru'], ['og:description', 'Turkish marbling, live in the page: colour thrown on a bath, drawn with needle and comb, lifted off on paper. Watch six patterns made, or make your own.'], ['og:type', 'website'], ['og:url', site], ['og:image', new URL('card.jpg', site).href], ['og:image:width', '1200'], ['og:image:height', '630'], ['og:image:alt', 'A tray of marbled colour on a wooden table, seen from above']].map(([property, content]) => ({ tag: 'meta', attrs: { property, content }, injectTo: 'head' })).concat({ tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' }, injectTo: 'head' }) });

export default defineConfig({
  root: new URL('.', import.meta.url).pathname,
  base: './',
  plugins: [daedala(), card(process.env.SITE_URL)],
  resolve: { dedupe: ['daedala'] },
  server: { host: '127.0.0.1', port: 4465, strictPort: true, fs: { allow: [project] } },
  preview: { host: '127.0.0.1', port: 4466, strictPort: true },
  build: { target: 'esnext', outDir: 'dist', emptyOutDir: true, chunkSizeWarningLimit: 4000 },
});
