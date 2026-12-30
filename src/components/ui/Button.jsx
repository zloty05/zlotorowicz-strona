// Przycisk CTA — warianty primary (złoty), secondary (złota ramka) i dark (czarny,
// na złotawym tle sekcji Kontakt).
// Tekst na złocie jest czarny: biały ma tam kontrast 2,6:1 (wymagane 4,5:1).
// Renderuje <a> jeśli podano `href`, w przeciwnym razie <button>.
const base =
  'inline-flex min-h-[50px] items-center justify-center gap-2 whitespace-nowrap rounded-lg px-[26px] py-3 font-semibold transition-colors'

const variants = {
  primary: 'bg-gold text-ink hover:bg-gold-light',
  secondary: 'border border-gold bg-surface text-ink hover:bg-gold-subtle',
  dark: 'bg-ink text-white hover:bg-ink-soft',
}

function Button({ variant = 'primary', href, className = '', children, ...props }) {
  const classes = `${base} ${variants[variant]} ${className}`

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    )
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  )
}

export default Button
