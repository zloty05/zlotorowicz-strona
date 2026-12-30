import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Card from './Card'
import Badge from './Badge'

// Karta pojedynczego projektu — używana w sekcji Realizacje i na stronie /portfolio.
// Cała karta jest linkiem do dedykowanej podstrony /portfolio/:slug.
// `flagship` powiększa kartę i wyróżnia złotym obramowaniem.
// `as` ustawia poziom nagłówka tytułu karty — domyślnie h3 (karta stoi pod H2
// sekcji), ale na /portfolio karty są bezpośrednio pod H1, więc dostają h2.
function ProjectCard({ project, flagship = false, as: TitleTag = 'h3' }) {
  const { slug, badge, status, title, problem, results, stack, image } = project

  return (
    <Link
      to={`/portfolio/${slug}`}
      className="group block h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
    >
      <Card
        as="article"
        className={`flex h-full flex-col transition group-hover:-translate-y-1 group-hover:shadow-md ${
          flagship ? 'border-gold border-t-2 ring-1 ring-gold/30' : ''
        }`}
      >
        {/* Grafika projektu. Ujemne marginesy neutralizują p-6 z Card — obrazek ma
            sięgać krawędzi karty, a nie wisieć w środku paddingu. alt="" celowo:
            tuż obok stoi tytuł i opis, więc czytnik ekranu tylko by je powtórzył.
            Tło wrappera = kolor tła grafik, żeby przed doładowaniem nie mignął
            biały prostokąt. Karta flagship jest pełnej szerokości, więc kadruje
            grafikę do 8:3 — rendery mają zapas pustego tła, więc przycięcie góry
            i dołu nic nie ucina. */}
        {image && (
          <div className="-mx-6 -mt-6 mb-5 overflow-hidden rounded-t-md bg-surface">
            <img
              src={image}
              alt=""
              aria-hidden="true"
              width={1280}
              height={720}
              loading="lazy"
              decoding="async"
              className={`w-full object-cover ${flagship ? 'aspect-[8/3]' : 'aspect-video'}`}
            />
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Badge variant="category">{badge}</Badge>
          {status && <Badge variant="status">{status}</Badge>}
        </div>

        <TitleTag
          className={`mt-4 font-semibold text-ink ${flagship ? 'text-2xl' : 'text-xl'}`}
        >
          {title}
        </TitleTag>

        <p className="mt-3 text-base text-ink-soft">{problem}</p>

        {/* Rezultaty: before → after lub pojedyncza wartość */}
        <div className="mt-5 space-y-2">
          {results.map((r) => (
            <div key={r.label} className="text-sm">
              <span className="text-ink-faint">{r.label}: </span>
              {r.before !== undefined ? (
                <span className="font-medium text-ink">
                  <span className="text-ink-faint line-through">{r.before}</span>
                  {' → '}
                  <span className="text-gold-dark">{r.after}</span>
                </span>
              ) : (
                <span className="font-semibold text-gold-dark">{r.value}</span>
              )}
            </div>
          ))}
        </div>

        {/* Stack */}
        <div className="mt-auto flex flex-wrap gap-2 pt-5">
          {stack.map((tech) => (
            <Badge key={tech} variant="tag">
              {tech}
            </Badge>
          ))}
        </div>

        {/* Afordancja kliknięcia */}
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-gold transition group-hover:gap-2.5">
          Zobacz szczegóły
          <ArrowRight size={16} />
        </span>
      </Card>
    </Link>
  )
}

export default ProjectCard
