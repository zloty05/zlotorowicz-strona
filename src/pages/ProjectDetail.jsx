import { useLayoutEffect, useRef } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, ExternalLink } from 'lucide-react'
import SectionLabel from '../components/ui/SectionLabel'
import Badge from '../components/ui/Badge'
import { ssrInitial } from '../lib/motionSSR'
import Seo from '../components/Seo'
import { SITE_NAME, clamp, formatDatePl } from '../lib/seo'
import { creativeWorkLd } from '../lib/jsonld'
import { projects } from '../data/projects'
import { posts } from '../data/posts.generated'
import { domReady, goBackHome } from '../lib/projectTransition'

// Renderuje wartość wyniku: para before→after lub pojedyncza wartość.
// Logika spójna z ui/ProjectCard.jsx.
function ResultValue({ result }) {
  if (result.before !== undefined) {
    return (
      <span className="font-medium text-ink">
        <span className="text-ink-faint line-through">{result.before}</span>
        {' → '}
        <span className="text-gold-dark">{result.after}</span>
      </span>
    )
  }
  return <span className="font-semibold text-gold-dark">{result.value}</span>
}

function ProjectDetail() {
  const { slug } = useParams()
  const project = projects.find((p) => p.slug === slug)

  const navigate = useNavigate()
  const { state } = useLocation()
  const heroRef = useRef(null)

  // Wejście na podstronę zaczyna od góry (jak Portfolio.jsx). `instant` i layout effect,
  // bo przejście z kafelka robi „zdjęcie" strony zaraz po tym renderze. Na grafikę czekamy
  // najwyżej 200 ms, żeby nie rosło puste pole.
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    const decoded = heroRef.current?.decode().catch(() => {})
    Promise.race([decoded, new Promise((r) => setTimeout(r, 200))]).then(domReady)
  }, [slug])

  // Nieistniejący slug — komunikat zamiast pustej strony.
  if (!project) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-20">
        {/* noindex — nieistniejący slug nie ma trafić do indeksu. */}
        <Seo
          path={`/portfolio/${slug ?? ''}`}
          title={`Nie znaleziono projektu · ${SITE_NAME}`}
          description="Ten projekt nie istnieje lub został przeniesiony."
          noindex
        />
        <h1 className="text-3xl font-bold text-ink">Nie znaleziono projektu</h1>
        <p className="mt-4 text-base text-ink-soft">
          Ten projekt nie istnieje lub został przeniesiony.
        </p>
        <Link
          to="/portfolio"
          className="mt-8 inline-flex items-center gap-2 font-semibold text-gold transition hover:text-gold-dark"
        >
          <ArrowLeft size={18} />
          Wszystkie projekty
        </Link>
      </main>
    )
  }

  const {
    badge,
    status,
    statusNote,
    title,
    tagline,
    overview,
    how,
    features,
    benefits,
    results,
    stack,
    liveUrl,
    image,
    imageAlt,
  } = project

  // Wpisy bloga opisujące ten projekt — domyka pętlę portfolio → blog → portfolio.
  const relatedPosts = posts.filter((p) => p.project === project.slug)

  return (
    <main className="mx-auto max-w-5xl px-6 py-12 md:py-16">
      {/* Opis do wyszukiwarki bierzemy z pola `solution` (156–235 zn., proza
          nasycona słowami kluczowymi), nie z krótkiego `tagline`. */}
      <Seo
        path={`/portfolio/${project.slug}`}
        title={`${title} · ${SITE_NAME}`}
        description={clamp(project.solution)}
        jsonLd={creativeWorkLd(project)}
      />
      {/* Powrót: kto przyszedł z kafelka na stronie głównej, wraca dokładnie do niego. */}
      {state?.fromHome ? (
        <button
          type="button"
          onClick={() => goBackHome(navigate)}
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft transition hover:text-gold-dark"
        >
          <ArrowLeft size={16} />
          Wróć do realizacji
        </button>
      ) : (
        <Link
          to="/portfolio"
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft transition hover:text-gold-dark"
        >
          <ArrowLeft size={16} />
          Wszystkie projekty
        </Link>
      )}

      {/* Hero projektu */}
      <motion.header
        initial={ssrInitial({ opacity: 0, y: 16 })}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mt-6"
      >
        <div className="flex flex-wrap gap-2">
          <Badge variant="category">{badge}</Badge>
          {status && <Badge variant="status">{status}</Badge>}
        </div>
        <h1 className="mt-4 text-4xl font-bold text-ink sm:text-5xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-lg text-ink-soft">{tagline}</p>
        {statusNote && (
          <p className="mt-4 max-w-2xl border-l-2 border-gold pl-4 text-base text-ink-soft">
            {statusNote}
          </p>
        )}

        <div className="mt-6 flex flex-wrap gap-2">
          {stack.map((tech) => (
            <Badge key={tech} variant="tag">
              {tech}
            </Badge>
          ))}
        </div>

        {liveUrl && (
          <a
            href={liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 font-semibold text-gold transition hover:text-gold-dark"
          >
            Zobacz na żywo
            <ExternalLink size={16} />
          </a>
        )}
      </motion.header>

      {/* Grafika projektu. Bez loading="lazy" — to obrazek nad zgięciem, kandydat
          na LCP. Tu pełny alt (nie aria-hidden jak na karcie): obrazek stoi
          samodzielnie, nie ma obok siebie opisu, który by go dublował. */}
      {image && (
        <img
          ref={heroRef}
          style={{ viewTransitionName: 'projekt' }}
          src={image}
          alt={imageAlt}
          width="1280"
          height="720"
          decoding="async"
          className="mt-10 aspect-video w-full rounded-lg border border-surface-border bg-surface object-cover"
        />
      )}

      {/* O projekcie */}
      <section className="mt-14">
        <SectionLabel label="O projekcie" as="h2" />
        <p className="max-w-3xl text-base leading-relaxed text-ink-soft">{overview}</p>
      </section>

      {/* Jak to działa */}
      {how?.length > 0 && (
        <section className="mt-14">
          <SectionLabel label="Jak to działa" as="h2" />
          <div className="mt-2 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {how.map((step, i) => (
              <div key={step} className="relative pl-2">
                <span className="block text-4xl font-bold leading-none text-gold/30">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <p className="mt-3 text-base text-ink-soft">{step}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Kluczowe funkcje */}
      {features?.length > 0 && (
        <section className="mt-14">
          <SectionLabel label="Kluczowe funkcje" as="h2" />
          <ul className="mt-2 grid gap-3 sm:grid-cols-2">
            {features.map((f) => (
              <li key={f} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-gold-subtle text-gold-dark">
                  <Check size={16} strokeWidth={3} />
                </span>
                <span className="text-base text-ink-soft">{f}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Wyniki */}
      {results?.length > 0 && (
        <section className="mt-14">
          {/* Projekt w toku nie ma jeszcze wyników, tylko parametry. */}
          <SectionLabel label={status ? 'W liczbach' : 'Wyniki'} as="h2" />
          <div className="mt-2 grid gap-4 sm:grid-cols-2">
            {results.map((r) => (
              <div
                key={r.label}
                className="rounded-lg border border-surface-border border-t-2 border-t-gold bg-surface-card p-5"
              >
                <p className="text-sm text-ink-faint">{r.label}</p>
                <p className="mt-2 text-lg">
                  <ResultValue result={r} />
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Korzyści */}
      {benefits?.length > 0 && (
        <section className="mt-14">
          <SectionLabel label="Korzyści" as="h2" />
          <ul className="mt-2 space-y-3">
            {benefits.map((b) => (
              <li key={b} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-gold-subtle text-gold-dark">
                  <Check size={16} strokeWidth={3} />
                </span>
                <span className="text-base text-ink-soft">{b}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Wpisy bloga o tym projekcie */}
      {relatedPosts.length > 0 && (
        <section className="mt-14">
          <SectionLabel label="Wpisy o tym projekcie" as="h2" />
          <div className="mt-2 flex flex-col gap-3">
            {relatedPosts.map((p) => (
              <Link
                key={p.slug}
                to={`/blog/${p.slug}`}
                className="group flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-lg border border-surface-border bg-surface-card p-5 transition hover:border-gold hover:shadow-md"
              >
                <span className="flex-1 text-base font-medium text-ink transition group-hover:text-gold-dark">
                  {p.title}
                </span>
                <time dateTime={p.date} className="text-sm text-ink-faint">
                  {formatDatePl(p.date)}
                </time>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="mt-16 rounded-lg border border-surface-border bg-surface-card p-8 md:p-10">
        <h2 className="text-2xl font-bold text-ink">Masz podobny proces?</h2>
        <p className="mt-3 max-w-2xl text-base text-ink-soft">
          Jeśli coś w Twojej firmie robi się ręcznie, a mogłoby działać samo — opowiedz mi o
          tym. Odezwę się w ciągu 24 godzin.
        </p>
        <Link
          to="/#kontakt"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gold px-7 py-3 font-semibold text-ink transition hover:bg-gold-light"
        >
          Porozmawiajmy
          <ArrowRight size={18} />
        </Link>
      </section>
    </main>
  )
}

export default ProjectDetail
