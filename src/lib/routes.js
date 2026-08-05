// Jedno źródło prawdy o trasach — konsumowane przez prerender (scripts/prerender.mjs)
// i generator sitemapy (scripts/build-sitemap.mjs). Dzięki temu lista stron do
// wygenerowania i lista URL-i w sitemapie nie mogą się rozjechać.
//
// `sitemap: false` = strona jest prerenderowana (ma własny plik HTML), ale NIE trafia
// do sitemap.xml, bo niesie <meta robots="noindex"> — noindex w sitemapie to błąd
// raportowany w Google Search Console.
import { projects } from '../data/projects.js'
// Plik generowany przez scripts/build-posts.mjs z content/blog/*.md — dlatego `npm run
// posts` musi iść jako pierwsze w łańcuchu builda.
import { posts } from '../data/posts.generated.js'

export const routes = [
  { path: '/', priority: '1.0', changefreq: 'monthly', sitemap: true },
  { path: '/portfolio', priority: '0.8', changefreq: 'monthly', sitemap: true },
  ...projects.map((p) => ({
    path: `/portfolio/${p.slug}`,
    priority: '0.6',
    changefreq: 'yearly',
    sitemap: true,
  })),
  { path: '/blog', priority: '0.7', changefreq: 'weekly', sitemap: true },
  // `lastmod` z daty wpisu, nie z daty builda — treść wpisu się nie zmienia przy
  // każdym deployu, a fałszywe „zaktualizowano dziś" obniża zaufanie crawlera.
  ...posts.map((p) => ({
    path: `/blog/${p.slug}`,
    priority: '0.6',
    changefreq: 'yearly',
    sitemap: true,
    lastmod: p.date,
  })),
  { path: '/polityka-prywatnosci', priority: '0.3', changefreq: 'yearly', sitemap: false },
  // Trafia do dist/404.html — Cloudflare Pages serwuje go z prawdziwym statusem 404
  // dla nieznanych adresów (koniec soft-404, które zwracało 200 + stronę główną).
  { path: '/404', sitemap: false },
]
