import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Hero from '../components/sections/Hero'
import Services from '../components/sections/Services'
import Process from '../components/sections/Process'
import CaseStudies from '../components/sections/CaseStudies'
import About from '../components/sections/About'
import Contact from '../components/sections/Contact'
import Seo from '../components/Seo'
import { SITE_NAME, HOME_DESCRIPTION } from '../lib/seo'
import { personLd } from '../lib/jsonld'

function Home() {
  const location = useLocation()

  // Obsługa wejścia z hashem (np. /portfolio → /#kontakt) — scroll po renderze.
  useEffect(() => {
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
      <Hero />
      <Services />
      <Process />
      <CaseStudies />
      <About />
      <Contact />
    </main>
  )
}

export default Home
