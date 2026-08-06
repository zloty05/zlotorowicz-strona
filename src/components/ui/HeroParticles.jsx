import { useEffect, useRef } from 'react'

// Animowane tło Hero: dryfujące punkty łączone liniami, gdy są blisko siebie
// („constellation"). Ma budować wrażenie systemu, który pracuje sam — dlatego
// ruch jest wolny i ciągły, bez pulsowania i bez reakcji na kursor.
//
// Canvas, nie SVG: przy ~45 punktach i liniach przeliczanych co klatkę SVG
// oznaczałby kilkaset mutacji DOM na sekundę. Canvas rysuje to jednym przebiegiem.
//
// UWAGA SSG: `scripts/prerender.mjs` woła renderToString w gołym Node — nie ma tam
// window, document ani canvas. Dlatego komponent renderuje wyłącznie <canvas>,
// a CAŁA logika siedzi w useEffect, który podczas prerenderu się nie wykonuje.

// Jedyne źródło prawdy dla wyglądu efektu. Wartości dobrane na żywym podglądzie:
// ma być czytelna faktura, nie „cyber" tapeta. Jeśli tło ma być mocniejsze lub
// słabsze — zmieniaj tutaj, nie w kodzie rysującym.
const CFG = {
  density: 0.000055, // punktów na px² → ~45 pkt przy 1100×740
  minCount: 18,
  maxCount: 60,
  radiusMin: 1.2,
  radiusMax: 2.0,
  speed: 0.18, // px/klatkę; losowe ± w osiach X i Y
  linkDist: 120, // próg odległości, poniżej którego rysujemy linię
  dotAlpha: 0.55,
  lineAlpha: 0.3, // linie celowo bledsze od kropek — inaczej dominuje siatka
  color: '196, 153, 42', // gold #C4992A jako składowe RGB (do rgba() z alfą)
}

const rand = (a, b) => a + Math.random() * (b - a)

function HeroParticles() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    // Sekcja Hero jest kotwicą pozycjonowania (relative) i to jej rozmiaru
    // pilnujemy — canvas ma inset-0, więc zawsze ją wypełnia.
    const host = canvas.parentElement
    if (!host) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let points = []
    let width = 0
    let height = 0
    let rafId = 0
    let running = false
    let onScreen = true

    function buildPoints() {
      // Na wąskich ekranach o połowę mniej punktów: mniej pracy na słabszym CPU,
      // a przy tej szerokości gęsta siatka i tak robi się nieczytelna.
      const narrow = width < 640
      const target = Math.round(width * height * CFG.density * (narrow ? 0.5 : 1))
      const count = Math.max(CFG.minCount, Math.min(CFG.maxCount, target))

      points = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: rand(-CFG.speed, CFG.speed),
        vy: rand(-CFG.speed, CFG.speed),
        r: rand(CFG.radiusMin, CFG.radiusMax),
      }))
    }

    function resize() {
      const rect = host.getBoundingClientRect()
      if (!rect.width || !rect.height) return

      // devicePixelRatio ścięty do 2: na ekranach 3x różnicy nie widać, a liczba
      // pikseli do zamalowania rośnie kwadratowo.
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = Math.round(rect.width)
      height = Math.round(rect.height)

      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      // Rysujemy w jednostkach CSS, skalowanie bierze na siebie transform.
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      buildPoints()
      if (!running) draw() // po resize przy zatrzymanej pętli odśwież statyczną klatkę
    }

    function step() {
      for (const p of points) {
        p.x += p.vx
        p.y += p.vy
        // Odbicie od krawędzi — punkt nigdy nie opuszcza kadru.
        if (p.x < 0) { p.x = 0; p.vx = -p.vx }
        else if (p.x > width) { p.x = width; p.vx = -p.vx }
        if (p.y < 0) { p.y = 0; p.vy = -p.vy }
        else if (p.y > height) { p.y = height; p.vy = -p.vy }
      }
    }

    function drawLines() {
      // Siatka przestrzenna o boku linkDist: punkty dalsze niż jedna komórka nie
      // mogą się połączyć, więc porównujemy tylko komórkę własną i sąsiednie.
      // Przy 45 punktach zysk jest kosmetyczny, ale koszt nie rośnie kwadratowo,
      // gdy canvas rozciąga się na szeroki ekran i punktów przybywa.
      const cell = CFG.linkDist
      const cols = Math.max(1, Math.ceil(width / cell))
      const rows = Math.max(1, Math.ceil(height / cell))
      const grid = new Array(cols * rows)

      for (const p of points) {
        const cx = Math.min(cols - 1, Math.max(0, Math.floor(p.x / cell)))
        const cy = Math.min(rows - 1, Math.max(0, Math.floor(p.y / cell)))
        const key = cy * cols + cx
        if (grid[key]) grid[key].push(p)
        else grid[key] = [p]
      }

      ctx.lineWidth = 1

      for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
          const bucket = grid[gy * cols + gx]
          if (!bucket) continue

          // Połowa sąsiedztwa (dy 0..1, przy dy===0 tylko dx>=0), żeby każdą parę
          // rozpatrzyć dokładnie raz zamiast dwa razy.
          for (let dy = 0; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (dy === 0 && dx < 0) continue
              const nx = gx + dx
              const ny = gy + dy
              if (nx < 0 || nx >= cols || ny >= rows) continue

              const other = grid[ny * cols + nx]
              if (!other) continue

              const sameCell = dx === 0 && dy === 0
              for (let a = 0; a < bucket.length; a++) {
                for (let b = sameCell ? a + 1 : 0; b < other.length; b++) {
                  const p1 = bucket[a]
                  const p2 = other[b]
                  const ddx = p1.x - p2.x
                  const ddy = p1.y - p2.y
                  const dist2 = ddx * ddx + ddy * ddy
                  if (dist2 >= cell * cell) continue

                  const dist = Math.sqrt(dist2)
                  // Im dalej, tym bledsza linia — połączenia gasną płynnie.
                  const alpha = CFG.lineAlpha * (1 - dist / cell)
                  ctx.strokeStyle = `rgba(${CFG.color}, ${alpha.toFixed(3)})`
                  ctx.beginPath()
                  ctx.moveTo(p1.x, p1.y)
                  ctx.lineTo(p2.x, p2.y)
                  ctx.stroke()
                }
              }
            }
          }
        }
      }
    }

    function draw() {
      ctx.clearRect(0, 0, width, height)
      drawLines()

      ctx.fillStyle = `rgba(${CFG.color}, ${CFG.dotAlpha})`
      for (const p of points) {
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    function loop() {
      rafId = requestAnimationFrame(loop)
      step()
      draw()
    }

    function start() {
      if (running || reduceMotion || !onScreen || document.hidden) return
      running = true
      rafId = requestAnimationFrame(loop)
    }

    function stop() {
      if (!running) return
      running = false
      cancelAnimationFrame(rafId)
    }

    resize()

    // prefers-reduced-motion: faktura zostaje, ruch znika. Jedna statyczna klatka
    // jest lepsza niż puste tło — zachowuje kompozycję sekcji.
    if (reduceMotion) {
      draw()
      return () => {}
    }

    // Poza kadrem nie ma czego animować — pętla stoi, CPU odpoczywa.
    const io = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting
        if (onScreen) start()
        else stop()
      },
      { threshold: 0 },
    )
    io.observe(host)

    const ro = new ResizeObserver(resize)
    ro.observe(host)

    // Karta w tle: rAF i tak jest wtedy dławiony, ale po powrocie punkty nie
    // przeskakują, bo pętla była zatrzymana, a nie nadrabiała zaległości.
    const onVisibility = () => {
      if (document.hidden) stop()
      else start()
    }
    document.addEventListener('visibilitychange', onVisibility)

    start()

    return () => {
      stop()
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  )
}

export default HeroParticles
