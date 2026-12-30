import { projects } from '../../data/projects'

// Portret 4:5 wykadrowany z oryginału skryptem scripts/build-photo.mjs.
// Oryginał (photo-kacper.jpg, cała sylwetka) zostaje w public/ — nie jest tu używany.
const PHOTO_SRC = '/photo-kacper-portret.jpg'

// Liczone z danych: projekty ze `status` (beta, prototyp…) nie są wdrożone.
const deployed = projects.filter((p) => !p.status).length

function About() {
  return (
    <section
      id="o-mnie"
      className="mx-auto grid max-w-page items-center gap-8 px-6 py-14 md:grid-cols-[260px_minmax(0,640px)] md:gap-16 md:py-24"
    >
      <img
        src={PHOTO_SRC}
        alt="Kacper Złotorowicz, autor narzędzi i automatyzacji dla firm"
        width="800"
        height="1000"
        loading="lazy"
        decoding="async"
        className="w-[200px] rounded-lg shadow-[12px_12px_0_#F5EDD6] md:w-[260px]"
      />
      <div>
        <h2 className="heading-2">Kacper Złotorowicz</h2>
        <p className="mt-4 text-lg leading-[1.55] text-ink-soft md:text-[19px]">
          Od 11 lat pracuję w&nbsp;automatyce przemysłowej, gdzie „prawie działa” oznacza
          przestój. Tak samo buduję każde narzędzie: najpierw patrzę, jak pracujesz dziś,
          a&nbsp;dopiero potem piszę pierwszą wersję.
        </p>
        <p className="mt-4 text-[17px]">
          Rozmawiasz i&nbsp;pracujesz bezpośrednio ze mną. Mam za sobą {deployed} wdrożonych
          projektów.
        </p>
      </div>
    </section>
  )
}

export default About
