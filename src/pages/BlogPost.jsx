import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Info } from 'lucide-react'
import Badge from '../components/ui/Badge'
import { ssrInitial } from '../lib/motionSSR'
import Seo from '../components/Seo'
import { SITE_NAME, formatDatePl } from '../lib/seo'
import { blogPostingLd } from '../lib/jsonld'
import { posts } from '../data/posts.generated'
import { projects } from '../data/projects'

function BlogPost() {
  const { slug } = useParams()
  const post = posts.find((p) => p.slug === slug)

  // Wejście na podstronę zaczyna od góry (jak ProjectDetail.jsx).
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [slug])

  // Nieistniejący slug — komunikat zamiast pustej strony. Dotyczy tylko nawigacji
  // po stronie klienta: nieznane adresy wpisane wprost serwuje Cloudflare z dist/404.html.
  if (!post) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-20">
        <Seo
          path={`/blog/${slug ?? ''}`}
          title={`Nie znaleziono wpisu · ${SITE_NAME}`}
          description="Ten wpis nie istnieje lub został przeniesiony."
          noindex
        />
        <h1 className="text-3xl font-bold text-ink">Nie znaleziono wpisu</h1>
        <p className="mt-4 text-base text-ink-soft">
          Ten wpis nie istnieje lub został przeniesiony.
        </p>
        <Link
          to="/blog"
          className="mt-8 inline-flex items-center gap-2 font-semibold text-gold transition hover:text-gold-dark"
        >
          <ArrowLeft size={18} />
          Wszystkie wpisy
        </Link>
      </main>
    )
  }

  const { title, date, tags, lead, html, readingTime, project: projectSlug } = post
  // Slug jest walidowany w scripts/build-posts.mjs, więc projekt na pewno istnieje.
  const project = projectSlug ? projects.find((p) => p.slug === projectSlug) : null

  return (
    <main className="mx-auto max-w-5xl px-6 py-12 md:py-16">
      <Seo
        path={`/blog/${post.slug}`}
        title={`${title} · ${SITE_NAME}`}
        description={post.excerpt}
        jsonLd={blogPostingLd(post)}
      />

      {/* Powrót */}
      <Link
        to="/blog"
        className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft transition hover:text-gold"
      >
        <ArrowLeft size={16} />
        Wszystkie wpisy
      </Link>

      <motion.header
        initial={ssrInitial({ opacity: 0, y: 16 })}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mt-6"
      >
        <h1 className="max-w-3xl text-4xl font-bold leading-tight text-ink sm:text-5xl">
          {title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-faint">
          <time dateTime={date}>{formatDatePl(date)}</time>
          <span aria-hidden="true">·</span>
          <span>{readingTime} min czytania</span>
        </div>

        {tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Badge key={tag} variant="tag">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </motion.header>

      {/* Streszczenie dla czytelnika nietechnicznego. Wizualnie oddzielone, żeby
          czytelnik techniczny mógł je minąć i zejść wprost do treści. Celowo NIE
          komponent Card — ma się różnić od kart portfolio. */}
      <aside
        aria-labelledby="wnioski"
        className="mt-10 max-w-3xl rounded-lg border border-gold/25 border-l-[3px] border-l-gold bg-gold-subtle p-6"
      >
        <h2
          id="wnioski"
          className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-gold-dark"
        >
          <Info size={14} aria-hidden="true" />
          Co z tego wynika dla firmy
        </h2>
        <p className="mt-3 text-base leading-relaxed text-ink-soft">{lead}</p>
      </aside>

      {/* Treść wpisu. HTML pochodzi z content/blog/*.md renderowanego przy buildzie
          przez scripts/build-posts.mjs — źródłem jest repo, nie input użytkownika. */}
      <div
        className="prose prose-brand mt-10 max-w-3xl"
        dangerouslySetInnerHTML={{ __html: html }}
      />

      {/* Powiązany projekt — domyka pętlę blog → portfolio. */}
      {project && (
        <aside className="mt-14 flex flex-wrap items-center gap-4 rounded-lg border border-surface-border bg-surface-card p-6">
          <div className="min-w-[200px] flex-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold">
              Wpis dotyczy projektu
            </p>
            <p className="mt-1 text-lg font-semibold text-ink">{project.title}</p>
            <p className="mt-1 text-sm text-ink-muted">{project.tagline}</p>
          </div>
          <Link
            to={`/portfolio/${project.slug}`}
            className="inline-flex items-center gap-2 font-semibold text-gold transition hover:text-gold-dark"
          >
            Zobacz projekt
            <ArrowRight size={16} />
          </Link>
        </aside>
      )}

      {/* CTA — spójne z końcem ProjectDetail.jsx. */}
      <section className="mt-10 rounded-lg border border-surface-border bg-surface-card p-8 md:p-10">
        <h2 className="text-2xl font-bold text-ink">Masz podobny proces?</h2>
        <p className="mt-3 max-w-2xl text-base text-ink-soft">
          Jeśli coś w Twojej firmie robi się ręcznie, a mogłoby działać samo — opowiedz mi o
          tym. Odezwę się w ciągu 24 godzin.
        </p>
        <Link
          to="/#kontakt"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gold px-7 py-3 font-semibold text-white transition hover:bg-gold-dark"
        >
          Porozmawiajmy
          <ArrowRight size={18} />
        </Link>
      </section>
    </main>
  )
}

export default BlogPost
