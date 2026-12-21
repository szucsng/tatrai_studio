import type { ReactNode } from 'react'
import { GalleryFooter, GalleryHeader, type ActivePage } from '@/components/GalleryChrome'

type PageShellProps = {
  title: string
  lead?: string
  active?: ActivePage | null
  children: ReactNode
}

export default function PageShell({ title, lead, active = null, children }: PageShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#0b1016] text-[#f5f5f5]">
      <div className="grain" />
      <GalleryHeader active={active} />

      <main className="flex-1 pb-20 pt-32 md:pb-28 md:pt-36">
        <div className="container">
          <div className="max-w-3xl border-b border-white/10 pb-8 md:pb-10">
            <h1 className="text-[clamp(2.5rem,6vw,4rem)] font-light leading-[1.04] tracking-tight">
              {title}
            </h1>
            {lead && (
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/65 md:text-lg">
                {lead}
              </p>
            )}
          </div>

          <div className="mt-10 md:mt-12">{children}</div>
        </div>
      </main>

      <GalleryFooter />
    </div>
  )
}
