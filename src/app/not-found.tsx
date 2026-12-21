import Link from 'next/link'
import { GalleryFooter, GalleryHeader } from '@/components/GalleryChrome'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#0b1016] text-[#f5f5f5]">
      <div className="grain" />
      <GalleryHeader active={null} />

      <main className="flex flex-1 items-center justify-center px-5 pb-20 pt-32">
        <div className="max-w-md text-center">
          <p className="text-sm tracking-[0.2em] text-white/55">404</p>
          <h1 className="mt-3 text-[clamp(2rem,5vw,2.75rem)] font-light leading-tight tracking-tight">
            Az oldal nem található
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/60 md:text-base">
            Lehet, hogy elírás történt a címben, vagy az oldal már nem elérhető. Nézz körül a
            galériában, vagy vedd fel velem a kapcsolatot.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/" className="btn btn-accent text-sm">
              Főoldal
            </Link>
            <Link href="/galeria" className="btn btn-ghost text-sm">
              Galéria
            </Link>
            <Link href="/kapcsolat" className="btn btn-ghost text-sm">
              Kapcsolat
            </Link>
          </div>
        </div>
      </main>

      <GalleryFooter />
    </div>
  )
}
