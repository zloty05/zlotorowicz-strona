import { useLayoutEffect, useRef } from 'react'
import Typo from '../ui/Typo'

const steps = [
  {
    title: 'Bezpłatna rozmowa',
    desc: 'Opowiadasz o procesie, który Cię boli. Bez zobowiązań i żargonu.',
  },
  {
    title: 'Analiza i propozycja',
    desc: 'Sprawdzam, gdzie tracisz czas, i proponuję rozwiązanie z wyceną.',
  },
  {
    title: 'Budowa',
    desc: 'Buduję etapami, a Ty widzisz postęp na bieżąco.',
  },
  {
    title: 'Wdrożenie i wsparcie',
    desc: 'Dostajesz gotowe narzędzie z dokumentacją. Jestem dostępny, gdy trzeba coś poprawić.',
  },
]

const clamp = (v) => Math.min(1, Math.max(0, v))

// Jedyna sekcja z numerami i linią, bo tylko tu jest kolejność. Złota linia wypełnia się
// razem z przewijaniem; bez JS i przy ograniczonym ruchu jest po prostu pełna.
function Process() {
  const ref = useRef(null)

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const list = ref.current
    const nodes = [...list.querySelectorAll('[data-step]')]
    let frame = 0

    const update = () => {
      frame = 0
      const r = list.getBoundingClientRect()
      const h = window.innerHeight
      const p =
        window.innerWidth < 768
          ? clamp((h * 0.72 - r.top) / r.height)
          : clamp((h * 0.86 - r.top) / (h * 0.42))
      list.style.setProperty('--progress', p)
      nodes.forEach((n, i) => n.toggleAttribute('data-off', p < (i ? i / 3 - 0.004 : 0.001)))
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  // Od środka pierwszego do środka czwartego kółka (4 kolumny z odstępem 28 px).
  const track =
    'absolute bottom-10 left-[17px] top-2 w-0.5 md:bottom-auto md:left-0 md:right-[calc(25%-39px)] md:top-[17px] md:h-0.5 md:w-auto'

  return (
    <section id="proces" className="border-y border-surface-border bg-surface-card">
      <div className="mx-auto max-w-page px-6 py-14 md:py-24">
        <h2 className="heading-2">Od rozmowy do działającego narzędzia</h2>

        <div ref={ref} className="relative mt-7 md:mt-10">
          <span aria-hidden="true" className={`${track} bg-surface-border`} />
          <span
            aria-hidden="true"
            className={`${track} origin-top bg-gold [transform:scaleY(var(--progress,1))] md:origin-left md:[transform:scaleX(var(--progress,1))]`}
          />
          <ol className="grid gap-[26px] md:grid-cols-4 md:gap-7">
            {steps.map((s, i) => (
              // Ostatni krok zasłania na telefonie dalszy ciąg linii.
              <li
                key={s.title}
                className="relative grid grid-cols-[36px_1fr] gap-x-4 last:bg-surface-card md:block md:last:bg-transparent"
              >
                <span
                  data-step
                  aria-hidden="true"
                  className="relative grid h-9 w-9 place-items-center rounded-full border-2 border-gold bg-gold font-bold transition-colors duration-300 data-[off]:border-surface-border data-[off]:bg-surface-card"
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className="mb-1 mt-1.5 text-lg font-bold leading-tight tracking-[-0.01em] md:mt-4">
                    {s.title}
                  </h3>
                  <p className="text-ink-soft">
                    <Typo>{s.desc}</Typo>
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

export default Process
