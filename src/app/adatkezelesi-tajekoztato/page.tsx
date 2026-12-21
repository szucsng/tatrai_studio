import type { Metadata } from 'next'
import Link from 'next/link'
import PageShell from '@/components/PageShell'
import { siteConfig } from '@/lib/site'

const title = 'Adatkezelési tájékoztató'
const description =
  'Hogyan kezeljük a weboldalon megadott személyes adatokat: kapcsolatfelvétel, sütik, adatmegőrzés és az érintett jogai.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/adatkezelesi-tajekoztato' },
}

const sectionClass = 'border-b border-white/10 py-8 first:pt-0 last:border-b-0'
const headingClass = 'text-xl font-normal text-white md:text-2xl'
const textClass = 'mt-3 max-w-3xl text-sm leading-relaxed text-white/65 md:text-base'
const listClass = 'mt-3 max-w-3xl list-disc space-y-2 pl-5 text-sm leading-relaxed text-white/65 md:text-base'
const linkClass =
  'text-[#E0A458] underline underline-offset-4 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0A458]'

export default function AdatkezelesiTajekoztatoPage() {
  return (
    <PageShell
      title="Adatkezelési tájékoztató"
      lead="Röviden és érthetően: milyen adatokat kezelünk, miért, meddig, és hogyan élhetsz a jogaiddal."
    >
      <div>
        <p className="mb-8 text-xs uppercase tracking-[0.16em] text-white/45">
          Hatályos: 2026. december 21-től
        </p>

        <section className={sectionClass}>
          <h2 className={headingClass}>1. Az adatkezelő</h2>
          <p className={textClass}>
            Az adatkezelő {siteConfig.name} (fotós és videós), elérhetősége:{' '}
            <a href={`mailto:${siteConfig.email}`} className={linkClass}>
              {siteConfig.email}
            </a>
            . Az oldal címe:{' '}
            <a href={siteConfig.url} className={linkClass}>
              tatraistudio.szucsn.hu
            </a>
            .
          </p>
        </section>

        <section className={sectionClass}>
          <h2 className={headingClass}>2. Milyen adatokat kezelünk?</h2>
          <p className={textClass}>
            A <Link href="/kapcsolat" className={linkClass}>Kapcsolat</Link> oldalon található űrlap
            használatakor az alábbi adatokat adod meg:
          </p>
          <ul className={listClass}>
            <li>név,</li>
            <li>e-mail cím,</li>
            <li>a megkeresés témája (opcionális),</li>
            <li>az üzenet szövege.</li>
          </ul>
          <p className={textClass}>
            Az űrlap technikai okokból és visszaélések kiszűrése érdekében a kérés időpontját és a
            kapcsolódó hálózati azonosítót átmenetileg a szerver naplói is rögzíthetik.
          </p>
        </section>

        <section className={sectionClass}>
          <h2 className={headingClass}>3. Miért és milyen jogalappal kezeljük?</h2>
          <p className={textClass}>
            Az adatokat kizárólag a megkeresésed megválaszolására, illetve ajánlatadásra használjuk.
            A kezelés jogalapja az érintett hozzájárulása (GDPR 6. cikk (1) bekezdés a) pont), valamint
            az adatkezelő jogos érdeke a megkeresés megválaszolásához (GDPR 6. cikk (1) bekezdés f) pont).
            Az adatokat marketing célra nem használjuk, és harmadik félnek nem adjuk tovább.
          </p>
        </section>

        <section className={sectionClass}>
          <h2 className={headingClass}>4. Meddig tároljuk az adatokat?</h2>
          <p className={textClass}>
            A kapcsolatfelvételi üzeneteket a megkeresés megválaszolásáig és az esetleges együttműködés
            lezárásáig, de legfeljebb a törlési kérelmedig tároljuk. Kérésre az üzeneteket haladéktalanul
            töröljük.
          </p>
        </section>

        <section className={sectionClass}>
          <h2 className={headingClass}>5. Kik férnek hozzá az adatokhoz?</h2>
          <p className={textClass}>
            Az üzeneteket az adatkezelő látja a weboldal admin felületén, illetve e-mail értesítés
            formájában a megadott e-mail postafiókban. Az oldal működtetéséhez tárhelyszolgáltatót
            veszünk igénybe, amely az oldal adatait mint adatfeldolgozó tárolja.
          </p>
        </section>

        <section className={sectionClass}>
          <h2 className={headingClass}>6. Sütik és analitika</h2>
          <p className={textClass}>
            A nyilvános oldalak nem használnak hirdetési vagy követő sütiket, és nem alkalmaznak
            harmadik féltől származó látogatottságmérő eszközöket. Az admin felület bejelentkezéshez
            munkamenet-sütit használ, amely csak az adminisztrátorok böngészőjében jelenik meg.
          </p>
        </section>

        <section className={sectionClass}>
          <h2 className={headingClass}>7. Az érintett jogai</h2>
          <p className={textClass}>
            Bármikor kérheted a rólad kezelt adatokhoz való hozzáférést, azok helyesbítését, törlését,
            a kezelés korlátozását, valamint tiltakozhatsz az adatkezelés ellen, és visszavonhatod a
            hozzájárulásodat. Ezeket a kéréseket a{' '}
            <a href={`mailto:${siteConfig.email}`} className={linkClass}>
              {siteConfig.email}
            </a>{' '}
            címen jelezheted.
          </p>
          <p className={textClass}>
            Ha úgy érzed, hogy az adatkezelés nem felelt meg a jogszabályoknak, panaszt tehetsz a
            Nemzeti Adatvédelmi és Információszabadság Hatóságnál (NAIH, 1055 Budapest, Falk Miksa utca
            9–11.,{' '}
            <a href="https://naih.hu" target="_blank" rel="noopener noreferrer" className={linkClass}>
              naih.hu
            </a>
            ).
          </p>
        </section>
      </div>
    </PageShell>
  )
}
