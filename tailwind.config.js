import typography from '@tailwindcss/typography'

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      // Kolumna strony głównej, nagłówka i stopki: 1120 px treści + 2 × 24 px marginesu.
      maxWidth: { page: '73rem' },
      colors: {
        gold: {
          DEFAULT: '#C4992A',
          light: '#D4AA3A',
          dark: '#A07A18',
          subtle: '#F5EDD6',
        },
        ink: {
          DEFAULT: '#111111',
          soft: '#333333',
          muted: '#666666',
          faint: '#999999',
        },
        surface: {
          DEFAULT: '#FAFAF8',
          card: '#FFFFFF',
          border: '#E8E4DC',
          hover: '#F2EFE8',
        },
      },
      // Treść wpisu bloga (klasa `prose`). Domyślne szarości pluginu rozjeżdżają się
      // z paletą marki, więc mapujemy wszystko na tokeny ink/gold/surface. Wpis ma
      // wyglądać jak część tej strony, nie jak wklejony dokument.
      typography: ({ theme }) => ({
        brand: {
          css: {
            '--tw-prose-body': theme('colors.ink.soft'),
            '--tw-prose-headings': theme('colors.ink.DEFAULT'),
            '--tw-prose-bold': theme('colors.ink.DEFAULT'),
            '--tw-prose-links': theme('colors.gold.dark'),
            '--tw-prose-counters': theme('colors.gold.DEFAULT'),
            '--tw-prose-bullets': theme('colors.gold.DEFAULT'),
            '--tw-prose-quotes': theme('colors.ink.soft'),
            '--tw-prose-quote-borders': theme('colors.gold.DEFAULT'),
            '--tw-prose-hr': theme('colors.surface.border'),
            '--tw-prose-captions': theme('colors.ink.faint'),
            '--tw-prose-code': theme('colors.gold.dark'),
            '--tw-prose-th-borders': theme('colors.surface.border'),
            '--tw-prose-td-borders': theme('colors.surface.border'),
            maxWidth: '68ch',
            a: { fontWeight: '600', textUnderlineOffset: '3px' },
            'a:hover': { color: theme('colors.gold.DEFAULT') },
            blockquote: { fontStyle: 'italic', fontWeight: '400' },
            // Bez domyślnych cudzysłowów pluginu — w polskim cytacie zostawiamy „ ".
            'blockquote p:first-of-type::before': { content: 'none' },
            'blockquote p:last-of-type::after': { content: 'none' },
            // `code` inline: tło + ramka jak w Badge variant="tag".
            code: {
              backgroundColor: theme('colors.surface.hover'),
              border: `1px solid ${theme('colors.surface.border')}`,
              borderRadius: theme('borderRadius.DEFAULT'),
              padding: '0.125rem 0.3rem',
              fontWeight: '500',
            },
            'code::before': { content: 'none' },
            'code::after': { content: 'none' },
            // Blok kodu: jasny, spójny z kartami. `overflow-x` chroni układ na mobile.
            pre: {
              backgroundColor: theme('colors.surface.hover'),
              color: theme('colors.ink.soft'),
              border: `1px solid ${theme('colors.surface.border')}`,
              borderRadius: theme('borderRadius.lg'),
              overflowX: 'auto',
            },
            'pre code': {
              backgroundColor: 'transparent',
              border: '0',
              padding: '0',
              color: 'inherit',
              fontWeight: '400',
            },
            // Schematy rysowane inline w SVG (patrz scripts/build-posts.mjs). `currentColor`
            // wewnątrz rysunku dziedziczy kolor tekstu, więc schemat trzyma paletę strony.
            figure: { marginTop: '2rem', marginBottom: '2rem' },
            'figure svg': {
              display: 'block',
              width: '100%',
              height: 'auto',
              color: theme('colors.ink.soft'),
            },
            figcaption: {
              marginTop: '0.75rem',
              fontSize: '0.875rem',
              lineHeight: '1.6',
              color: theme('colors.ink.faint'),
              textAlign: 'left',
            },
          },
        },
      }),
    },
  },
  plugins: [typography],
}
