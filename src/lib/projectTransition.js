// Przejście kafelek na stronie głównej → podstrona projektu i z powrotem (View Transitions
// API, bez biblioteki). Grafika kafelka rośnie do nagłówka podstrony. Przeglądarka bez
// wsparcia albo z ograniczonym ruchem dostaje zwykłą nawigację.
//
// BrowserRouter nie ma wbudowanej obsługi `viewTransition` (ma ją tylko data router),
// a zmiany trasy commituje asynchronicznie. Dlatego docelowa strona sama zgłasza
// domReady() w useLayoutEffect — dopiero wtedy przeglądarka robi „zdjęcie po".
const NAME = 'projekt'
const MAX_WAIT = 600

let resolveDom = null
let returnPoint = null // { slug, y, link } — skąd użytkownik wyszedł ze strony głównej

const run = (change) => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || reduced) {
    change()
    return
  }
  document.startViewTransition(
    () =>
      new Promise((resolve) => {
        const timer = setTimeout(resolve, MAX_WAIT)
        resolveDom = () => {
          clearTimeout(timer)
          resolve()
        }
        change()
      }),
  )
}

const tileImage = (slug) => document.querySelector(`[data-tile="${slug}"] [data-tile-image]`)

// Do projektu prowadzi kafelek i linki w usługach — pamiętamy, który z nich kliknięto.
const linksTo = (slug) => [...document.querySelectorAll(`main a[href="/portfolio/${slug}"]`)]

const isInView = (el) => {
  const r = el.getBoundingClientRect()
  return r.bottom > 0 && r.top < window.innerHeight
}

// Pobiera dużą grafikę, gdy kursor lub fokus trafi na kafelek — żeby po kliknięciu
// nie rosło puste pole.
export const preloadImage = (src) => {
  if (src) new Image().src = src
}

// onClick dla <Link> prowadzącego do projektu. Ctrl/Cmd/środkowy przycisk zostają
// przeglądarce (nowa karta).
export const openProject = (event, navigate, slug) => {
  if (event.defaultPrevented || event.button !== 0) return
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  returnPoint = { slug, y: window.scrollY, link: linksTo(slug).indexOf(event.currentTarget) }
  const image = tileImage(slug)
  if (image && isInView(image)) image.style.viewTransitionName = NAME
  run(() => navigate(`/portfolio/${slug}`, { state: { fromHome: true } }))
}

export const goBackHome = (navigate) => run(() => navigate(-1))

// Docelowa strona jest w DOM — można kończyć przejście.
export const domReady = () => {
  resolveDom?.()
  resolveDom = null
}

export const isReturning = () => returnPoint !== null

// Powrót na stronę główną: to samo miejsce, fokus na tym samym linku.
// Zwraca true, jeśli pozycja została przywrócona.
export const restoreHome = (navigationType) => {
  const point = returnPoint
  returnPoint = null
  const restored = Boolean(point) && navigationType === 'POP'
  if (restored) {
    window.scrollTo({ top: point.y, behavior: 'instant' })
    const image = tileImage(point.slug)
    if (image && resolveDom && isInView(image)) {
      image.style.viewTransitionName = NAME
      setTimeout(() => {
        image.style.viewTransitionName = ''
      }, 1200)
    }
    linksTo(point.slug)[point.link]?.focus({ preventScroll: true })
  }
  domReady()
  return restored
}
