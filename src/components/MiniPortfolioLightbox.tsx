'use client'

import Lightbox from 'yet-another-react-lightbox'
import 'yet-another-react-lightbox/styles.css'
import Video from 'yet-another-react-lightbox/plugins/video'

type MiniPortfolioLightboxProps = {
  index: number | null
  onClose: () => void
}

const slides = [
  {
    type: 'video' as const,
    sources: [{ src: '/header_video.mp4', type: 'video/mp4' }],
    width: 1920,
    height: 1080,
  },
  {
    src: '/indexkep2.jpg',
    alt: 'Kiemelt fotó munka — Tátrai Levente',
  },
  {
    type: 'video' as const,
    sources: [{ src: '/shortformvideo.mp4', type: 'video/mp4' }],
    width: 576,
    height: 1024,
  },
]

export default function MiniPortfolioLightbox({ index, onClose }: MiniPortfolioLightboxProps) {
  return (
    <Lightbox
      open={index !== null}
      close={onClose}
      index={index ?? 0}
      slides={slides}
      plugins={[Video]}
      carousel={{ finite: true, preload: 0, padding: '16px', spacing: '24px' }}
      styles={{ container: { backgroundColor: '#070b10' } }}
      video={{ controls: true, autoPlay: true, playsInline: true }}
    />
  )
}
