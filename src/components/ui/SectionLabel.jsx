// Eyebrow label — złota kreska + uppercase tekst. Poprzedza każdy nagłówek H2.
//
// `as` pozwala nadać etykiecie rangę nagłówka (np. as="h2") tam, gdzie pełni ona
// rolę tytułu sekcji — bez tego treść ma poprawną strukturę wizualną, ale płaską
// semantycznie. Klasy Tailwind nadpisują domyślny rozmiar nagłówka, więc wygląd
// pozostaje identyczny.
//
// `align="center"` jest potrzebne w wyśrodkowanym Hero. Domyślne "left" zostawia
// wszystkie pozostałe sekcje bez zmian.
function SectionLabel({ label, as: Tag = 'span', align = 'left' }) {
  return (
    <div
      className={`mb-3 flex items-center gap-2 ${align === 'center' ? 'justify-center' : ''}`}
    >
      <span className="inline-block h-px w-5 bg-gold" />
      <Tag className="text-xs font-medium uppercase tracking-widest text-gold">
        {label}
      </Tag>
    </div>
  )
}

export default SectionLabel
