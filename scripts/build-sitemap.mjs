// Generuje dist/sitemap.xml ze wspólnej listy tras (src/lib/routes.js), tej samej,
// z której korzysta prerender — dzięki temu lista wygenerowanych stron i lista URL-i
// w sitemapie nie mogą się rozjechać.
//
// Zapis idzie do dist/, NIE do public/: `vite build` kopiuje public/ do dist/ zanim
// ten skrypt wystartuje, więc zapis do public/ zostawiłby w dist/ nieświeży plik.
//
// Uruchom (po `vite build`): node scripts/build-sitemap.mjs
import { writeFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const ORIGIN = 'https://zlotorowicz.com'

// pathToFileURL poprawnie koduje spacje w ścieżce („PROJEKTY KZ 2026").
const { routes } = await import(pathToFileURL(join(root, 'src', 'lib', 'routes.js')).href)

const today = new Date().toISOString().slice(0, 10)

// Do sitemapy trafiają tylko strony indeksowalne. Strony z <meta robots="noindex">
// (polityka prywatności, 404) są pomijane — noindex w sitemapie to błąd raportowany
// w Google Search Console.
const indexable = routes.filter((r) => r.sitemap)

// Ukośnik na końcu — Cloudflare Pages serwuje katalog/index.html pod adresem ze
// ukośnikiem i przekierowuje wariant bez niego (308). Sitemapa musi podawać adres
// docelowy, nie przekierowujący. Spójne z canonicalUrl() w src/lib/seo.js.
const withSlash = (path) => (path.endsWith('/') ? path : `${path}/`)

// `lastmod`: data wpisu, jeśli trasa ją niesie (wpisy bloga), inaczej data builda.
// Wpis nie zmienia się przy każdym deployu, więc podawanie „dziś" byłoby nieprawdą.
const body = indexable
  .map(
    ({ path, priority, changefreq, lastmod }) =>
      `  <url>\n` +
      `    <loc>${ORIGIN}${withSlash(path)}</loc>\n` +
      `    <lastmod>${lastmod ?? today}</lastmod>\n` +
      `    <changefreq>${changefreq}</changefreq>\n` +
      `    <priority>${priority}</priority>\n` +
      `  </url>`,
  )
  .join('\n')

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`

writeFileSync(join(root, 'dist', 'sitemap.xml'), xml)
console.log(`OK → dist/sitemap.xml (${indexable.length} URL)`)
