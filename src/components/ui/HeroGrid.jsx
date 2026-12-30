import { useLayoutEffect, useRef } from 'react'
import { isReturning } from '../../lib/projectTransition'

// Tło Hero: rozrzucone punkty połączone przypadkowymi liniami układają się w równą siatkę,
// wyrównaną do krawędzi kolumny strony (tych samych, na których stoją kafelki niżej).
// Po ułożeniu przebiega po niej jeden impuls i animacja się kończy — pętla nie działa w tle.
//
// Komponent renderuje wyłącznie <canvas>; prerender działa w gołym Node, więc cała logika
// siedzi w efekcie.
const COLOR = '#C4992A'
const SETTLED = 1950 // ms: wszystkie punkty na miejscu
const END = 5200 // ms: impuls dobiegł do krawędzi, koniec rysowania
const LINK_DISTANCE = 120
const COLUMN = 1120

const clamp = (v) => Math.min(1, Math.max(0, v))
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
    let width = 0
    let height = 0
    let points = []
    let cols = 0
    let rows = 0
    let start = 0
    let frame = 0
    let done = still

    const measure = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const column = Math.min(COLUMN, width - 48)
      const step = column / (width < 768 ? 5 : 12)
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
    }

    // Środek zostaje pusty: tam stoi tekst i decyduje kontrast.
    const visibility = (x, y) => {
      const a = Math.abs(x - width / 2) / Math.min(width / 2, width < 768 ? width / 2 : 520)
      const b = Math.abs(y - height / 2) / (height / 2)
      return clamp(Math.max((a - 0.8) * 3, (b - 0.8) * 4))
    }

    const line = (a, b, alpha) => {
      if (alpha < 0.02) return
      ctx.globalAlpha = alpha
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(b.x, b.y)
      ctx.stroke()
    }

    const draw = (t) => {
      const fadeIn = clamp(t / 300)
      ctx.clearRect(0, 0, width, height)
      ctx.strokeStyle = COLOR
      ctx.fillStyle = COLOR
      ctx.lineWidth = 1

      for (const p of points) {
        const q = clamp((t - p.delay) / 1100)
        p.q = q * q * (3 - 2 * q)
        p.x = p.fromX + (p.toX - p.fromX) * p.q
        p.y = p.fromY + (p.toY - p.fromY) * p.q
        p.v = visibility(p.x, p.y) * fadeIn
      }

      for (let i = 0; i < points.length; i++) {
        const p = points[i]
        // Przypadkowe połączenia: im bliżej celu, tym słabsze.
        if (p.q < 1 && p.v > 0) {
          for (let j = 0; j < points.length; j++) {
            if (j === i) continue
            const s = points[j]
            const d = Math.hypot(p.x - s.x, p.y - s.y)
            if (d < LINK_DISTANCE) line(p, s, 0.35 * (1 - p.q) * p.v * (1 - d / LINK_DISTANCE))
          }
        }
        // Linie siatki: pojawiają się, gdy oba końce dochodzą na miejsce.
        const right = i % cols < cols - 1 ? points[i + 1] : null
        const below = points[i + cols]
        if (right) line(p, right, 0.34 * Math.min(p.q, right.q) * Math.min(p.v, right.v))
        if (below) line(p, below, 0.34 * Math.min(p.q, below.q) * Math.min(p.v, below.v))
      }

      for (const p of points) {
        if (p.v < 0.02) continue
        ctx.globalAlpha = 0.85 * p.v
        ctx.beginPath()
        ctx.arc(p.x, p.y, 2.1, 0, 7)
        ctx.fill()
      }

      if (t > SETTLED && t < END) {
        for (let r = 0; r < rows; r++) {
          const y = points[r * cols].toY
          const x = ((t - SETTLED) / (END - SETTLED)) * (width + 500) - 300 - random(r, 9) * 200
          ctx.globalAlpha = visibility(x + 16, y)
          ctx.fillRect(x, y - 1.5, 34, 3)
        }
      }
      ctx.globalAlpha = 1
    }

    const loop = (now) => {
      start = start || now
      const t = now - start
      if (t < END) {
        draw(t)
        frame = requestAnimationFrame(loop)
      } else {
        done = true
        draw(END)
      }
    }

    measure()
    if (still) draw(END)
    else frame = requestAnimationFrame(loop)

    const observer = new ResizeObserver(() => {
      if (canvas.clientWidth === width && canvas.clientHeight === height) return
      measure()
      if (done) draw(END)
    })
    observer.observe(canvas)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 h-full w-full" />
}

export default HeroGrid
