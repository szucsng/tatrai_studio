import type { Metadata } from 'next'
import PageShell from '@/components/PageShell'
import ContactSection from '@/components/ContactSection'
import { siteConfig } from '@/lib/site'

const title = 'Kapcsolat'
const description =
  'Vedd fel velem a kapcsolatot: short form videó, kisfilm, fotózás vagy utómunka – írj pár mondatot a projektedről, és válaszolok.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/kapcsolat' },
  openGraph: {
    title: `${title} — ${siteConfig.name}`,
    description,
    url: `${siteConfig.url}/kapcsolat`,
    siteName: siteConfig.studio,
    locale: 'hu_HU',
    type: 'website',
    images: [{ url: '/aboutkep2.jpg', width: 5379, height: 3586, alt: 'Tátrai Levente' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${title} — ${siteConfig.name}`,
    description,
    images: ['/aboutkep2.jpg'],
  },
}

export default function KapcsolatPage() {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    '@id': `${siteConfig.url}/kapcsolat#page`,
    url: `${siteConfig.url}/kapcsolat`,
    name: `Kapcsolat — ${siteConfig.name}`,
    description,
    inLanguage: 'hu-HU',
    isPartOf: { '@id': `${siteConfig.url}/#website` },
    mainEntity: {
      '@type': 'Person',
      '@id': `${siteConfig.url}/#person`,
      name: siteConfig.name,
      email: `mailto:${siteConfig.email}`,
      url: siteConfig.url,
    },
  }

  return (
    <PageShell title="Kapcsolat" lead="Van egy ötleted, vagy kész anyagot szeretnél jobbá tenni? Írj bátran." active="kapcsolat">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <ContactSection />
    </PageShell>
  )
}
