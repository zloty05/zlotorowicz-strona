// Mały tag — kategoria karty lub element stacku technologicznego.
// Wariant `category` (złoty, wyróżniony) i `tag` (szary, neutralny).
// Wariant `status` — etap prac projektu, który nie jest jeszcze wdrożony.
const variants = {
  category:
    'bg-gold-subtle text-gold-dark border border-gold/20',
  status: 'bg-surface-card text-ink-soft border border-ink-faint',
  tag: 'bg-surface-hover text-ink-faint border border-surface-border',
}

function Badge({ variant = 'tag', className = '', children }) {
  return (
    <span
      className={`inline-block rounded-sm px-2.5 py-1 text-sm font-medium ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  )
}

export default Badge
