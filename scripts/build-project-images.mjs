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
// Lżejsze wersje na czystej bieli dla kafelków strony głównej (białe tło kafelka).
const tileDir = join(outDir, 'kafle')
mkdirSync(tileDir, { recursive: true })
const TILE_WIDTH = 800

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

// Rendery z Blendera (scripts/render-project-images.py) mają przezroczyste tło z czarnym
// cieniem w kanale alfa. Podkładamy kolor `surface`, a cień ocieplamy — czarny na
// kremowym wygląda jak zabrudzenie. Obrazy bez alfy (z generatora) przechodzą bez zmian.
const SURFACE = [250, 250, 248]
const SHADOW = [84, 66, 40]
async function loadSource(path, base = SURFACE) {
  if (!(await sharp(path).metadata()).hasAlpha) return sharp(path)
  const { data, info } = await sharp(path).raw().toBuffer({ resolveWithObject: true })
  const out = Buffer.alloc(info.width * info.height * 3)
  for (let i = 0, o = 0; i < data.length; i += 4, o += 3) {
    const a = data[i + 3] / 255
    // Odejmujemy śladową mgiełkę na całej podłodze (~3%), żeby tło było równe.
    const k = a > 0.98 ? 1 : Math.max(0, (a - 0.03) / 0.97)
    for (let c = 0; c < 3; c++) {
      const color = a > 0.98 ? data[i + c] : Math.max(data[i + c], SHADOW[c])
      out[o + c] = Math.round(color * k + base[c] * (1 - k))
    }
  }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 3 } })
}

// Obrazy z generatora mają kremowe tło wypalone w pikselach: mierzymy je w rogu
// i rozjaśniamy kanały tak, żeby tło wyszło równo białe.
async function loadOnWhite(path) {
  if ((await sharp(path).metadata()).hasAlpha) return loadSource(path, [255, 255, 255])
  const { channels } = await sharp(path).extract({ left: 0, top: 0, width: 60, height: 60 }).stats()
  return sharp(path).linear(channels.slice(0, 3).map((c) => 255 / (c.mean - 0.6)), [0, 0, 0])
}

for (const file of files) {
  const { name } = parse(file)
  const out = join(outDir, `${name}.webp`)

  // withoutEnlargement: gdyby ktoś wrzucił grafikę mniejszą niż TARGET_WIDTH,
  // nie rozciągamy jej (rozmycie), tylko zostawiamy oryginalny rozmiar.
  await (await loadSource(join(srcDir, file)))
    .resize({ width: TARGET_WIDTH, withoutEnlargement: true })
    .webp({ quality: QUALITY })
    .toFile(out)

  await sharp(await (await loadOnWhite(join(srcDir, file))).png().toBuffer())
    .resize({ width: TILE_WIDTH, withoutEnlargement: true })
    .webp({ quality: QUALITY })
    .toFile(join(tileDir, `${name}.webp`))

  const { width, height } = await sharp(out).metadata()
  const kb = (readFileSync(out).length / 1024).toFixed(1)
  console.log(`OK → public/projects/${name}.webp (${width}×${height}, ${kb} KB)`)
}

console.log(`\nGotowe: ${files.length} ${files.length === 1 ? 'grafika' : 'grafik'}.`)
console.log('Podepnij ścieżki w src/data/projects.js (pola image / imageWide / imageAlt).')
