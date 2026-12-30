import { Link, useNavigate } from 'react-router-dom'
import { FileText, ScanText, LayoutDashboard, GraduationCap } from 'lucide-react'
import Typo from '../ui/Typo'
import { openProject } from '../../lib/projectTransition'
import { projects } from '../../data/projects'

// `examples` = slugi projektów, które tę usługę potwierdzają.
const services = [
  {
    Icon: FileText,
    title: 'Automatyzacja biura',
    desc: 'Dokumenty, wydruki i dane, które dziś przepisujesz między programami.',
    examples: ['ksiega-kancelaryjna', 'etykiety-dymo'],
  },
  {
    Icon: ScanText,
    title: 'AI, które czyta i mówi',
    desc: 'Analiza skanów i pism, synteza głosu, rozmowy z agentem.',
    examples: ['ksiega-kancelaryjna', 'klientai'],
  },
  {
    Icon: LayoutDashboard,
    title: 'Aplikacje i platformy',
    desc: 'Od prostego panelu po SaaS z płatnościami i kontami klientów.',
    examples: ['meterbill', 'multiplatform'],
  },
  {
    Icon: GraduationCap,
    title: 'Narzędzia do szkoleń',
    desc: 'Tłumaczenie, tworzenie i nagrywanie kursów e-learningowych.',
    examples: ['translatescorm', 'studio-kursow'],
  },
].map((s) => ({ ...s, examples: s.examples.map((slug) => projects.find((p) => p.slug === slug)) }))

// Lista, nie kafelki: wygląd kafelka jest zarezerwowany dla projektów.
function Services() {
  const navigate = useNavigate()

  return (
    <section
      id="uslugi"
      className="mx-auto grid max-w-page gap-5 px-6 pb-14 pt-5 md:gap-8 md:pb-24 md:pt-8 lg:grid-cols-[4fr_8fr] lg:gap-12"
    >
      <h2 className="heading-2">Co mogę dla Ciebie zbudować</h2>

      <ul className="divide-y divide-surface-border">
        {services.map(({ Icon, title, desc, examples }) => (
          <li
            key={title}
            className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-3.5 gap-y-0.5 py-5 first:pt-1 last:pb-0 md:grid-cols-[28px_minmax(0,1fr)_190px] md:gap-x-5 md:py-6"
          >
            <Icon size={28} strokeWidth={1.75} className="text-gold-dark" aria-hidden="true" />
            <div>
              <h3 className="text-lg font-bold leading-tight tracking-[-0.01em]">{title}</h3>
              <p className="mt-1.5 text-ink-soft">
                <Typo>{desc}</Typo>
              </p>
            </div>
            <ul
              aria-label="Przykłady"
              className="col-start-2 flex flex-wrap gap-x-[18px] md:col-start-3 md:block"
            >
              {examples.map((p) => (
                <li key={p.slug}>
                  <Link
                    to={`/portfolio/${p.slug}`}
                    onClick={(e) => openProject(e, navigate, p.slug)}
                    className="inline-block py-2.5 text-[15px] leading-snug underline decoration-gold underline-offset-4 hover:decoration-2 md:py-1"
                  >
                    {p.home.name}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Services
