import Button from '../ui/Button'
import HeroGrid from '../ui/HeroGrid'
import { bookingLinkProps } from '../../lib/booking'

function Hero() {
  const scrollToForm = (e) => {
    e.preventDefault()
    document.getElementById('formularz')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    // Tekst bez animacji wejścia: ma być czytelny od pierwszej klatki. Rusza się tylko tło.
    <section className="relative isolate overflow-hidden">
      <HeroGrid />

      <div className="relative mx-auto max-w-page px-6 pb-12 pt-14 text-center md:pb-[92px] md:pt-[104px]">
        {/* Spacja między wierszami: bez niej przy ekstrakcji tekstu wyrazy się sklejają. */}
        <h1 className="text-[clamp(2.25rem,4.3vw,3.875rem)] font-bold leading-[1.05] tracking-[-0.035em]">
          <span className="block">Potrzebujesz narzędzia?</span>{' '}
          <span className="block text-gold-dark">Zrobię je dla Ciebie.</span>
        </h1>

        {/* Treść zgodna z HOME_DESCRIPTION w lib/seo.js. */}
        <p className="mx-auto mt-5 max-w-[33em] text-balance text-[17px] text-ink-soft md:text-lg">
          Aplikacje, automatyzacje i&nbsp;AI dopasowane do tego, jak naprawdę pracujesz.
        </p>

        {/* CTA główne prowadzi wprost do kalendarza (Bookings, nowa karta);
            formularz w sekcji Kontakt zostaje jako druga ścieżka. */}
        <div className="mx-auto mt-7 grid max-w-[340px] gap-3 sm:flex sm:max-w-none sm:justify-center">
          <Button {...bookingLinkProps}>Umów bezpłatną rozmowę</Button>
          <Button variant="secondary" href="#formularz" onClick={scrollToForm}>
            Opisz swój problem
          </Button>
        </div>
      </div>
    </section>
  )
}

export default Hero
