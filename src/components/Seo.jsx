import { SITE_NAME, DEFAULT_OG, canonicalUrl } from '../lib/seo'

// Metadane <head> per strona. React 19 natywnie wynosi <title>, <meta>, <link>
// i <script type="application/ld+json"> do <head> — zarówno w przeglądarce, jak
// i w prerenderze (skrypt scripts/prerender.mjs przenosi je z markupu do <head>).
// Dlatego NIE potrzebujemy react-helmet-async ani żadnego Providera.
//
// UWAGA: tagi, które emituje ten komponent, muszą być usunięte z index.html —
// inaczej w surowym HTML byłyby duplikaty, a crawler bierze pierwszy z brzegu.
function Seo({ path, title, description, image = DEFAULT_OG, noindex = false, jsonLd }) {
  const url = canonicalUrl(path)
  // Podstrony realizacji i wpisy bloga to treść typu „artykuł"; reszta (w tym listy
  // /portfolio i /blog) to zwykłe strony serwisu.
  const ogType =
    path.startsWith('/portfolio/') || path.startsWith('/blog/') ? 'article' : 'website'

  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {noindex && <meta name="robots" content="noindex,follow" />}

      <meta property="og:type" content={ogType} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />
      <meta property="og:image:alt" content={title} />
      <meta property="og:locale" content="pl_PL" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
    </>
  )
}

export default Seo
