// Optymalizuje grafiki projektów: assets-src/projects/*.{png,jpg} → public/projects/*.webp
// Uruchom: NODE_OPTIONS="--use-system-ca" npm run graphics
//
// Operacja JEDNORAZOWA (po wygenerowaniu nowych grafik) — wynik jest commitowany,
// więc skrypt NIE wchodzi do łańcucha `npm run build`. Dzięki temu build w chmurze
// Cloudflare nie potrzebuje natywnych binariów sharp. Tak samo działają
// build-photo.mjs i build-og-image.mjs.
//
// Oryginały z generatora (często 2–3 MB) trzymamy w assets-src/ — CELOWO POZA public/,
// bo Vite kopiuje całe public/ do dist/ jeden do jednego. Gdyby leżały w public/,
// 3+ MB nieużywanych PNG lądowałoby w produkcyjnym buildzie.
// assets-src/ jest w .gitignore — do repo trafia tylko lekki WebP.
//
// Prompty do generowania grafik: docs/prompty-grafiki.md
import { readdirSync, readFileSync, existsSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, parse } from 'node:path'
import sharp from 'sharp'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = join(root, 'assets-src', 'projects')
const outDir = join(root, 'public', 'projects')

// 1280 px: najszersze użycie to karta flagship na stronie głównej (~976 px)
// — z zapasem na ekrany 2× DPR przy typowej szerokości karty w siatce.
const TARGET_WIDTH = 1280
const QUALITY = 82

if (!existsSync(srcDir)) {
  mkdirSync(srcDir, { recursive: true })
  console.log(`Utworzono ${srcDir}`)
  console.log('Wrzuć tam grafiki z generatora i uruchom skrypt ponownie.')
  console.log('Prompty: docs/prompty-grafiki.md')
  process.exit(0)
}

const files = readdirSync(srcDir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f))

if (files.length === 0) {
  console.log(`Brak grafik w ${srcDir} — nie ma czego optymalizować.`)
  console.log('Prompty do wygenerowania: docs/prompty-grafiki.md')
  process.exit(0)
}

for (const file of files) {
  const { name } = parse(file)
  const out = join(outDir, `${name}.webp`)

  // withoutEnlargement: gdyby ktoś wrzucił grafikę mniejszą niż TARGET_WIDTH,
  // nie rozciągamy jej (rozmycie), tylko zostawiamy oryginalny rozmiar.
  await sharp(join(srcDir, file))
    .resize({ width: TARGET_WIDTH, withoutEnlargement: true })
    .webp({ quality: QUALITY })
    .toFile(out)

  const { width, height } = await sharp(out).metadata()
  const kb = (readFileSync(out).length / 1024).toFixed(1)
  console.log(`OK → public/projects/${name}.webp (${width}×${height}, ${kb} KB)`)
}

console.log(`\nGotowe: ${files.length} ${files.length === 1 ? 'grafika' : 'grafik'}.`)
console.log('Podepnij ścieżki w src/data/projects.js (pola image / imageWide / imageAlt).')
