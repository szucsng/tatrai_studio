import type { Metadata } from 'next'
import { prisma } from '@/lib/prisma'
import GalleryBrowser, { type GalleryEvent } from '@/components/GalleryBrowser'
import { GalleryFooter, GalleryHeader } from '@/components/GalleryChrome'
import HeroVideo from '@/components/HeroVideo'
import { isVideoFile } from '@/lib/media'

const title = 'Galéria';
const description = 'Rendezvények, emberek és pillanatok — fotó- és videógaléria eseményekre bontva.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/galeria' },
  openGraph: {
    title: `${title} — Tátrai Levente`,
    description,
    url: 'https://tatraistudio.szucsn.hu/galeria',
    siteName: 'Tátrai Stúdió',
    locale: 'hu_HU',
    type: 'website',
    images: [{ url: '/aboutkep2.jpg', width: 5379, height: 3586, alt: 'Tátrai Levente galéria' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${title} — Tátrai Levente`,
    description,
    images: ['/aboutkep2.jpg'],
  },
};

export const dynamic = 'force-dynamic'

export default async function GaleriaPage() {
  const events = await prisma.event.findMany({
    select: {
      id: true,
      name: true,
      description: true,
      date: true,
      images: {
        select: {
          id: true,
          filename: true,
          path: true,
          thumbPath: true,
          mediumPath: true,
        },
      },
    },
    orderBy: { date: 'desc' },
  })

  const galleryEvents: GalleryEvent[] = events.map((event) => {
    const photos = event.images.filter((image) => !isVideoFile(image.filename))
    const videos = event.images.filter((image) => isVideoFile(image.filename))
    const coverImage =
      photos.find((image) => image.mediumPath || image.thumbPath || image.path) ?? null

    return {
      id: event.id,
      name: event.name,
      description: event.description,
      date: event.date.toISOString(),
      photoCount: photos.length,
      videoCount: videos.length,
      cover: coverImage
        ? {
            id: coverImage.id,
            src: (coverImage.mediumPath || coverImage.thumbPath || coverImage.path) as string,
          }
        : null,
    }
  })

  const totalPhotos = galleryEvents.reduce((sum, event) => sum + event.photoCount, 0)
  const totalVideos = galleryEvents.reduce((sum, event) => sum + event.videoCount, 0)
  const heroStats = [
    `${galleryEvents.length} esemény`,
    totalPhotos > 0 ? `${totalPhotos} fotó` : null,
    totalVideos > 0 ? `${totalVideos} videó` : null,
  ]
    .filter(Boolean)
    .join(' · ')

  const collectionData = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': 'https://tatraistudio.szucsn.hu/galeria#page',
    url: 'https://tatraistudio.szucsn.hu/galeria',
    name: 'Galéria — Tátrai Levente',
    description,
    inLanguage: 'hu-HU',
    isPartOf: { '@id': 'https://tatraistudio.szucsn.hu/#website' },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: galleryEvents.length,
      itemListElement: galleryEvents.map((event, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: event.name,
        url: `https://tatraistudio.szucsn.hu/galeria/${event.id}`,
      })),
    },
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#0b1016] text-[#f5f5f5]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionData) }}
      />
      <div className="grain" />
      <GalleryHeader />

      <main className="flex-1">
        <section className="relative flex min-h-[62vh] items-center justify-center overflow-hidden text-center md:min-h-[70vh]">
          <HeroVideo src="/header_video.mp4" />
          <div className="absolute inset-0 z-10 bg-gradient-to-b from-[#0b1016]/65 via-[#0b1016]/35 to-[#0b1016]" />

          <div className="container relative z-20">
            <div className="pb-6 pt-24">
              <h1 className="text-[clamp(3.25rem,12vw,8.5rem)] font-light uppercase leading-[0.9] tracking-[0.01em]">
                Galéria
              </h1>
              <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-white/70 md:mt-5 md:text-lg">
                Rendezvények, emberek és pillanatok.
              </p>
              {galleryEvents.length > 0 && (
                <p className="mt-6 text-xs uppercase tracking-[0.2em] text-white/55">{heroStats}</p>
              )}
            </div>
          </div>
        </section>

        <section id="esemenyek" className="scroll-mt-24 py-14 md:py-20">
          <div className="container">
            <GalleryBrowser events={galleryEvents} />
          </div>
        </section>
      </main>

      <GalleryFooter />
    </div>
  )
}
