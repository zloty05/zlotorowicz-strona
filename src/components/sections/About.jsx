import { useState } from 'react'
import { Check, User } from 'lucide-react'
import Section from '../ui/Section'
import SectionLabel from '../ui/SectionLabel'
import { projects, categories } from '../../data/projects'

// Portret 4:5 wykadrowany z oryginału skryptem scripts/build-photo.mjs.
// Oryginał (photo-kacper.jpg, cała sylwetka) zostaje w public/ — nie jest tu używany.
// Dopóki pliku nie ma, pokazujemy placeholder (fallback po błędzie ładowania).
const PHOTO_SRC = '/photo-kacper-portret.jpg'

const points = [
  'Rozumiem procesy biznesowe, nie tylko kod',
  'Pracuję bezpośrednio z właścicielem lub osobą decyzyjną',
  'Proponuję tylko to co ma sens ekonomicznie',
  'Mierzę sukces oszczędnością czasu lub pieniędzy',
]

// Liczby liczone z danych, nie wpisane ręcznie — karta aktualizuje się sama, gdy
// dodasz projekt do projects.js. Zgodnie z zasadą „nic nie jest zmyślone" (lib/jsonld.js).
const facts = [
  // Projekty ze `status` (beta, prototyp…) nie są wdrożone, więc się tu nie liczą.
  { value: String(projects.filter((p) => !p.status).length), label: 'wdrożonych projektów' },
  // categories[0] === 'Wszystkie' to etykieta filtra w UI, nie obszar — stąd -1.
  { value: String(categories.length - 1), label: 'obszary automatyzacji' },
]

function About() {
  const [photoOk, setPhotoOk] = useState(true)

  return (
    <Section id="o-mnie">
      <SectionLabel label="O mnie" />

      <div className="grid gap-12 md:grid-cols-[1.5fr_1fr]">
        {/* Tekst */}
        <div>
          <h2 className="text-3xl font-bold text-ink">Kacper Złotorowicz</h2>
          <p className="mt-1 text-base text-gold">Automatyzacja Procesów Biznesowych</p>

          <div className="mt-6 space-y-4 text-base text-ink-soft">
            <p>
              Przez lata pracowałem z oprogramowaniem, automatyką przemysłową i ludźmi —
              w środowiskach, gdzie awaria kosztuje realne pieniądze, a „prawie działa"
              nie jest odpowiedzią. Stamtąd mam nawyk, który przenoszę do każdego projektu:
              najpierw rozumiem, jak praca wygląda naprawdę, dopiero potem sięgam po narzędzia.
            </p>
            <p>
              Dziś technologia pozwala automatyzować powtarzalne zadania w każdym biznesie —
              szybko i przy niewielkim koszcie. Możliwość oparcia rozwiązań o AI wynosi to
              na zupełnie inny poziom.
            </p>
            <p>
              Działam z firmami z różnych branż. Diagnozuję obszary do automatyzacji
              i proponuję rozwiązania skrojone dokładnie pod to czego potrzebuje konkretny biznes.
            </p>
          </div>

          <ul className="mt-8 space-y-3">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-gold-subtle text-gold-dark">
                  <Check size={16} strokeWidth={3} />
                </span>
                <span className="text-base text-ink-soft">{p}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Zdjęcie + karta faktów. Na mobile idzie NAD tekstem (order-first) i jest
            zwężone — portret na całą szerokość telefonu zdominowałby sekcję. */}
        <div className="order-first mx-auto w-full max-w-xs md:order-none md:max-w-none">
          {/* `relative` kotwiczy złoty blok przesunięty za zdjęciem. */}
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute -bottom-3 -right-3 h-full w-full rounded-lg bg-gold-subtle"
            />

            {photoOk ? (
              <img
                src={PHOTO_SRC}
                alt="Kacper Złotorowicz — konsultant automatyzacji procesów biznesowych"
                width="800"
                height="1000"
                loading="lazy"
                decoding="async"
                onError={() => setPhotoOk(false)}
                className="relative z-10 aspect-[4/5] w-full rounded-lg border border-surface-border object-cover"
              />
            ) : (
              <div className="relative z-10 flex aspect-[4/5] items-center justify-center rounded-lg border border-dashed border-surface-border bg-surface-hover text-ink-faint">
                <div className="text-center">
                  <User size={48} className="mx-auto opacity-40" />
                  <p className="mt-2 text-sm">Zdjęcie wkrótce</p>
                </div>
              </div>
            )}
          </div>

          <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-t-2 border-surface-border border-t-gold bg-surface-border">
            {facts.map((f) => (
              <div key={f.label} className="bg-surface-card px-4 py-4 text-center">
                <dt className="text-3xl font-bold text-gold">{f.value}</dt>
                <dd className="mt-1 text-sm leading-snug text-ink-muted">{f.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Section>
  )
}

export default About
