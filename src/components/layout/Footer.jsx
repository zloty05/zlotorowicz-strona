import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="border-t border-surface-border bg-surface-card">
      <div className="mx-auto flex max-w-page flex-col items-start justify-between gap-3 px-6 py-8 text-sm text-ink-muted sm:flex-row sm:items-center">
        <p>
          © {new Date().getFullYear()} Kacper Złotorowicz · Automatyzacja Procesów Biznesowych
        </p>
        <nav className="flex items-center gap-5">
          <Link to="/blog" className="transition hover:text-gold">
            Blog
          </Link>
          <Link to="/polityka-prywatnosci" className="transition hover:text-gold">
            Polityka prywatności
          </Link>
        </nav>
      </div>
    </footer>
  )
}

export default Footer
