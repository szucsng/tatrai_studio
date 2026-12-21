'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Lightbox from 'yet-another-react-lightbox'
import 'yet-another-react-lightbox/styles.css'
import Zoom from 'yet-another-react-lightbox/plugins/zoom'
import Video from 'yet-another-react-lightbox/plugins/video'
import { GalleryFooter, GalleryHeader } from '@/components/GalleryChrome'
import { formatEventDate } from '@/lib/format'
import { isVideoFile } from '@/lib/media'

function withVersion(url: string, version: string): string {
  return `${url}${url.includes('?') ? '&' : '?'}v=${encodeURIComponent(version)}`
}

function videoMimeType(filename: string): string {
  const extension = filename.toLowerCase().split('.').pop()

  switch (extension) {
    case 'mov':
      return 'video/quicktime'
    case 'webm':
      return 'video/webm'
    case 'mkv':
      return 'video/x-matroska'
    case 'avi':
      return 'video/x-msvideo'
    case 'm4v':
    case 'mp4':
    default:
      return 'video/mp4'
  }
}

const BROWSER_SAFE_IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif', 'bmp']

interface Image {
  id: string
  filename: string
  path: string
  thumbPath?: string | null
  mediumPath?: string | null
}

interface Event {
  id: string
  name: string
  description: string | null
  date: string
  images: Image[]
  organizers?: { user: { id: string; name: string } }[]
}

export default function EventDetailClient({ initialEvent }: { initialEvent: Event }) {
  const id = initialEvent.id
  const [event] = useState<Event>(initialEvent)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [showCopyToast, setShowCopyToast] = useState(false)
  const toastTimer = useRef<number | null>(null)

  // Deep link: /galeria/<id>?image=<imageId> közvetlenül a megfelelő képpel nyitja a lightboxot.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const imageParam = params.get('image')
    if (!imageParam) return

    const index = initialEvent.images.findIndex((image) => image.id === imageParam)
    if (index === -1) return

    const frame = requestAnimationFrame(() => {
      setCurrentImageIndex(index)
      setLightboxOpen(true)
    })
    return () => cancelAnimationFrame(frame)
  }, [initialEvent])

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current)
    }
  }, [])

  // A megosztott link mindig az éppen nézett képre mutasson.
  const syncImageParam = (index: number | null) => {
    if (typeof window === 'undefined') return

    const url = new URL(window.location.href)
    const image = index === null ? null : event.images[index]

    if (image) {
      url.searchParams.set('image', image.id)
    } else {
      url.searchParams.delete('image')
    }

    window.history.replaceState(window.history.state, '', url.toString())
  }

  const openLightbox = (index: number) => {
    setCurrentImageIndex(index)
    setLightboxOpen(true)
    syncImageParam(index)
  }

  const closeLightbox = () => {
    setLightboxOpen(false)
    syncImageParam(null)
  }

  const showToast = () => {
    setShowCopyToast(true)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setShowCopyToast(false), 3000)
  }

  const handleDownload = async (imagePath: string, filename: string) => {
    try {
      const response = await fetch(imagePath)
      const blob = await response.blob()

      const mimeType = isVideoFile(filename)
        ? videoMimeType(filename)
        : blob.type || 'application/octet-stream'

      const newBlob = new Blob([blob], { type: mimeType })
      const url = window.URL.createObjectURL(newBlob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (downloadError) {
      console.error('Hiba a fájl letöltése során:', downloadError)
    }
  }

  const handleShare = async (imageId: string) => {
    const shareUrl = `${window.location.origin}/galeria/${id}?image=${imageId}`

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl)
        showToast()
      } else {
        const textArea = document.createElement('textarea')
        textArea.value = shareUrl
        textArea.style.position = 'fixed'
        textArea.style.left = '-999999px'
        document.body.appendChild(textArea)
        textArea.select()

        try {
          document.execCommand('copy')
          showToast()
        } catch {
          alert('Link másolása nem támogatott: ' + shareUrl)
        }

        document.body.removeChild(textArea)
      }
    } catch (shareError) {
      console.error('Nem sikerült a link másolása:', shareError)
      alert('Nem sikerült a link másolása')
    }
  }

  const photos = event.images.filter((image) => !isVideoFile(image.filename))
  const videos = event.images.filter((image) => isVideoFile(image.filename))
  const organizers = event.organizers?.map((organizer) => organizer.user.name).join(', ') ?? ''

  const slides = event.images.map((image, index) => {
    if (isVideoFile(image.filename)) {
      const poster = image.mediumPath || image.thumbPath || undefined
      return {
        type: 'video' as const,
        sources: [{ src: image.path, type: videoMimeType(image.filename) }],
        poster,
        width: 1920,
        height: 1080,
      }
    }

    const extension = image.filename.split('.').pop()?.toLowerCase() || ''
    const browserSafe = BROWSER_SAFE_IMAGE_EXTENSIONS.includes(extension)
    const largeSrc = browserSafe
      ? image.path
      : image.mediumPath || image.thumbPath || image.path

    return {
      src: withVersion(largeSrc, image.id),
      alt: `${event.name} — ${index + 1}. kép`,
    }
  })

  return (
    <div className="flex min-h-screen flex-col bg-[#0b1016] text-[#f5f5f5]">
      <div className="grain" />
      <GalleryHeader />

      <main className="flex-1 pt-28 md:pt-32">
        {event && (
          <>
            <section className="pb-10 pt-4 md:pb-12 md:pt-6">
              <div className="container">
                <Link
                  href="/galeria"
                  className="inline-flex items-center gap-2 text-sm text-white/55 transition-colors hover:text-[#E0A458] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0A458]"
                >
                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  Vissza a galériához
                </Link>

                <div className="mt-8 flex flex-col gap-7 border-b border-white/10 pb-8 md:mt-10 md:flex-row md:items-end md:justify-between md:gap-12 md:pb-10">
                  <div className="max-w-3xl">
                    <p className="text-sm text-white/55">{formatEventDate(event.date)}</p>
                    <h1 className="mt-3 text-[clamp(2.5rem,5.5vw,4.5rem)] font-light leading-[1.04] tracking-tight">
                      {event.name}
                    </h1>
                    {event.description && (
                      <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white/65 md:text-base">
                        {event.description}
                      </p>
                    )}
                  </div>

                  <ul className="flex flex-wrap items-center gap-2 text-xs text-white/70 md:flex-col md:items-end md:gap-2.5">
                    {photos.length > 0 && (
                      <li className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">
                        {photos.length} fotó
                      </li>
                    )}
                    {videos.length > 0 && (
                      <li className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">
                        {videos.length} videó
                      </li>
                    )}
                    {organizers && (
                      <li className="px-1 text-white/55 md:text-right">{organizers}</li>
                    )}
                  </ul>
                </div>
              </div>
            </section>

            <section className="pb-16 md:pb-24">
              <div className="container">
                {event.images.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/12 px-6 py-16 text-center">
                    <p className="text-lg font-light text-white/85">
                      Ebben az eseményben még nincs média
                    </p>
                    <Link
                      href="/galeria"
                      className="mt-4 inline-block text-sm text-[#E0A458] underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0A458]"
                    >
                      Vissza a galériához
                    </Link>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:gap-3 lg:grid-cols-4">
                      {event.images.map((image, index) => {
                        const video = isVideoFile(image.filename)
                        const thumbSrc = image.thumbPath || image.mediumPath || null

                        return (
                          <button
                            key={image.id}
                            type="button"
                            onClick={() => openLightbox(index)}
                            aria-label={`${video ? 'Videó' : 'Kép'} megnyitása nagyban: ${image.filename}`}
                            className="group relative block aspect-square w-full overflow-hidden rounded-xl bg-white/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0A458] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b1016]"
                          >
                            {video ? (
                              thumbSrc ? (
                                <img
                                  src={withVersion(thumbSrc, image.id)}
                                  alt=""
                                  loading={index < 4 ? 'eager' : 'lazy'}
                                  decoding="async"
                                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                                />
                              ) : (
                                <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-white/[0.07] to-white/[0.02]" />
                              )
                            ) : (
                              <img
                                src={withVersion(thumbSrc || image.path, image.id)}
                                alt=""
                                loading={index < 4 ? 'eager' : 'lazy'}
                                decoding="async"
                                width={300}
                                height={300}
                                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                              />
                            )}

                            <span
                              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                              aria-hidden="true"
                            />

                            {video && (
                              <span className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
                                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white">
                                  <svg className="ml-0.5 h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M8 5v14l11-7z" />
                                  </svg>
                                </span>
                              </span>
                            )}

                            <span
                              className="pointer-events-none absolute right-3 top-3 flex h-8 w-8 translate-y-1 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
                              aria-hidden="true"
                            >
                              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                              </svg>
                            </span>
                          </button>
                        )
                      })}
                    </div>

                    <div className="mt-10 flex flex-col items-start justify-between gap-5 border-t border-white/10 pt-8 sm:flex-row sm:items-center">
                      <p className="text-sm text-white/55">
                        {photos.length} fotó
                        {videos.length > 0 ? ` · ${videos.length} videó` : ''} · {event.name}
                      </p>
                      <div className="flex flex-wrap gap-3">
                        <Link href="/galeria" className="btn btn-ghost text-sm">
                          Összes esemény
                        </Link>
                        <Link href="/kapcsolat" className="btn btn-accent text-sm">
                          Kapcsolatfelvétel
                        </Link>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </section>

            <Lightbox
              open={lightboxOpen}
              close={closeLightbox}
              slides={slides}
              index={currentImageIndex}
              plugins={[Zoom, Video]}
              on={{
                view: ({ index }) => {
                  setCurrentImageIndex(index)
                  syncImageParam(index)
                },
              }}
              carousel={{
                finite: true,
                preload: 1,
                padding: '16px',
                spacing: '24px',
              }}
              zoom={{
                maxZoomPixelRatio: 5,
                scrollToZoom: true,
                doubleClickMaxStops: 3,
              }}
              video={{
                controls: true,
                autoPlay: false,
                playsInline: true,
              }}
              styles={{
                container: { backgroundColor: '#070b10' },
              }}
              render={{
                controls: () => (
                  <div className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full border border-white/15 bg-black/55 px-4 py-1.5 text-xs tracking-[0.18em] text-white/85">
                    {String(currentImageIndex + 1).padStart(2, '0')} /{' '}
                    {String(event.images.length).padStart(2, '0')}
                  </div>
                ),
              }}
              toolbar={{
                buttons: [
                  <button
                    key="share"
                    type="button"
                    aria-label="Megosztás"
                    title="Megosztás"
                    className="yarl__button"
                    onClick={() => {
                      const imageId = event.images[currentImageIndex]?.id
                      if (imageId) {
                        handleShare(imageId)
                      }
                    }}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="yarl__icon"
                    >
                      <circle cx="18" cy="5" r="3" />
                      <circle cx="6" cy="12" r="3" />
                      <circle cx="18" cy="19" r="3" />
                      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                    </svg>
                  </button>,
                  <button
                    key="download"
                    type="button"
                    aria-label="Letöltés"
                    title="Letöltés"
                    className="yarl__button"
                    onClick={() => {
                      const image = event.images[currentImageIndex]
                      if (image) {
                        handleDownload(image.path, image.filename)
                      }
                    }}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="yarl__icon"
                    >
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                  </button>,
                  'close',
                ],
              }}
            />
          </>
        )}
      </main>

      <GalleryFooter />

      {showCopyToast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-[10001] -translate-x-1/2 animate-slide-up whitespace-nowrap border border-[#E0A458]/40 bg-[#0b1016] px-4 py-3 text-sm text-[#E0A458] shadow-xl"
        >
          Link a vágólapra másolva.
        </div>
      )}
    </div>
  )
}
