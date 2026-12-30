import { Link, useNavigate } from 'react-router-dom'
import Typo from './Typo'
import { openProject, preloadImage } from '../../lib/projectTransition'

// Kafelek realizacji na stronie głównej. Trzy odmiany:
//   wide    — pierwszy projekt, na dwie kolumny, z dużym wynikiem,
//   (brak)  — pozostałe wdrożone projekty,
//   pending — projekt w toku: przerywana ramka i etap prac zamiast wyniku.
// Na telefonie kafelki (poza `wide`) są poziome, z miniaturą po lewej.
//
// Tło ma czystą biel, więc używamy wersji grafik z public/projects/kafle/.
function ProjectTile({ project, wide = false }) {
  const navigate = useNavigate()
  const { slug, status, image, home } = project
  const pending = Boolean(status)
  const preload = () => preloadImage(image)

  const frame = pending
    ? 'border-dashed border-[#c9c3b5] bg-surface'
    : 'border-surface-border bg-surface-card'
  const picture = wide
    ? 'h-[178px] md:h-auto md:min-h-[300px] md:w-3/5'
    : `min-h-[112px] w-[118px] md:w-full md:min-h-0 ${pending ? 'md:h-[112px]' : 'md:h-[184px]'}`
  const text = wide
    ? 'px-[18px] pb-[18px] pt-3.5 md:justify-center md:p-6'
    : `justify-center px-3.5 py-[13px] md:justify-start ${pending ? 'md:px-4 md:pb-4 md:pt-2.5' : 'md:px-[18px] md:pb-[18px] md:pt-3.5'}`

  return (
    <li data-tile={slug} className={wide ? 'md:col-span-2' : undefined}>
      <Link
        to={`/portfolio/${slug}`}
        onClick={(e) => openProject(e, navigate, slug)}
        onPointerEnter={preload}
        onFocus={preload}
        className={`group flex h-full overflow-hidden rounded-lg border transition-colors hover:border-gold ${frame} ${
          wide ? 'flex-col md:flex-row' : 'md:flex-col'
        }`}
      >
        <span data-tile-image className={`relative block flex-none overflow-hidden ${picture}`}>
          <img
            src={image.replace('/projects/', '/projects/kafle/')}
            alt=""
            width="800"
            height="450"
            loading={wide ? 'eager' : 'lazy'}
            decoding="async"
            style={{ '--thumb': home.thumb ?? '50% 50%', '--crop': home.crop ?? '50% 50%' }}
            className={`absolute inset-0 h-full w-full object-cover [object-position:var(--thumb)] md:[object-position:var(--crop)] ${
              pending ? 'mix-blend-multiply' : ''
            }`}
          />
        </span>

        <span className={`flex min-w-0 flex-1 flex-col gap-1 ${text}`}>
          {pending && (
            <span className="mb-1 self-start rounded bg-gold-subtle px-2 py-0.5 text-sm font-semibold leading-tight text-ink">
              {status}
            </span>
          )}
          <span
            className={`font-bold leading-tight tracking-[-0.01em] decoration-gold decoration-2 underline-offset-4 group-hover:underline ${
              wide ? 'text-lg md:text-[22px]' : pending ? 'text-[17px] md:text-base' : 'text-[17px] md:text-lg'
            }`}
          >
            {home.name}
          </span>
          <span
            className={`leading-snug text-[#5c5c5c] ${pending ? 'text-[15px] md:text-sm' : 'text-[15px]'}`}
          >
            <Typo>{home.task}</Typo>
          </span>

          {home.after && (
            <span
              className={`flex flex-wrap items-baseline gap-x-2.5 pt-1 ${
                wide ? 'md:mt-2 md:block' : 'md:mt-auto'
              }`}
            >
              {home.before && (
                <>
                  <span className="sr-only">Przedtem: </span>
                  <span
                    className={`relative inline-block text-ink-muted ${wide ? 'text-lg md:table' : 'text-base'}`}
                  >
                    {home.before}
                    <span
                      data-strike
                      aria-hidden="true"
                      className="absolute -left-0.5 -right-0.5 top-[54%] h-0.5 origin-left bg-gold"
                    />
                  </span>
                  <span className="sr-only">. Teraz: </span>
                </>
              )}
              <span
                data-after
                className={`font-bold text-gold-dark ${
                  wide
                    ? 'text-4xl leading-tight tracking-[-0.04em] md:block md:text-[44px]'
                    : 'text-[19px] tracking-[-0.02em] md:text-xl'
                }`}
              >
                {home.after}
              </span>
            </span>
          )}
        </span>
      </Link>
    </li>
  )
}

export default ProjectTile
