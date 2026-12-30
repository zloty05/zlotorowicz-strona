import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { CheckCircle2, Loader2 } from 'lucide-react'
import Button from '../ui/Button'
import { LINKEDIN_URL } from '../../lib/jsonld'
import { bookingLinkProps } from '../../lib/booking'

const EMAIL = 'kacper@zlotorowicz.com'

const inputBase =
  'mt-1.5 block w-full rounded-lg border border-[#8f8879] bg-surface-card px-[13px] py-[11px] text-base font-normal text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-gold'

// Etykieta obejmuje pole, więc jest z nim powiązana bez ręcznych id.
function Field({ label, optional = false, error, className = '', children }) {
  return (
    <div className={className}>
      <label className="block text-[15px] font-semibold">
        {label}{' '}
        {optional && <span className="text-sm font-normal text-[#5c5c5c]">(opcjonalnie)</span>}
        {children}
      </label>
      {error && (
        <p role="alert" className="mt-1 text-sm font-medium text-red-700">
          {error.message}
        </p>
      )}
    </div>
  )
}

function Contact() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm()
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const onSubmit = async (data) => {
    setError('')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error || 'Nie udało się wysłać wiadomości.')
      }
      setSent(true)
      reset()
    } catch (err) {
      setError(err.message || 'Coś poszło nie tak. Spróbuj ponownie lub napisz na e-mail.')
    }
  }

  return (
    <section id="kontakt" className="bg-gold-subtle">
      <div className="mx-auto grid max-w-page gap-10 px-6 py-14 md:py-24 lg:grid-cols-[5fr_6fr] lg:gap-20">
        {/* Ścieżka pierwsza: rezerwacja terminu (Microsoft Bookings, nowa karta). */}
        <div>
          <h2 className="text-balance text-[clamp(2rem,3.6vw,3.125rem)] font-bold leading-[1.05] tracking-[-0.035em]">
            Opowiedz, na co brakuje Ci&nbsp;narzędzia
          </h2>
          <p className="mb-6 mt-[18px] text-lg text-ink-soft">
            30 minut, bezpłatnie i&nbsp;bez zobowiązań. Wybierasz wolny termin w&nbsp;kalendarzu.
          </p>
          <Button {...bookingLinkProps} className="w-full sm:w-auto">
            Umów bezpłatną rozmowę
          </Button>
          <div className="mt-8 flex flex-col items-start gap-1">
            <a href={`mailto:${EMAIL}`} className="link-gold py-1.5">
              {EMAIL}
            </a>
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="link-gold py-1.5"
            >
              LinkedIn
            </a>
          </div>
        </div>

        {/* Ścieżka druga: formularz — dla tych, którzy wolą najpierw napisać. */}
        <div id="formularz">
          {sent ? (
            <div
              role="status"
              className="flex flex-col items-start gap-4 rounded-lg border border-surface-border bg-surface-card p-8"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gold-subtle text-gold-dark">
                <CheckCircle2 size={28} aria-hidden="true" />
              </span>
              <h3 className="text-xl font-bold">Dziękuję za wiadomość!</h3>
              <p className="text-ink-soft">Odezwę się do Ciebie w&nbsp;ciągu 24 godzin.</p>
              <button type="button" onClick={() => setSent(false)} className="link-gold py-1.5">
                Wyślij kolejną wiadomość
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              aria-labelledby="formularz-tytul"
              className="grid gap-4 sm:grid-cols-2"
            >
              <h3
                id="formularz-tytul"
                className="text-xl font-bold leading-tight tracking-[-0.01em] sm:col-span-2"
              >
                Wolisz napisać? Odpowiem w&nbsp;ciągu 24&nbsp;godzin.
              </h3>

              <Field
                label="Co robisz ręcznie, a wolałbyś, żeby działo się samo?"
                error={errors.message}
                className="sm:col-span-2"
              >
                <textarea
                  rows={4}
                  aria-invalid={Boolean(errors.message)}
                  className={`${inputBase} resize-y`}
                  {...register('message', { required: 'Opisz proces lub problem' })}
                />
              </Field>

              <Field label="Imię i nazwisko" error={errors.name}>
                <input
                  autoComplete="name"
                  aria-invalid={Boolean(errors.name)}
                  className={inputBase}
                  {...register('name', { required: 'Podaj imię i nazwisko' })}
                />
              </Field>

              <Field label="E-mail" error={errors.email}>
                <input
                  type="email"
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                  className={inputBase}
                  {...register('email', {
                    required: 'Podaj adres e-mail',
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: 'Niepoprawny adres e-mail',
                    },
                  })}
                />
              </Field>

              <Field label="Firma" optional>
                <input autoComplete="organization" className={inputBase} {...register('company')} />
              </Field>

              <Field label="Telefon" optional>
                <input type="tel" autoComplete="tel" className={inputBase} {...register('phone')} />
              </Field>

              {/* Honeypot — pułapka na boty. Ukryte i poza tab-order; ludzie go nie
                  wypełniają. Jeśli przyjdzie z wartością, backend cicho odrzuca. */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
                {...register('website')}
              />

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:col-span-2"
                >
                  {error}
                </p>
              )}

              <div className="sm:col-span-2">
                <Button
                  type="submit"
                  variant="dark"
                  disabled={isSubmitting}
                  className="w-full disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {isSubmitting && <Loader2 size={18} className="animate-spin" />}
                  {isSubmitting ? 'Wysyłam…' : 'Wyślij wiadomość'}
                </Button>

                <p className="mt-4 text-sm text-[#5c5c5c]">
                  Wysyłając formularz, akceptujesz{' '}
                  <Link
                    to="/polityka-prywatnosci"
                    className="text-ink underline decoration-gold underline-offset-4"
                  >
                    Politykę Prywatności
                  </Link>{' '}
                  i&nbsp;wyrażasz zgodę na kontakt w&nbsp;sprawie Twojego zapytania.
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

export default Contact
