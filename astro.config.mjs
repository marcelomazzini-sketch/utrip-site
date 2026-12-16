// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import vercel from '@astrojs/vercel';
import sitemap from '@astrojs/sitemap';
import keystatic from '@keystatic/astro';

export default defineConfig({
  site: process.env.SITE_URL || 'https://utrip-site.vercel.app',
  // Páginas são pré-renderizadas (estáticas). Só o painel /keystatic e sua API rodam no servidor.
  output: 'static',
  adapter: vercel(),
  integrations: [react(), keystatic(), sitemap({ filter: (page) => !page.includes('/keystatic') })],
  devToolbar: { enabled: false },
});
