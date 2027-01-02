import { useLayoutEffect, useRef } from 'react'
import { isReturning } from '../../lib/projectTransition'

// Tło Hero: rozrzucone punkty połączone przypadkowymi liniami układają się w równą siatkę,
// wyrównaną do krawędzi kolumny strony (tych samych, na których stoją kafelki niżej).
// Po ułożeniu przebiega po niej jeden impuls i animacja się kończy — pętla nie działa w tle.
//
// Siatka wypełnia całą sekcję, a pod tekstem blednie. Gdzie dokładnie, wynika z maski
// liczonej z prawdziwych prostokątów wierszy tekstu i przycisków (TEXT), więc po zmianie
// hasła nie trzeba nic dostrajać.
//
// Komponent renderuje wyłącznie <canvas>; prerender działa w gołym Node, więc cała logika
// siedzi w efekcie.
const COLOR = '#C4992A'
const TEXT = 'h1 span, p, a'
const SETTLED = 1950 // ms: wszystkie punkty na miejscu
const END = 5200 // ms: impuls dobiegł do krawędzi, koniec rysowania
const LINK_DISTANCE = 80
const COLUMN = 1120
const LINE_ALPHA = 0.34
const DOT_ALPHA = 0.8
const MASK_SCALE = 6 // px: bok jednego pola maski
const BOTTOM_FADE = 70 // px: linie gasną przed końcem sekcji

// Ile siatki zostaje bezpośrednio pod tekstem (0–1) i jak daleko od niego wraca do pełnej siły.
// Na telefonie mniej, bo linie przechodzą przez drobniejszy tekst.
const UNDER_TEXT = { desktop: 0.3, mobile: 0.165 }
const UNDER_TEXT_MOVING = 0.5
const TEXT_FADE = { desktop: 110, mobile: 50 }

const clamp = (v) => Math.min(1, Math.max(0, v))
const smooth = (v) => v * v * (3 - 2 * v)
const random = (i, k) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5
  return v - Math.floor(v)
}

function HeroGrid() {
  const ref = useRef(null)

  useLayoutEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches || isReturning()
    const settled = document.createElement('canvas') // ułożona siatka, rysowana raz
    let width = 0
    let height = 0
    let size = 'desktop'
    let points = []
    let settledReady = false
    let visible = [] // maska: 0 przy tekście, 1 z dala od niego
    let maskCols = 0
    let maskRows = 0
    let underText = 0
    let cols = 0
    let rows = 0
    let start = 0
    let frame = 0
    let done = still
    let active = true

    // Prostokąty wierszy tekstu i przycisków względem canvasa.
    const textBoxes = () => {
      const origin = canvas.getBoundingClientRect()
      const range = document.createRange()
      return [...canvas.parentElement.querySelectorAll(TEXT)].flatMap((el) => {
        range.selectNodeContents(el)
        const rects = el.matches('a') ? [el.getBoundingClientRect()] : [...range.getClientRects()]
        return rects.map((r) => ({
          left: r.left - origin.left,
          right: r.right - origin.left,
          top: r.top - origin.top + r.height * 0.1,
          bottom: r.bottom - origin.top - r.height * 0.1,
        }))
      })
    }

    const measureMask = () => {
      settledReady = false
      maskCols = Math.ceil(width / MASK_SCALE)
      maskRows = Math.ceil(height / MASK_SCALE)
      const boxes = textBoxes()
      visible = new Float32Array(maskCols * maskRows)
      for (let row = 0; row < maskRows; row++) {
        for (let col = 0; col < maskCols; col++) {
          const x = (col + 0.5) * MASK_SCALE
          const y = (row + 0.5) * MASK_SCALE
          let distance = Infinity
          for (const b of boxes) {
            const dx = Math.max(b.left - x, 0, x - b.right)
            const dy = Math.max(b.top - y, 0, y - b.bottom)
            distance = Math.min(distance, Math.hypot(dx, dy))
          }
          visible[row * maskCols + col] = smooth(clamp(distance / TEXT_FADE[size]))
        }
      }
    }

    const measure = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      width = canvas.clientWidth
      height = canvas.clientHeight
      size = width < 768 ? 'mobile' : 'desktop'
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const column = Math.min(COLUMN, width - 48)
      const step = column / (size === 'mobile' ? 8 : 24)
      const left = (width - column) / 2
      const x0 = (left % step) - step
      cols = Math.ceil((width - x0) / step) + 1
      rows = Math.ceil(height / step) + 1
      points = Array.from({ length: cols * rows }, (_, i) => {
        const x = i % cols
        const y = (i - x) / cols
        return {
          fromX: random(i, 1) * width,
          fromY: random(i, 2) * height,
          toX: x0 + x * step,
          toY: (y + 0.35) * step,
          delay: random(i, 3) * 300 + Math.abs(x / cols - 0.5) * 900,
        }
      })
      measureMask()
    }

    // Ile siatki widać w danym miejscu. Liczone osobno dla każdego odcinka, bo nakładanie
    // maski na cały canvas w każdej klatce (destination-in) pogarszało TBT w Lighthouse.
    const visibilityAt = (x, y) => {
      const col = Math.min(maskCols - 1, Math.max(0, Math.floor(x / MASK_SCALE)))
      const row = Math.min(maskRows - 1, Math.max(0, Math.floor(y / MASK_SCALE)))
      const away = visible[row * maskCols + col]
      return (underText + (1 - underText) * away) * clamp((height - y) / BOTTOM_FADE)
    }

    const line = (x1, y1, x2, y2, strength) => {
      const alpha = strength * visibilityAt((x1 + x2) / 2, (y1 + y2) / 2)
      if (alpha < 0.02) return
      ctx.globalAlpha = alpha
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.stroke()
    }

    // Linia siatki w dwóch połówkach, żeby krycie zmieniało się płynnie przy tekście.
    const gridLine = (a, b) => {
      const strength = LINE_ALPHA * Math.min(a.q, b.q)
      const x = (a.x + b.x) / 2
      const y = (a.y + b.y) / 2
      line(a.x, a.y, x, y, strength)
      line(x, y, b.x, b.y, strength)
    }

    // Przypadkowe połączenia: im bliżej celu, tym słabsze. Punkty są podzielone na kratki
    // o boku LINK_DISTANCE, żeby każdy sprawdzał tylko sąsiadów, a nie wszystkie pozostałe.
    const drawLinks = () => {
      const cells = new Map()
      const perRow = Math.ceil(width / LINK_DISTANCE) + 4
      const cellOf = (p) =>
        (Math.floor(p.y / LINK_DISTANCE) + 1) * perRow + Math.floor(p.x / LINK_DISTANCE) + 2
      points.forEach((p, i) => {
        const key = cellOf(p)
        if (!cells.has(key)) cells.set(key, [])
        cells.get(key).push(i)
      })
      points.forEach((p, i) => {
        if (p.q === 1) return
        const key = cellOf(p)
        for (let dy = -perRow; dy <= perRow; dy += perRow) {
          for (let dx = -1; dx <= 1; dx++) {
            for (const j of cells.get(key + dy + dx) ?? []) {
              if (j <= i) continue
              const s = points[j]
              const d = Math.hypot(p.x - s.x, p.y - s.y)
              if (d < LINK_DISTANCE) {
                line(p.x, p.y, s.x, s.y, 0.7 * (1 - p.q) * (1 - d / LINK_DISTANCE))
              }
            }
          }
        }
      })
    }

    const drawGrid = (t) => {
      // W ruchu punkty przelatują też za tekstem, potem ustępują mu miejsca.
      const settling = 1 - clamp((t - 1100) / (SETTLED - 1100))
      underText = UNDER_TEXT[size] + (UNDER_TEXT_MOVING - UNDER_TEXT[size]) * settling
      for (const p of points) {
        p.q = smooth(clamp((t - p.delay) / 1100))
        p.x = p.fromX + (p.toX - p.fromX) * p.q
        p.y = p.fromY + (p.toY - p.fromY) * p.q
      }

      if (t < SETTLED) drawLinks()

      // Linie siatki: pojawiają się, gdy oba końce dochodzą na miejsce.
      points.forEach((p, i) => {
        const right = i % cols < cols - 1 ? points[i + 1] : null
        const below = points[i + cols]
        if (right) gridLine(p, right)
        if (below) gridLine(p, below)
      })

      const dots = DOT_ALPHA * clamp(t / 300)
      for (const p of points) {
        ctx.globalAlpha = dots * visibilityAt(p.x, p.y)
        ctx.beginPath()
        ctx.arc(p.x, p.y, 1.9, 0, 7)
        ctx.fill()
      }
    }

    // Impuls biegnie co drugim rzędem i przygasa za tekstem tak samo jak siatka.
    const drawPulse = (t) => {
      for (let r = 0; r < rows; r += 2) {
        const y = points[r * cols].toY
        const x = ((t - SETTLED) / (END - SETTLED)) * (width + 500) - 300 - random(r, 9) * 200
        ctx.globalAlpha = visibilityAt(x + 17, y)
        ctx.fillRect(x, y - 1.5, 34, 3)
      }
    }

    const draw = (t) => {
      ctx.clearRect(0, 0, width, height)
      if (!visible.length) return
      ctx.strokeStyle = COLOR
      ctx.fillStyle = COLOR
      ctx.lineWidth = 1

      if (t < SETTLED) {
        drawGrid(t)
        return
      }
      if (!settledReady) {
        drawGrid(END)
        settled.width = canvas.width
        settled.height = canvas.height
        settled.getContext('2d').drawImage(canvas, 0, 0)
        settledReady = true
      } else {
        ctx.globalAlpha = 1
        ctx.drawImage(settled, 0, 0, width, height)
      }
      if (t < END) drawPulse(t)
    }

    const loop = (now) => {
      if (!start) {
        start = now
        measure()
      }
      const t = now - start
      if (t < END) {
        draw(t)
        frame = requestAnimationFrame(loop)
      } else {
        done = true
        draw(END)
      }
    }

    if (still) {
      measure()
      draw(END)
    } else frame = requestAnimationFrame(loop)

    const observer = new ResizeObserver(() => {
      if (!width || (canvas.clientWidth === width && canvas.clientHeight === height)) return
      measure()
      if (done) draw(END)
    })
    observer.observe(canvas)

    // Po podmianie fontu wiersze mają inną szerokość, więc maska jest liczona od nowa.
    document.fonts?.ready.then(() => {
      if (!active || !width) return
      measureMask()
      if (done) draw(END)
    })

    return () => {
      active = false
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 h-full w-full" />
}

export default HeroGrid
