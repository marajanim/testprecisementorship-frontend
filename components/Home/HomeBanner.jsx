import { useStatic } from '@/providers/StaticProvider'
import { useEffect, useState } from 'react'
import { Carousel } from 'react-bootstrap'

const DEFAULT_BANNERS = ['/images/Slide1.png', '/images/Slide2.png', '/images/Slide3.png']

// The banner carousel, with the images set in Admin > Site.
const HomeBanner = () => {
  const staticData = useStatic()
  const [reduceMotion, setReduceMotion] = useState(false)
  const adminBanners = staticData?.data?.banner
  const banners = adminBanners?.length > 0 ? adminBanners : DEFAULT_BANNERS

  useEffect(() => {
    setReduceMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])

  return (
    <Carousel
      key={banners.length}
      interval={reduceMotion ? null : 5000}
      controls={banners.length > 1}
      indicators={banners.length > 1}
    >
      {banners.map((src, idx) => (
        <Carousel.Item key={src}>
          <img
            className='d-block w-100'
            src={src}
            onError={(e) => {
              if (!e.currentTarget.dataset.fallback) {
                e.currentTarget.dataset.fallback = 'true'
                e.currentTarget.src = DEFAULT_BANNERS[idx % DEFAULT_BANNERS.length]
              }
            }}
            alt={`Precise Mentorship banner ${idx + 1}`}
          />
        </Carousel.Item>
      ))}
    </Carousel>
  )
}

export default HomeBanner
