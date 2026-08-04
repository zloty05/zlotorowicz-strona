// Dane strukturalne schema.org. Wszystkie wartości pochodzą z realnej treści strony
// i z src/data/projects.js — nic nie jest zmyślone. Świadomie NIE dodajemy
// Review/AggregateRating ani dat publikacji: nieweryfikowalne dane strukturalne
// grożą ręczną karą od Google.
import { ORIGIN, SITE_NAME, DEFAULT_OG, HOME_DESCRIPTION, clamp } from './seo.js'

// Jedyny potwierdzony profil zewnętrzny w kodzie (Contact.jsx). GitHuba nie ma —
// nie wymyślamy go.
export const LINKEDIN_URL =
  'https://www.linkedin.com/in/kacper-z%C5%82otorowicz-5a68b4159/'

// Strona główna — kto stoi za serwisem.
export const personLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: SITE_NAME,
  url: `${ORIGIN}/`,
  image: `${ORIGIN}/photo-kacper.jpg`,
  jobTitle: 'Automatyzacja Procesów Biznesowych',
  description: HOME_DESCRIPTION,
  knowsAbout: [
    'Automatyzacja procesów biznesowych',
    'Integracje systemów',
    'Sztuczna inteligencja w przetwarzaniu dokumentów',
    'Aplikacje SaaS',
  ],
  sameAs: [LINKEDIN_URL],
}

// Podstrona realizacji — opisuje konkretny projekt.
export const creativeWorkLd = (p) => ({
  '@context': 'https://schema.org',
  '@type': 'CreativeWork',
  name: p.title,
  headline: p.tagline,
  description: clamp(p.solution, 300),
  url: `${ORIGIN}/portfolio/${p.slug}`,
  image: DEFAULT_OG,
  inLanguage: 'pl-PL',
  genre: p.category,
  keywords: p.stack.join(', '),
  author: { '@type': 'Person', name: SITE_NAME, url: `${ORIGIN}/` },
  // Tylko translatescorm ma publiczny adres produkcyjny.
  ...(p.liveUrl ? { sameAs: [p.liveUrl] } : {}),
})
