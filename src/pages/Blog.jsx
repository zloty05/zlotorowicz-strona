import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import SectionLabel from '../components/ui/SectionLabel'
import PostCard from '../components/ui/PostCard'
import { ssrInitial } from '../lib/motionSSR'
import { posts, tags } from '../data/posts.generated'
import Seo from '../components/Seo'
import { SITE_NAME } from '../lib/seo'

const BLOG_DESCRIPTION =
  'Zapiski z pracy nad własnymi projektami — co się zepsuło, dlaczego i co z tego wynika dla firm, które automatyzują swoje procesy.'

function Blog() {
  const [filter, setFilter] = useState('Wszystkie')

  // Wejście na stronę zaczyna od góry (jak Portfolio.jsx).
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const visible = filter === 'Wszystkie' ? posts : posts.filter((p) => p.tags.includes(filter))

  return (
    <main className="mx-auto max-w-5xl px-6 py-16 md:py-20">
      <Seo
        path="/blog"
        title={`Blog — jak to budowałem · ${SITE_NAME}`}
        description={BLOG_DESCRIPTION}
      />
      <SectionLabel label="Blog" />
      <h1 className="text-4xl font-bold text-ink sm:text-5xl">Jak to budowałem</h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-soft">{BLOG_DESCRIPTION}</p>

      {/* Filtr tagów — pokazujemy tylko, gdy jest z czego wybierać.
          `tags` zawiera sentinel 'Wszystkie', więc realnych tagów jest o jeden mniej. */}
      {tags.length > 2 && (
        <div className="mt-8 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <button
              key={tag}
              onClick={() => setFilter(tag)}
              aria-pressed={filter === tag}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                filter === tag
                  ? 'bg-gold text-white'
                  : 'border border-surface-border bg-surface-card text-ink-soft hover:border-gold hover:text-gold'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      {/* Lista jednokolumnowa: tytuły wpisów są dłuższe niż nazwy projektów,
          a zajawka potrzebuje szerokości. */}
      <motion.div layout className="mt-10 flex flex-col gap-6">
        {visible.map((p) => (
          <motion.div
            key={p.slug}
            layout
            initial={ssrInitial({ opacity: 0, y: 16 })}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* h2: karty stoją bezpośrednio pod H1 tej strony. */}
            <PostCard post={p} as="h2" />
          </motion.div>
        ))}
      </motion.div>
    </main>
  )
}

export default Blog
