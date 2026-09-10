import { motion } from 'framer-motion'
import SectionLabel from '../ui/SectionLabel'
import Button from '../ui/Button'
import HeroParticles from '../ui/HeroParticles'
import { ssrInitial } from '../../lib/motionSSR'
import { bookingLinkProps } from '../../lib/booking'

function Hero() {
  const scrollTo = (id) => (e) => {
    e.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    // Sekcja idzie na pełną szerokość okna (bez max-w), żeby tło sięgało krawędzi
    // ekranu — kolumna tekstu jest dopiero w środku. `relative` czyni z niej kotwicę
    // pozycjonowania dla canvasu, `overflow-hidden` trzyma punkty w kadrze,
    // `isolate` zamyka kontekst z-index, żeby warstwy Hero nie konkurowały z navbarem.
    <section className="relative isolate overflow-hidden">
      <HeroParticles />

      {/* Winieta między tłem a treścią. Radialny gradient wygasza punkty pod
          nagłówkiem (tam decyduje kontrast tekstu), liniowy wtapia dół sekcji
          w kolejną. Kolor = surface #FAFAF8, więc przejście jest niewidoczne. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'radial-gradient(120% 90% at 50% 45%, rgba(250,250,248,0.72) 0%, rgba(250,250,248,0.28) 42%, rgba(250,250,248,0) 70%), ' +
            'linear-gradient(to bottom, rgba(250,250,248,0) 60%, rgba(250,250,248,0.9) 100%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-5xl px-6 pb-16 pt-16 text-center md:pb-24 md:pt-24">
        <motion.div
          initial={ssrInitial({ opacity: 0, y: 24 })}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <SectionLabel label="Automatyzacja Procesów Biznesowych" align="center" />

          {/* aria-label: <br /> łamie linie wizualnie, ale przy ekstrakcji tekstu
              skleja wyrazy („ręcznie.Resztą"). Etykieta daje czytnikom ekranu
              i crawlerom poprawnie rozdzielone zdanie. */}
          <h1
            className="text-4xl font-bold leading-tight text-ink sm:text-5xl"
            aria-label="Powiedz mi, co robisz ręcznie. Resztą zajmie się system."
          >
            Powiedz mi, co robisz ręcznie.
            <br />
            Resztą zajmie się <span className="text-gold">system.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base text-ink-soft sm:text-lg">
            Zaczynam od Twojego procesu, nie od gotowego szablonu. Diagnozuję gdzie
            ucieka czas, a potem buduję rozwiązanie skrojone dokładnie pod to — z AI
            tam gdzie to naprawdę ma sens.
          </p>

          {/* CTA główne prowadzi wprost do kalendarza (Bookings, nowa karta);
              sekcja Kontakt z formularzem zostaje jako druga ścieżka. */}
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button {...bookingLinkProps}>Umów bezpłatną rozmowę</Button>
            <Button variant="secondary" href="#kontakt" onClick={scrollTo('kontakt')}>
              Opisz swój proces
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default Hero
