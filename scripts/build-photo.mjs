// Kadruje public/photo-kacper.jpg → public/photo-kacper-portret.jpg (4:5, portret).
// Uruchom: NODE_OPTIONS="--use-system-ca" node scripts/build-photo.mjs
//
// Operacja JEDNORAZOWA — wynik jest commitowany, więc skrypt NIE wchodzi do łańcucha
// `npm run build`. Zostaje w repo, żeby kadr dało się odtworzyć i skorygować.
// Oryginał (1000×1333, cała sylwetka na wakacyjnym tle) zostaje nietknięty.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import sharp from 'sharp'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const src = join(root, 'public', 'photo-kacper.jpg')
const out = join(root, 'public', 'photo-kacper-portret.jpg')

// Kadr dobrany ręcznie pod TO zdjęcie (twarz w górnej-środkowej części oryginału).
// Cel: twarz i ramiona wypełniają kadr, wakacyjne tło w dużej mierze wypada.
// Po zmianie zdjęcia źródłowego te liczby trzeba dobrać od nowa — patrz podgląd wyniku.
const CROP = { left: 165, top: 250, width: 680, height: 850 } // 680:850 = 4:5

// 800 px szerokości: kontener ma max ~320 px, więc to pokrywa ekrany 2× DPR.
const TARGET_WIDTH = 800

await sharp(src)
  .extract(CROP)
  .resize({ width: TARGET_WIDTH })
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(out)

const { width, height } = await sharp(out).metadata()
const kb = (readFileSync(out).length / 1024).toFixed(1)
console.log(`OK → public/photo-kacper-portret.jpg (${width}×${height}, ${kb} KB)`)
