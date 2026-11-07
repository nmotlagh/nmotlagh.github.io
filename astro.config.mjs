// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://nmotlagh.github.io',
  integrations: [
    mdx(),
    sitemap(),
  ],
  prefetch: { prefetchAll: true },
  // Self-hosted at build time, with size-matched fallbacks so text doesn't shift when the fonts arrive.
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Inter',
      cssVariable: '--font-inter',
      weights: ['400 600'],
      // Italic is rare here; the browser slants the upright face instead of fetching 51 KB more.
      styles: ['normal'],
      subsets: ['latin', 'greek'],
      // Astro's generated fallback for Inter comes out mis-sized (size-adjust 134%), so it is
      // off; 'Inter Fallback' in src/styles/lab.css is Arial with Inter's metrics instead.
      fallbacks: ['Inter Fallback', 'system-ui', 'sans-serif'],
      optimizedFallbacks: false,
    },
    {
      provider: fontProviders.google(),
      name: 'Inter Tight',
      cssVariable: '--font-inter-tight',
      weights: ['500 700'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
  ],
  // Pages merged or retired in the 2026-11 redesign keep their old URLs working.
  redirects: {
    '/news': '/',
    '/faq': '/about/',
    '/experience': '/about/#experience',
    '/artifacts': '/publications/#code',
  },
  // Astro 7 defaults to JSX-style whitespace stripping ('jsx'), which drops the
  // spaces between adjacent inline elements. Keep the HTML-aware compression the
  // site was written against.
  compressHTML: true,
  // Inline the small stylesheets so they don't block first paint.
  build: { inlineStylesheets: 'always' },
  vite: {
    build: {
      // Astro 7's compiler rewrites scoped styles in newer syntax, e.g.
      // `@media (width>=900px)`, which Safari reads only from 16.4. Lower it
      // for Vite's pre-v7 `modules` browser baseline, and keep esbuild (the
      // CSS minifier Astro 5 used) so the stylesheets match the Astro 5 build.
      cssMinify: 'esbuild',
      cssTarget: ['chrome87', 'edge88', 'firefox78', 'safari14'],
    },
  },
});
