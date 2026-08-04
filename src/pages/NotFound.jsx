import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import SectionLabel from '../components/ui/SectionLabel'
import Seo from '../components/Seo'
import { SITE_NAME } from '../lib/seo'

// Fallback dla nieznanych tras (React Router path="*").
// Na Cloudflare Pages (SPA) wejście na zły URL serwuje index.html → ta strona.
function NotFound() {
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <main className="mx-auto max-w-5xl px-6 py-20">
      <Seo
        path="/404"
        title={`Strona nie znaleziona · ${SITE_NAME}`}
        description="Ten adres nie istnieje lub został przeniesiony."
        noindex
      />
      <SectionLabel label="404" />
      <h1 className="text-4xl font-bold text-ink sm:text-5xl">Strona nie znaleziona</h1>
      <p className="mt-4 max-w-2xl text-base text-ink-soft">
        Ten adres nie istnieje lub został przeniesiony. Wróć na stronę główną albo zobacz
        moje realizacje.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-semibold text-gold transition hover:text-gold-dark"
        >
          <ArrowLeft size={18} />
          Strona główna
        </Link>
        <Link
          to="/portfolio"
          className="inline-flex items-center gap-2 font-semibold text-ink-soft transition hover:text-gold"
        >
          Zobacz realizacje
          <ArrowRight size={18} />
        </Link>
      </div>
    </main>
  )
}

export default NotFound
