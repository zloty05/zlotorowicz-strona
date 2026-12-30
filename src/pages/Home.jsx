import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import Hero from '../components/sections/Hero'
import About from '../components/sections/About'
import Services from '../components/sections/Services'
import Process from '../components/sections/Process'
import CaseStudies from '../components/sections/CaseStudies'
import Contact from '../components/sections/Contact'
import Seo from '../components/Seo'
import { SITE_NAME, HOME_DESCRIPTION } from '../lib/seo'
import { personLd } from '../lib/jsonld'
import { restoreHome } from '../lib/projectTransition'

function Home() {
  const location = useLocation()
  const navigationType = useNavigationType()
  const restored = useRef(false)

  // Powrót z podstrony projektu: to samo miejsce i ten sam kafelek. Tylko przy montowaniu.
  useLayoutEffect(() => {
    restored.current = restoreHome(navigationType)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Obsługa wejścia z hashem (np. /portfolio → /#kontakt) — scroll po renderze.
  useEffect(() => {
    if (restored.current) {
      restored.current = false
      return
    }
    if (location.hash) {
      const id = location.hash.slice(1)
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
      }, 50)
    }
  }, [location])

  return (
    <main>
      <Seo
        path="/"
        title={`${SITE_NAME} · Automatyzacja Procesów Biznesowych`}
        description={HOME_DESCRIPTION}
        jsonLd={personLd}
      />
      {/* Co robisz → czy to działa → czy pomożesz mnie → jak to wygląda → kim jesteś → co dalej */}
      <Hero />
      <CaseStudies />
      <Services />
      <Process />
      <About />
      <Contact />
    </main>
  )
}

export default Home
