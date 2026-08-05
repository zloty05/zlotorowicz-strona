// Generuje dist/rss.xml z wpisów bloga (src/data/posts.generated.js).
//
// Zapis idzie do dist/, NIE do public/ — tak samo jak sitemapa: `vite build` kopiuje
// public/ do dist/ zanim ten skrypt wystartuje, więc zapis do public/ zostawiłby
// w dist/ nieświeży plik.
//
// Uruchom (po `vite build` i `npm run posts`): node scripts/build-rss.mjs
import { writeFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const ORIGIN = 'https://zlotorowicz.com'
const TITLE = 'Kacper Złotorowicz — Blog'
const DESCRIPTION =
  'Zapiski z pracy nad własnymi projektami — co się zepsuło, dlaczego i co z tego wynika dla firm, które automatyzują swoje procesy.'

// pathToFileURL poprawnie koduje spacje w ścieżce („PROJEKTY KZ 2026").
const { posts } = await import(
  pathToFileURL(join(root, 'src', 'data', 'posts.generated.js')).href
)

// XML nie zna encji HTML poza pięcioma podstawowymi. Treść wpisu (HTML) idzie
// w CDATA, ale tytuły i opisy trafiają wprost do węzłów — te trzeba escapować.
const esc = (s) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

// RFC 822 — format wymagany przez RSS 2.0. Wpisy mają samą datę (bez godziny),
// więc publikujemy je jako południe UTC: bezpieczne w każdej strefie czasowej,
// data nie przeskoczy na sąsiedni dzień.
const rfc822 = (iso) => new Date(`${iso}T12:00:00Z`).toUTCString()

const items = posts
  .map(
    (p) =>
      `    <item>\n` +
      `      <title>${esc(p.title)}</title>\n` +
      `      <link>${ORIGIN}/blog/${p.slug}/</link>\n` +
      `      <guid isPermaLink="true">${ORIGIN}/blog/${p.slug}/</guid>\n` +
      `      <pubDate>${rfc822(p.date)}</pubDate>\n` +
      `      <description>${esc(p.excerpt)}</description>\n` +
      // Pełna treść dla czytników, które ją pokazują. `lead` na początku, bo to
      // streszczenie wpisu — w czytniku pełni tę samą rolę co na stronie.
      `      <content:encoded><![CDATA[<p><strong>${p.lead}</strong></p>\n${p.html}]]></content:encoded>\n` +
      p.tags.map((t) => `      <category>${esc(t)}</category>\n`).join('') +
      `    </item>`,
  )
  .join('\n')

// lastBuildDate z najnowszego wpisu, nie z daty builda — deploy bez nowych treści
// nie powinien wyglądać jak aktualizacja kanału.
const lastBuild = posts.length > 0 ? rfc822(posts[0].date) : new Date().toUTCString()

const xml =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">\n` +
  `  <channel>\n` +
  `    <title>${esc(TITLE)}</title>\n` +
  `    <link>${ORIGIN}/blog/</link>\n` +
  `    <description>${esc(DESCRIPTION)}</description>\n` +
  `    <language>pl-PL</language>\n` +
  `    <lastBuildDate>${lastBuild}</lastBuildDate>\n` +
  `    <atom:link href="${ORIGIN}/rss.xml" rel="self" type="application/rss+xml" />\n` +
  `${items}\n` +
  `  </channel>\n` +
  `</rss>\n`

writeFileSync(join(root, 'dist', 'rss.xml'), xml, 'utf8')
console.log(`OK → dist/rss.xml (${posts.length} wpisów)`)
