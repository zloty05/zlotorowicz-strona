// Wejście kafelków: lekko rozrzucone układają się w siatkę, potem złota linia przekreśla
// „przed" i odsłania „po". Ten sam motyw co siatka w Hero — bałagan układa się w porządek.
//
// Zasada: gotowa treść nie może mignąć i zniknąć. Prerender pokazuje kafelki od razu,
// a React startuje chwilę później, więc przy pierwszym wejściu animujemy kafelki będące
// w kadrze tylko wtedy, gdy skrypt z index.html wciąż trzyma je ukryte (klasa `start`,
// najwyżej 1,2 s). Na wolnym łączu po prostu stoją na miejscu. Bez JS nic nie jest ukryte.
import { isReturning } from './projectTransition'

const random = (i, k) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5
  return v - Math.floor(v)
}

const inView = (el) => {
  const r = el.getBoundingClientRect()
  return r.bottom > 0 && r.top < window.innerHeight
}

export function animateTiles(root) {
  const html = document.documentElement
  const early = html.classList.contains('start')
  const firstLoad = !html.dataset.ready
  html.classList.remove('start')

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || isReturning()) return undefined

  const tiles = [...root.querySelectorAll('[data-tile]')]
  const animated = tiles.filter((t) => !firstLoad || early || !inView(t))
  const phone = window.innerWidth < 768
  const running = []
  const started = performance.now()
  let column = 0
  let last = 0

  animated.forEach((t) => {
    t.style.opacity = '0'
  })

  const play = (el, frames, options) => {
    if (el) running.push(el.animate(frames, { fill: 'backwards', ...options }))
  }

  const enter = (tile) => {
    const i = tiles.indexOf(tile)
    const now = performance.now()
    if (now - last > 250) column = 0
    last = now
    // Pierwsze kafelki czekają, aż siatka w Hero zacznie się układać.
    const delay = (now - started < 300 ? 250 : 0) + (column++ % 4) * 70
    const spread = phone ? 0.35 : 1
    const x = (random(i, 4) - 0.5) * 170 * spread
    const y = (26 + random(i, 5) * 60) * spread
    const angle = (random(i, 6) - 0.5) * 13 * spread

    tile.style.opacity = ''
    play(
      tile,
      [
        { opacity: 0, transform: `translate(${x}px, ${y}px) rotate(${angle}deg)` },
        { opacity: 1, offset: 0.18 },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 620, delay, easing: 'cubic-bezier(.25,.8,.25,1)' },
    )
    const strike = tile.querySelector('[data-strike]')
    if (strike) {
      play(strike, [{ transform: 'scaleX(0)' }, { transform: 'none' }], {
        duration: 380,
        delay: delay + 480,
        easing: 'cubic-bezier(.5,0,.1,1)',
      })
      play(tile.querySelector('[data-after]'), [{ opacity: 0 }, { opacity: 1 }], {
        duration: 260,
        delay: delay + 680,
      })
    }
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        observer.unobserve(entry.target)
        enter(entry.target)
      })
    },
    { threshold: 0.04 },
  )
  animated.forEach((t) => observer.observe(t))

  return () => {
    observer.disconnect()
    running.forEach((a) => a.cancel())
    animated.forEach((t) => {
      t.style.opacity = ''
    })
  }
}
