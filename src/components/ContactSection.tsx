'use client'

import { useRef, useState } from 'react'
import { siteConfig } from '@/lib/site'

const TOPICS = [
  'Short form videó',
  'Kisfilm / brand videó',
  'Fotózás',
  'Utómunka',
  'Egyéb megkeresés',
]

const fieldClass =
  'w-full rounded-xl border border-white/12 bg-[#0b1016]/60 px-4 py-3 text-base text-white outline-none transition-colors duration-200 placeholder:text-white/50 hover:border-white/25 focus:border-[#E0A458] focus:ring-2 focus:ring-[#E0A458]/30'

const labelClass = 'mb-2 block text-sm text-white/70'

type Status = 'idle' | 'sending' | 'success' | 'error'

export default function ContactSection() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [website, setWebsite] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const copyTimer = useRef<number | null>(null)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status === 'sending') return

    setStatus('sending')
    setError('')

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message, website }),
      })
      const data = await response.json().catch(() => ({}))

      if (response.ok) {
        setStatus('success')
      } else {
        setStatus('error')
        setError(data.error || 'Most nem sikerült elküldeni az üzenetet. Próbáld újra kicsit később.')
      }
    } catch {
      setStatus('error')
      setError('Hálózati hiba történt. Ellenőrizd az internetkapcsolatot, vagy írj közvetlenül e-mailt.')
    }
  }

  const resetForm = () => {
    setName('')
    setEmail('')
    setSubject('')
    setMessage('')
    setWebsite('')
    setError('')
    setStatus('idle')
  }

  const copyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(siteConfig.email)
      } else {
        const textArea = document.createElement('textarea')
        textArea.value = siteConfig.email
        textArea.style.position = 'fixed'
        textArea.style.left = '-9999px'
        document.body.appendChild(textArea)
        textArea.select()
        document.execCommand('copy')
        document.body.removeChild(textArea)
      }
      setCopied(true)
      if (copyTimer.current) window.clearTimeout(copyTimer.current)
      copyTimer.current = window.setTimeout(() => setCopied(false), 2500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
      <aside className="space-y-6">
        <div>
          <h2 className="text-2xl font-light tracking-tight text-white md:text-3xl">
            Írj, és válaszolok
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-white/65 md:text-base">
            Nem kell kész briefnek lennie – elég pár mondat arról, min dolgozol, milyen célt szeretnél
            elérni és mikorra kellene az anyag. Ha van referencia vagy nyersanyag, azt is megírhatod.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <p className="text-xs uppercase tracking-[0.16em] text-white/50">Közvetlen elérés</p>
          <a
            href={`mailto:${siteConfig.email}`}
            className="mt-2 inline-block break-all text-xl font-light text-white transition-colors hover:text-[#E0A458] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0A458] md:text-2xl"
          >
            {siteConfig.email}
          </a>
          <button
            type="button"
            onClick={copyEmail}
            className="mt-4 inline-flex h-10 items-center gap-2 rounded-full border border-white/15 px-4 text-xs text-white/80 transition-colors hover:border-[#E0A458] hover:text-[#E0A458] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0A458]"
          >
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <rect x="9" y="9" width="11" height="11" rx="2" strokeWidth={1.8} />
              <path d="M5 15V6a2 2 0 0 1 2-2h9" strokeWidth={1.8} strokeLinecap="round" />
            </svg>
            {copied ? 'E-mail cím másolva' : 'E-mail cím másolása'}
          </button>

          <div className="mt-5 space-y-2 border-t border-white/10 pt-5 text-sm text-white/60">
            <p>
              <span className="text-white/85">Helyszín:</span> {siteConfig.location}
            </p>
            <p>
              <span className="text-white/85">Válasz:</span> e-mailben, a megadott címre
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
          <p className="text-sm text-white/80">Miben segíthetek?</p>
          <ul className="mt-3 space-y-2 text-sm text-white/60">
            {TOPICS.slice(0, 4).map((topic) => (
              <li key={topic} className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E0A458]" aria-hidden="true" />
                {topic}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 md:p-8">
        {status === 'success' ? (
          <div role="status" className="flex h-full flex-col items-start justify-center py-6">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#E0A458]/40 text-[#E0A458]">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m5 13 4 4L19 7" />
              </svg>
            </span>
            <h2 className="mt-5 text-2xl font-light text-white md:text-3xl">Köszönöm, megkaptam!</h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-white/65 md:text-base">
              Az üzenetedet elmentettem{email ? (
                <>
                  , a választ a(z) <span className="text-white/85">{email}</span> címre fogom küldeni
                </>
              ) : (
                ''
              )}
              . Ha sürgős, közvetlenül is írhatsz a{' '}
              <a
                href={`mailto:${siteConfig.email}`}
                className="text-[#E0A458] underline underline-offset-4"
              >
                {siteConfig.email}
              </a>{' '}
              címre.
            </p>
            <button
              type="button"
              onClick={resetForm}
              className="btn btn-ghost mt-8 text-sm"
            >
              Új üzenet írása
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className={labelClass}>
                  Név <span className="text-[#E0A458]">*</span>
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Neved"
                  className={fieldClass}
                />
              </div>
              <div>
                <label htmlFor="contact-email" className={labelClass}>
                  E-mail <span className="text-[#E0A458]">*</span>
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  maxLength={190}
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="te@pelda.hu"
                  className={fieldClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-subject" className={labelClass}>
                Téma
              </label>
              <select
                id="contact-subject"
                name="subject"
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                className={fieldClass}
              >
                <option value="">Válassz témát (opcionális)</option>
                {TOPICS.map((topic) => (
                  <option key={topic} value={topic}>
                    {topic}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="contact-message" className={labelClass}>
                Üzenet <span className="text-[#E0A458]">*</span>
              </label>
              <textarea
                id="contact-message"
                name="message"
                required
                minLength={10}
                maxLength={5000}
                rows={6}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Pár mondat a projektről, a célról és a határidőről…"
                className={`${fieldClass} resize-y`}
              />
            </div>

            {/* Honeypot mező robotok ellen – emberi látogató nem látja */}
            <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
              <label htmlFor="contact-website">Weboldal</label>
              <input
                id="contact-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
              />
            </div>

            {status === 'error' && (
              <div
                role="alert"
                className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm leading-relaxed text-red-200"
              >
                {error}{' '}
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="font-medium text-white underline underline-offset-4"
                >
                  Írj e-mailt közvetlenül
                </a>
                .
              </div>
            )}

            <div className="flex flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-xs text-xs leading-relaxed text-white/50">
                Az adataidat kizárólag a válaszadáshoz használom fel.
              </p>
              <button
                type="submit"
                disabled={status === 'sending'}
                className="btn btn-accent min-w-[180px] justify-center text-sm disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === 'sending' ? 'Küldés…' : 'Üzenet elküldése'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
