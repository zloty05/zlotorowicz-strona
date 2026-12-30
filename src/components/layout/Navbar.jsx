import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import Bolt from '../ui/Bolt'

// Dwa rodzaje pozycji menu: `id` = kotwica na stronie głównej (przewijanie),
// `to` = własna trasa (przejście routerem) — tak działa Blog.
// Kotwice idą w kolejności sekcji w Home.jsx; Blog (osobna trasa) po nich, przed Kontaktem.
const links = [
  { label: 'Realizacje', id: 'realizacje' },
  { label: 'Usługi', id: 'uslugi' },
  { label: 'O mnie', id: 'o-mnie' },
  { label: 'Blog', to: '/blog' },
  { label: 'Kontakt', id: 'kontakt' },
]

function Navbar() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  // Anchor-scroll działający też z podstron (/portfolio → /#id).
  // Na stronie głównej dodatkowo ustawiamy hash w URL (kopiowalna kotwica, np. /#o-mnie)
  // bez wyzwalania drugiego scrolla.
  const goTo = (id) => {
    setOpen(false)
    if (location.pathname !== '/') {
      navigate(`/#${id}`)
      return
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    window.history.replaceState(null, '', `/#${id}`)
  }

  return (
    <header className="sticky top-0 z-50 border-b border-surface-border bg-surface-card">
      <nav
        aria-label="Główne menu"
        className="mx-auto flex min-h-[60px] max-w-page items-center justify-between px-6 md:min-h-[68px]"
      >
        {/* Logo */}
        <Link
          to="/"
          onClick={() => location.pathname === '/' && window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex items-center gap-1.5 text-lg font-bold tracking-[-0.01em] text-ink"
        >
          <Bolt size={30} className="-mx-2" />
          Kacper Złotorowicz
        </Link>

        {/* Menu desktop */}
        <div className="hidden items-center gap-7 md:flex">
          {links.map((l) =>
            l.to ? (
              <Link
                key={l.to}
                to={l.to}
                className="py-2.5 text-[15px] text-ink decoration-gold decoration-2 underline-offset-[6px] hover:underline"
              >
                {l.label}
              </Link>
            ) : (
              <button
                key={l.id}
                onClick={() => goTo(l.id)}
                className="py-2.5 text-[15px] text-ink decoration-gold decoration-2 underline-offset-[6px] hover:underline"
              >
                {l.label}
              </button>
            ),
          )}
        </div>

        {/* Hamburger mobile */}
        <button
          onClick={() => setOpen(true)}
          className="-mr-3 p-3 text-ink md:hidden"
          aria-label="Otwórz menu"
        >
          <Menu size={24} />
        </button>
      </nav>

      {/* Overlay mobile */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-surface-card md:hidden"
          >
            <div className="flex items-center justify-between px-6 py-1.5">
              <span className="flex items-center gap-1.5 text-lg font-bold tracking-[-0.01em] text-ink">
                <Bolt size={30} className="-mx-2" />
                Kacper Złotorowicz
              </span>
              <button onClick={() => setOpen(false)} aria-label="Zamknij menu" className="-mr-3 p-3">
                <X size={24} className="text-ink" />
              </button>
            </div>
            <motion.div
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.05 }}
              className="flex flex-col gap-2 px-6 pt-8"
            >
              {links.map((l) =>
                l.to ? (
                  <Link
                    key={l.to}
                    to={l.to}
                    onClick={() => setOpen(false)}
                    className="border-b border-surface-border py-4 text-left text-xl font-medium text-ink"
                  >
                    {l.label}
                  </Link>
                ) : (
                  <button
                    key={l.id}
                    onClick={() => goTo(l.id)}
                    className="border-b border-surface-border py-4 text-left text-xl font-medium text-ink"
                  >
                    {l.label}
                  </button>
                ),
              )}
              <button
                onClick={() => goTo('kontakt')}
                className="mt-6 rounded-lg bg-gold px-7 py-3 text-center font-semibold text-ink"
              >
                Porozmawiajmy
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Navbar
