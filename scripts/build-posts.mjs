// Renderuje wpisy bloga z content/blog/*.md do src/data/posts.generated.js.
//
// Dlaczego przez plik pośredni, a nie import Markdown w komponencie: src/lib/routes.js
// (źródło prawdy o trasach) jest importowany GOŁYM Node — przez scripts/prerender.mjs
// i scripts/build-sitemap.mjs, bez Vite i bez bundlera. Taki import nie przełknie
// pluginu markdownowego ani JSX. Dlatego Markdown zamieniamy na czysty ESM na etapie
// builda, a przeglądarka i prerender dostają gotowy HTML.
//
// Uruchom (przed `vite build`): node scripts/build-posts.mjs
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join } from 'node:path'
import matter from 'gray-matter'
import MarkdownIt from 'markdown-it'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const contentDir = join(root, 'content', 'blog')
const outFile = join(root, 'src', 'data', 'posts.generated.js')

// pathToFileURL poprawnie koduje spacje w ścieżce („PROJEKTY KZ 2026").
const { projects } = await import(
  pathToFileURL(join(root, 'src', 'data', 'projects.js')).href
)
const projectSlugs = new Set(projects.map((p) => p.slug))

const md = new MarkdownIt({
  // Surowy HTML jest włączony, bo wpisy zawierają schematy rysowane inline w SVG
  // (<figure><svg>…). Markdown sam tego nie potrafi, a schemat obok tekstu tłumaczy
  // mechanizm lepiej niż akapit. Bezpieczne: źródłem są pliki z tego repo, nie input
  // użytkownika — ta sama zasada, na której stoi dangerouslySetInnerHTML w BlogPost.jsx.
  html: true,
  linkify: true,
  typographer: false, // polskie cudzysłowy „" wpisujemy wprost, bez automatycznej zamiany
})

// Linki zewnętrzne otwierane w nowej karcie — spójnie z liveUrl w ProjectDetail.jsx.
md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  const href = tokens[idx].attrGet('href') ?? ''
  if (/^https?:\/\//.test(href)) {
    tokens[idx].attrSet('target', '_blank')
    tokens[idx].attrSet('rel', 'noopener noreferrer')
  }
  return self.renderToken(tokens, idx, options)
}

const REQUIRED = ['slug', 'title', 'date', 'lead', 'excerpt']
const EXCERPT_MAX = 160
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

// Walidacja rzuca wyjątkiem — lepiej wywalić build głośno niż opublikować wpis
// bez daty (psuje JSON-LD) albo ze slugiem, który nie zgadza się z trasą.
function validate(data, file) {
  const fail = (msg) => {
    throw new Error(`[${file}] ${msg}`)
  }

  for (const key of REQUIRED) {
    if (!data[key] || String(data[key]).trim() === '') {
      fail(`brak wymaganego pola „${key}" we frontmatterze`)
    }
  }
  if (!SLUG_RE.test(data.slug)) {
    fail(`slug „${data.slug}" musi być kebab-case bez polskich znaków (a-z, 0-9, -)`)
  }
  if (!DATE_RE.test(data.date)) {
    fail(`data „${data.date}" musi być w formacie YYYY-MM-DD (w cudzysłowie w YAML)`)
  }
  if (Number.isNaN(Date.parse(data.date))) {
    fail(`data „${data.date}" nie jest poprawną datą`)
  }
  if (data.excerpt.length > EXCERPT_MAX) {
    fail(
      `excerpt ma ${data.excerpt.length} znaków, limit to ${EXCERPT_MAX} ` +
        `(trafia do <meta name="description">, Google i tak utnie dłuższy)`,
    )
  }
  if (data.project && !projectSlugs.has(data.project)) {
    fail(
      `project „${data.project}" nie istnieje w src/data/projects.js ` +
        `(dostępne: ${[...projectSlugs].join(', ')})`,
    )
  }
  if (data.tags && !Array.isArray(data.tags)) {
    fail('tags musi być listą, np. [Supabase, Migracje]')
  }
}

// ~200 słów na minutę — próg czytania tekstu technicznego po polsku.
//
// Wycinamy bloki HTML (schematy SVG, ramki promptu) ZANIM policzymy słowa: współrzędne
// i atrybuty rysunku to setki „słów", których nikt nie czyta, a bez tego czas czytania
// wychodzi kilkukrotnie zawyżony. Podpisy pod schematami też znikają — to kilka sekund,
// a próba ich zachowania wymagałaby parsera HTML dla marginalnego zysku.
const readingTime = (markdown) => {
  const prose = markdown
    .replace(/<[a-z][\s\S]*?<\/[a-z][a-z0-9]*>/gi, ' ') // bloki HTML z zamknięciem
    .replace(/<[^>]+>/g, ' ') // pojedyncze znaczniki
    .trim()
  return Math.max(1, Math.round(prose.split(/\s+/).length / 200))
}

if (!existsSync(contentDir)) {
  throw new Error(
    `Brak katalogu ${contentDir}. Wpisy bloga trzymamy w content/blog/*.md.`,
  )
}

const files = readdirSync(contentDir)
  .filter((f) => f.endsWith('.md'))
  .sort()

const posts = []
const seen = new Map()

for (const file of files) {
  const raw = readFileSync(join(contentDir, file), 'utf8')
  const { data, content } = matter(raw)

  validate(data, file)

  if (seen.has(data.slug)) {
    throw new Error(
      `[${file}] slug „${data.slug}" jest już użyty w ${seen.get(data.slug)} — ` +
        `slugi muszą być unikalne, bo wyznaczają trasę /blog/:slug`,
    )
  }
  seen.set(data.slug, file)

  const html = md.render(content)

  // Pusta linia wewnątrz <svg> kończy dla Markdowna blok HTML — parser wstrzykuje
  // wtedy <p> pomiędzy kształty i rysunek rozpada się na tekst ułożony pionowo.
  // Objaw jest mylący (schemat „znika", choć markup wygląda poprawnie), więc lepiej
  // zatrzymać build z konkretną instrukcją, niż wypuścić rozsypany schemat.
  for (const svg of html.match(/<svg[\s\S]*?<\/svg>/g) ?? []) {
    if (svg.includes('<p>')) {
      throw new Error(
        `[${file}] Markdown wstrzyknął <p> do wnętrza <svg> — usuń puste linie ` +
          `między elementami rysunku (wewnątrz <svg> nie może być pustych linii).`,
      )
    }
  }

  posts.push({
    slug: data.slug,
    title: data.title,
    date: data.date,
    tags: data.tags ?? [],
    project: data.project ?? null,
    lead: data.lead.trim(),
    excerpt: data.excerpt.trim(),
    readingTime: readingTime(content),
    html,
  })
}

// Najnowsze na górze — kolejność na liście /blog bierze się stąd, nie z komponentu.
posts.sort((a, b) => b.date.localeCompare(a.date))

// Sentinel 'Wszystkie' jak w categories w src/data/projects.js. Tam lista jest ręczna
// (zbiór kategorii jest stały), tu wyliczamy ją z wpisów — rośnie z każdym nowym tagiem.
const tags = ['Wszystkie', ...new Set(posts.flatMap((p) => p.tags))]

const banner = `// PLIK GENEROWANY — nie edytuj ręcznie, zmiany zostaną nadpisane.
// Źródło: content/blog/*.md · Regeneracja: node scripts/build-posts.mjs
//
// Pole \`html\` jest wstrzykiwane przez dangerouslySetInnerHTML w BlogPost.jsx.
// Jest to bezpieczne, bo treść pochodzi z plików w tym repo, a nie od użytkownika.
`

const body = `${banner}
export const posts = ${JSON.stringify(posts, null, 2)}

export const tags = ${JSON.stringify(tags, null, 2)}
`

mkdirSync(dirname(outFile), { recursive: true })
writeFileSync(outFile, body, 'utf8')

console.log(
  `OK → src/data/posts.generated.js (${posts.length} ${
    posts.length === 1 ? 'wpis' : 'wpisy/ów'
  }, ${tags.length - 1} tagów)`,
)
