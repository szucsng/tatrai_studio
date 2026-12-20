import Link from 'next/link'
import { GalleryFooter, GalleryHeader } from '@/components/GalleryChrome'

export default function EventNotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#0b1016] text-[#f5f5f5]">
      <div className="grain" />
      <GalleryHeader />

      <main className="flex flex-1 items-center justify-center px-5 pb-20 pt-32">
        <div className="max-w-md text-center">
          <p className="text-sm tracking-[0.2em] text-white/55">404</p>
          <h1 className="mt-3 text-[clamp(2rem,5vw,2.75rem)] font-light leading-tight tracking-tight">
            A galéria nem található
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/60 md:text-base">
            Lehet, hogy törölték, vagy hibás a megosztott link. Nézd meg az összes elérhető
            eseményt a galériában.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/galeria" className="btn btn-accent text-sm">
              Galéria megnyitása
            </Link>
            <Link href="/" className="btn btn-ghost text-sm">
              Főoldal
            </Link>
          </div>
        </div>
      </main>

      <GalleryFooter />
    </div>
  )
}
