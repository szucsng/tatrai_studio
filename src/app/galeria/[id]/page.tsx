import { cache } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import EventDetailClient from '@/components/EventDetailClient'
import { prisma } from '@/lib/prisma'
import { siteConfig } from '@/lib/site'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ id: string }> }

const getEvent = cache(async (id: string) => {
  return prisma.event.findUnique({
    where: { id },
    include: {
      images: true,
      organizers: { include: { user: { select: { id: true, name: true } } } },
    },
  })
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const event = await getEvent(id).catch(() => null)
  if (!event) {
    return {
      title: 'A galéria nem található',
      robots: { index: false, follow: false },
    }
  }

  const firstImage = event.images[0]
  const image = firstImage?.mediumPath || firstImage?.thumbPath || firstImage?.path
  const description =
    event.description ||
    `${event.name} — fotó- és videógaléria a Tátrai Stúdiótól.`
  const url = `${siteConfig.url}/galeria/${event.id}`

  return {
    title: event.name,
    description,
    alternates: { canonical: `/galeria/${event.id}` },
    openGraph: {
      title: `${event.name} — ${siteConfig.name}`,
      description,
      url,
      siteName: siteConfig.studio,
      locale: 'hu_HU',
      type: 'article',
      images: image
        ? [{ url: image, alt: event.name }]
        : [{ url: '/aboutkep2.jpg', width: 5379, height: 3586, alt: event.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${event.name} — ${siteConfig.name}`,
      description,
      images: [image || '/aboutkep2.jpg'],
    },
  }
}

export default async function EventDetailPage({ params }: Props) {
  const { id } = await params
  const event = await getEvent(id)
  if (!event) notFound()

  const url = `${siteConfig.url}/galeria/${event.id}`
  const images = event.images
    .filter((image) => !/\.(mp4|mov|avi|mkv|webm|m4v)$/i.test(image.filename))
    .map((image) => new URL(image.path, siteConfig.url).href)
  const description =
    event.description ||
    `${event.name} — fotó- és videógaléria a Tátrai Stúdiótól.`

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ImageGallery',
        '@id': `${url}#gallery`,
        name: event.name,
        description,
        url,
        datePublished: event.date.toISOString(),
        dateModified: event.updatedAt.toISOString(),
        inLanguage: 'hu-HU',
        image: images,
        author: { '@id': `${siteConfig.url}/#person` },
        isPartOf: { '@id': `${siteConfig.url}/#website` },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Kezdőlap', item: siteConfig.url },
          { '@type': 'ListItem', position: 2, name: 'Galéria', item: `${siteConfig.url}/galeria` },
          { '@type': 'ListItem', position: 3, name: event.name, item: url },
        ],
      },
    ],
  }

  const initialEvent = {
    id: event.id,
    name: event.name,
    description: event.description,
    date: event.date.toISOString(),
    images: event.images.map((image) => ({
      id: image.id,
      filename: image.filename,
      path: image.path,
      thumbPath: image.thumbPath,
      mediumPath: image.mediumPath,
    })),
    organizers: event.organizers.map((organizer) => ({
      user: { id: organizer.user.id, name: organizer.user.name },
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <EventDetailClient initialEvent={initialEvent} />
    </>
  )
}
