// Stałe SEO współdzielone przez komponenty (Seo.jsx, jsonld.js) i skrypty builda
// (scripts/prerender.mjs, scripts/build-sitemap.mjs). Jedno źródło prawdy dla
// origin — canonical, og:url i sitemapa muszą mówić tym samym głosem.

export const ORIGIN = 'https://zlotorowicz.com'
export const SITE_NAME = 'Kacper Złotorowicz'
export const DEFAULT_OG = `${ORIGIN}/og-image.png`

// Opis strony głównej — ten sam tekst trafia do <meta description>, og:description
// i do JSON-LD Person.
export const HOME_DESCRIPTION =
  'Kacper Złotorowicz — Automatyzacja Procesów Biznesowych. Buduję systemy, które przejmują żmudne, powtarzalne zadania w Twojej firmie — szybko, tanio i z użyciem AI tam gdzie to naprawdę ma sens.'

// Skraca opis do limitu snippetu SERP (~160 zn.) — ucina na granicy słowa, żeby nie
// zostawiać połowy wyrazu, i dokleja wielokropek.
export const clamp = (text, max = 160) => {
  if (!text) return ''
  if (text.length <= max) return text
  const cut = text.slice(0, max - 1)
  const lastSpace = cut.lastIndexOf(' ')
  return (lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trimEnd() + '…'
}

// Pełny URL kanoniczny dla ścieżki aplikacji.
//
// Ukośnik na końcu jest ISTOTNY: prerender zapisuje strony jako katalog/index.html,
// a Cloudflare Pages przekierowuje wtedy /portfolio → /portfolio/ (HTTP 308).
// Gdyby canonical wskazywał wariant bez ukośnika, wskazywałby na adres, który się
// przekierowuje — sprzeczny sygnał dla Google. Zweryfikowane na `wrangler pages dev`.
export const canonicalUrl = (path) => `${ORIGIN}${path.endsWith('/') ? path : `${path}/`}`
