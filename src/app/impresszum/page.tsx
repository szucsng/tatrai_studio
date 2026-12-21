import type { Metadata } from 'next'
import Link from 'next/link'
import PageShell from '@/components/PageShell'
import { siteConfig } from '@/lib/site'

const title = 'Impresszum'
const description = 'A tatraistudio.szucsn.hu oldal üzemeltetőjének és elérhetőségeinek adatai.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/impresszum' },
}

const sectionClass = 'border-b border-white/10 py-8 first:pt-0 last:border-b-0'
const headingClass = 'text-xl font-normal text-white md:text-2xl'
const textClass = 'mt-3 max-w-2xl text-sm leading-relaxed text-white/65 md:text-base'
const linkClass =
  'text-[#E0A458] underline underline-offset-4 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0A458]'

export default function ImpresszumPage() {
  return (
    <PageShell title="Impresszum" lead="Az oldal üzemeltetőjének adatai.">
      <div>
        <section className={sectionClass}>
          <h2 className={headingClass}>Üzemeltető</h2>
          <dl className="mt-4 grid max-w-xl gap-3 text-sm md:text-base">
            <div className="flex flex-col gap-1 sm:flex-row sm:gap-3">
              <dt className="w-40 shrink-0 text-white/50">Név</dt>
              <dd className="text-white/85">Tátrai Levente</dd>
            </div>
            <div className="flex flex-col gap-1 sm:flex-row sm:gap-3">
              <dt className="w-40 shrink-0 text-white/50">Tevékenység</dt>
              <dd className="text-white/85">Fotózás, videózás, short form videó és utómunka</dd>
            </div>
            <div className="flex flex-col gap-1 sm:flex-row sm:gap-3">
              <dt className="w-40 shrink-0 text-white/50">Elérhetőség</dt>
              <dd>
                <a href={`mailto:${siteConfig.email}`} className={linkClass}>
                  {siteConfig.email}
                </a>
              </dd>
            </div>
            <div className="flex flex-col gap-1 sm:flex-row sm:gap-3">
              <dt className="w-40 shrink-0 text-white/50">Tevékenység helye</dt>
              <dd className="text-white/85">{siteConfig.location}</dd>
            </div>
            <div className="flex flex-col gap-1 sm:flex-row sm:gap-3">
              <dt className="w-40 shrink-0 text-white/50">Weboldal</dt>
              <dd>
                <a href={siteConfig.url} className={linkClass}>
                  tatraistudio.szucsn.hu
                </a>
              </dd>
            </div>
          </dl>
        </section>

        <section className={sectionClass}>
          <h2 className={headingClass}>Tárhelyszolgáltató</h2>
          <p className={textClass}>
            A weboldal tárhelyét a domainhez tartozó tárhelyszolgáltató biztosítja. A tárhelyszolgáltató
            pontos adatai az üzemeltetőnél kérhetők a{' '}
            <a href={`mailto:${siteConfig.email}`} className={linkClass}>
              {siteConfig.email}
            </a>{' '}
            címen.
          </p>
        </section>

        <section className={sectionClass}>
          <h2 className={headingClass}>Szerzői jogok</h2>
          <p className={textClass}>
            Az oldalon található valamennyi fotó, videó és szöveg szerzői jogi védelem alatt áll.
            A tartalmak bármilyen felhasználása – beleértve a másolást, terjesztést vagy kereskedelmi
            célú felhasználást – csak az üzemeltető előzetes írásbeli engedélyével lehetséges.
          </p>
        </section>

        <section className={sectionClass}>
          <h2 className={headingClass}>Adatkezelés</h2>
          <p className={textClass}>
            A személyes adatok kezeléséről az{' '}
            <Link href="/adatkezelesi-tajekoztato" className={linkClass}>
              Adatkezelési tájékoztatóban
            </Link>{' '}
            olvashatsz részletesen.
          </p>
        </section>
      </div>
    </PageShell>
  )
}
