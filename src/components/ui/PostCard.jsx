import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Card from './Card'
import Badge from './Badge'
import { formatDatePl } from '../../lib/seo'

// Karta wpisu bloga — używana na liście /blog. Cała karta jest linkiem do /blog/:slug,
// tak jak ProjectCard prowadzi do /portfolio/:slug.
//
// `as` ustawia poziom nagłówka: karty na /blog stoją bezpośrednio pod H1 strony,
// więc dostają h2.
function PostCard({ post, as: TitleTag = 'h3' }) {
  const { slug, title, date, excerpt, tags, readingTime } = post

  return (
    <Link
      to={`/blog/${slug}`}
      className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
    >
      <Card as="article" className="transition group-hover:-translate-y-1 group-hover:shadow-md">
        {/* Metryczka wpisu. <time> z atrybutem dateTime — data czytelna maszynowo. */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-faint">
          <time dateTime={date}>{formatDatePl(date)}</time>
          <span aria-hidden="true">·</span>
          <span>{readingTime} min czytania</span>
        </div>

        <TitleTag className="mt-3 text-xl font-semibold leading-snug text-ink sm:text-2xl">
          {title}
        </TitleTag>

        <p className="mt-3 text-base text-ink-soft">{excerpt}</p>

        {tags.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Badge key={tag} variant="tag">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Afordancja kliknięcia — spójna z ProjectCard. */}
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-gold transition group-hover:gap-2.5">
          Czytaj wpis
          <ArrowRight size={16} />
        </span>
      </Card>
    </Link>
  )
}

export default PostCard
