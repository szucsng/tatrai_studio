'use client'

import Link from 'next/link'
import { useId, useMemo, useState } from 'react'
import { formatEventDate } from '@/lib/format'

function withVersion(url: string, version: string): string {
  return `${url}${url.includes('?') ? '&' : '?'}v=${encodeURIComponent(version)}`
}

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function mediaLabel(photoCount: number, videoCount: number): string {
  const parts: string[] = []
  if (photoCount > 0) parts.push(`${photoCount} fotó`)
  if (videoCount > 0) parts.push(`${videoCount} videó`)
  return parts.join(' · ') || 'Hamarosan'
}

export type GalleryEvent = {
  id: string
  name: string
  description: string | null
  date: string
  photoCount: number
  videoCount: number
  cover: {
    id: string
    src: string
  } | null
}

type GalleryBrowserProps = {
  events: GalleryEvent[]
}

export default function GalleryBrowser({ events }: GalleryBrowserProps) {
  const [query, setQuery] = useState('')
  const searchId = useId()
  const normalizedQuery = normalize(query.trim())

  const totalPhotos = useMemo(
    () => events.reduce((sum, event) => sum + event.photoCount, 0),
    [events]
  )
  const totalVideos = useMemo(
    () => events.reduce((sum, event) => sum + event.videoCount, 0),
    [events]
  )

  const filteredEvents = useMemo(() => {
    if (!normalizedQuery) return events
    return events.filter((event) =>
      normalize(`${event.name} ${event.description ?? ''}`).includes(normalizedQuery)
    )
  }, [events, normalizedQuery])

  const isSearching = normalizedQuery.length > 0
  const [featuredEvent, ...otherEvents] = filteredEvents

  const summary = isSearching
    ? `${filteredEvents.length} találat a(z) „${query.trim()}” keresésre`
    : [
        `${events.length} esemény`,
        totalPhotos > 0 ? `${totalPhotos} fotó` : null,
        totalVideos > 0 ? `${totalVideos} videó` : null,
      ]
        .filter(Boolean)
        .join(' · ')

  return (
    <div>
      <div className="flex flex-col gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-[clamp(2rem,4vw,2.75rem)] font-light leading-tight tracking-tight text-white">
            Rendezvények
          </h2>
          <p className="mt-2 text-sm text-white/55" aria-live="polite">
            {events.length === 0 ? 'Még nincs feltöltött esemény' : summary}
          </p>
        </div>

        <label htmlFor={searchId} className="relative block w-full md:w-72">
          <span className="sr-only">Keresés esemény neve vagy leírása szerint</span>
          <svg
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" strokeWidth={1.8} />
            <path strokeLinecap="round" strokeWidth={1.8} d="m20 20-3.2-3.2" />
          </svg>
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setQuery('')
            }}
            placeholder="Keresés események között"
            autoComplete="off"
            className="h-12 w-full rounded-full border border-white/12 bg-white/[0.04] pl-11 pr-11 text-base text-white outline-none transition-colors duration-200 placeholder:text-white/50 hover:border-white/20 focus:border-[#E0A458] focus:ring-2 focus:ring-[#E0A458]/30 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Keresés törlése"
              className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-white/50 transition-colors hover:text-[#E0A458] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0A458]"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </label>
      </div>

      {events.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-white/12 px-6 py-20 text-center">
          <p className="text-lg font-light text-white/85">Még nincs feltöltött esemény</p>
          <p className="mt-2 text-sm text-white/50">Az első galéria hamarosan érkezik.</p>
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-white/12 px-6 py-20 text-center">
          <p className="text-lg font-light text-white/85">Nincs találat</p>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-white/55">
            Próbálj más szót, vagy töröld a keresést az összes esemény megtekintéséhez.
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-6 inline-flex h-11 items-center justify-center rounded-full border border-white/15 px-5 text-sm text-white/85 transition-colors hover:border-[#E0A458] hover:text-[#E0A458] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0A458]"
          >
            Keresés törlése
          </button>
        </div>
      ) : (
        <div className="mt-8 md:mt-10">
          {featuredEvent && <FeaturedEventCard event={featuredEvent} />}

          {otherEvents.length > 0 && (
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {otherEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0A458] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0b1016]'

function CoverImage({
  event,
  priority = false,
  className = '',
}: {
  event: GalleryEvent
  priority?: boolean
  className?: string
}) {
  if (!event.cover) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-white/[0.07] to-white/[0.02]">
        <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/20 text-white/70">
          <svg className="ml-0.5 h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
      </div>
    )
  }

  return (
    <img
      src={withVersion(event.cover.src, event.cover.id)}
      alt={`${event.name} — borítókép`}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      className={`h-full w-full object-cover transition-transform duration-700 ease-out ${className}`}
    />
  )
}

function EventMeta({ event }: { event: GalleryEvent }) {
  return (
    <ul className="flex flex-wrap items-center gap-2 text-xs text-white/65">
      {event.photoCount > 0 && (
        <li className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">
          {event.photoCount} fotó
        </li>
      )}
      {event.videoCount > 0 && (
        <li className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">
          {event.videoCount} videó
        </li>
      )}
    </ul>
  )
}

function ArrowIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      className={`h-4 w-4 ${className}`}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  )
}

function FeaturedEventCard({ event }: { event: GalleryEvent }) {
  return (
    <Link
      href={`/galeria/${event.id}`}
      className={`group grid overflow-hidden rounded-2xl border border-white/10 bg-[#10161f] transition-colors duration-300 hover:border-white/25 lg:grid-cols-[1.08fr_0.92fr] ${focusRing}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-white/[0.03] lg:aspect-auto lg:min-h-[440px]">
        <CoverImage
          event={event}
          priority
          className="object-[center_28%] group-hover:scale-[1.04]"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#10161f] via-[#10161f]/10 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-[#10161f]"
          aria-hidden="true"
        />
      </div>

      <div className="flex flex-col justify-between gap-8 p-6 sm:p-8 lg:p-10">
        <div>
          <p className="text-sm text-white/55">{formatEventDate(event.date)}</p>
          <h3 className="mt-3 text-[clamp(1.9rem,3.4vw,2.75rem)] font-light leading-[1.08] tracking-tight text-white">
            {event.name}
          </h3>
          {event.description && (
            <p className="mt-4 line-clamp-4 max-w-md text-sm leading-relaxed text-white/65 md:text-base">
              {event.description}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-5">
          <EventMeta event={event} />
          <span className="inline-flex items-center gap-2 text-sm text-[#E0A458]">
            Galéria megnyitása
            <ArrowIcon className="transition-transform duration-300 group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </Link>
  )
}

function EventCard({ event }: { event: GalleryEvent }) {
  return (
    <Link
      href={`/galeria/${event.id}`}
      className={`group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#10161f] transition-colors duration-300 hover:border-white/25 ${focusRing}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-white/[0.03]">
        <CoverImage event={event} className="group-hover:scale-[1.05]" />
        <span className="absolute right-3 top-3 rounded-full bg-black/60 px-3 py-1 text-[11px] font-medium tracking-wide text-white/90">
          {mediaLabel(event.photoCount, event.videoCount)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs text-white/50">{formatEventDate(event.date)}</p>
        <h3 className="mt-1.5 text-lg leading-snug text-white/95">{event.name}</h3>
        {event.description && (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-white/55">
            {event.description}
          </p>
        )}
        <span className="mt-auto inline-flex items-center gap-2 pt-4 text-sm text-[#E0A458]">
          Megnézem
          <ArrowIcon className="transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  )
}
