import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import ProjectTile from '../ui/ProjectTile'
import { animateTiles } from '../../lib/tileEntrance'
import { projects } from '../../data/projects'

const onHome = projects.filter((p) => p.home).sort((a, b) => a.home.order - b.home.order)
const finished = onHome.filter((p) => !p.status)
const pending = onHome.filter((p) => p.status)

function CaseStudies() {
  const ref = useRef(null)

  useLayoutEffect(() => animateTiles(ref.current), [])

  return (
    <section
      id="realizacje"
      ref={ref}
      className="mx-auto max-w-page overflow-x-clip px-6 pb-14 pt-6 md:pb-20"
    >
      <h2 className="heading-2">Problemy, które już rozwiązałem</h2>
      <ul className="mt-5 grid gap-2.5 md:mt-7 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
        {finished.map((p, i) => (
          <ProjectTile key={p.slug} project={p} wide={i === 0} />
        ))}
      </ul>

      <h3 className="mt-10 text-xl font-bold tracking-[-0.01em] md:mt-[52px]">
        Nad tym teraz pracuję
      </h3>
      <ul className="mt-4 grid gap-2.5 md:grid-cols-2 md:gap-4 lg:grid-cols-4">
        {pending.map((p) => (
          <ProjectTile key={p.slug} project={p} />
        ))}
      </ul>

      <p className="mt-7">
        <Link to="/portfolio" className="link-gold">
          Zobacz wszystkie projekty ({projects.length})
        </Link>
      </p>
    </section>
  )
}

export default CaseStudies
