// Prerender (SSG): generuje osobny statyczny plik HTML dla każdej trasy, żeby
// crawler dostał pełną treść i WŁASNE meta tagi bez wykonywania JS.
//
// Uruchamiany PO `vite build` (potrzebuje dist/index.html jako szablonu z już
// wstrzykniętymi, zahashowanymi ścieżkami assetów) i PO `vite build --config
// vite.ssg.config.js` (potrzebuje dist-ssg/entry-ssg.js).
//
// Uruchom: node scripts/prerender.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')

// pathToFileURL, nie ręczne sklejanie 'file://' + ścieżka: katalog projektu zawiera
// spacje („PROJEKTY KZ 2026"), które muszą być zakodowane procentowo, żeby import()
// dostał poprawny URL.
const entryUrl = pathToFileURL(join(root, 'dist-ssg', 'entry-ssg.js')).href
const { render, routes } = await import(entryUrl)

const template = readFileSync(join(dist, 'index.html'), 'utf8')

if (!template.includes('<div id="root"></div>')) {
  throw new Error('Szablon dist/index.html nie zawiera <div id="root"></div>.')
}

// React 19 wynosi hoistable tagi na POCZĄTEK markupu. Zdejmujemy je z przodu stringa
// dopóki pasują — reszta to treść <body>.
const HOISTABLE =
  /^\s*(<title>[\s\S]*?<\/title>|<meta\b[^>]*?\/?>|<link\b[^>]*?\/?>|<script type="application\/ld\+json">[\s\S]*?<\/script>)/

function splitHead(markup) {
  let head = ''
  let body = markup
  let m
  while ((m = body.match(HOISTABLE))) {
    head += m[1]
    body = body.slice(m[0].length)
  }
  return { head, body }
}

for (const { path } of routes) {
  const { head, body } = splitHead(render(path))

  // Zabezpieczenie: brak <title> oznacza, że jakaś strona zgubiła <Seo>. Lepiej
  // wywalić build głośno niż wypuścić HTML z duplikatem canonicala ze strony głównej.
  if (!head.includes('<title>')) {
    throw new Error(`Brak <title> dla trasy ${path} — czy strona renderuje <Seo>?`)
  }

  const html = template
    .replace('</head>', `  ${head}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`)

  // Jednolicie katalog/index.html (dist/portfolio/translatescorm/index.html).
  // Wyjątki: '/' → dist/index.html, '/404' → dist/404.html (Cloudflare Pages serwuje
  // ten plik z prawdziwym statusem 404 dla nieznanych adresów).
  let outFile
  if (path === '/') {
    outFile = join(dist, 'index.html')
  } else if (path === '/404') {
    outFile = join(dist, '404.html')
  } else {
    const outDir = join(dist, ...path.slice(1).split('/'))
    mkdirSync(outDir, { recursive: true })
    outFile = join(outDir, 'index.html')
  }

  writeFileSync(outFile, html, 'utf8')
  console.log(`OK → ${outFile.slice(root.length + 1)}`)
}

console.log(`Prerender zakończony: ${routes.length} stron.`)
