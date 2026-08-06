// Dane strukturalne schema.org. Wszystkie wartości pochodzą z realnej treści strony,
// z src/data/projects.js i z frontmattera wpisów — nic nie jest zmyślone.
//
// Świadomie NIE dodajemy Review/AggregateRating: nieweryfikowalne dane strukturalne
// grożą ręczną karą od Google.
//
// Daty: nie podajemy ich tam, gdzie byłyby zmyślone (realizacje nie mają dat wdrożenia
// w danych). Wpisy bloga to inny przypadek — `datePublished` pochodzi z frontmattera
// i jest widoczne na stronie, więc jest weryfikowalne. Google wymaga go dla BlogPosting.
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
  // Portret 4:5, nie oryginał z całą sylwetką — Person.image ma pokazywać twarz.
  image: `${ORIGIN}/photo-kacper-portret.jpg`,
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

// Wpis bloga. URL-e z ukośnikiem na końcu — spójnie z canonicalUrl() i sitemapą.
export const blogPostingLd = (post) => ({
  '@context': 'https://schema.org',
  '@type': 'BlogPosting',
  headline: post.title,
  description: post.excerpt,
  url: `${ORIGIN}/blog/${post.slug}/`,
  image: DEFAULT_OG,
  datePublished: post.date,
  inLanguage: 'pl-PL',
  ...(post.tags.length > 0 ? { keywords: post.tags.join(', ') } : {}),
  author: { '@type': 'Person', name: SITE_NAME, url: `${ORIGIN}/` },
  publisher: { '@type': 'Person', name: SITE_NAME, url: `${ORIGIN}/` },
  mainEntityOfPage: { '@type': 'WebPage', '@id': `${ORIGIN}/blog/${post.slug}/` },
})
