// Microsoft Bookings (M365 Business Basic) — rezerwacja terminu rozmowy.
// Świadomie link, nie iframe: widget MS ładowałby skrypty i cookies strony trzeciej
// u każdego odwiedzającego bez jego akcji, co wymagałoby bannera zgody (dziś strona
// go nie ma, bo nie używa żadnej analityki). Po kliknięciu użytkownik wychodzi na
// domenę Microsoftu i tam obowiązuje ich polityka prywatności.
export const BOOKING_URL =
  'https://outlook.office.com/book/Rezerwacje@zlotorowicz.com/?ismsaljsauthenabled'

// Propsy wspólne dla każdego linku do Bookings — otwarcie w nowej karcie
// (użytkownik nie traci kontekstu strony), noopener/noreferrer ze względów
// bezpieczeństwa, aria-label bo sam tekst przycisku nie mówi o nowej karcie.
export const bookingLinkProps = {
  href: BOOKING_URL,
  target: '_blank',
  rel: 'noopener noreferrer',
  'aria-label': 'Umów bezpłatną rozmowę — otwiera kalendarz rezerwacji w nowej karcie',
}
