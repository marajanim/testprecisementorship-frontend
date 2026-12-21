import VideoCarousel from '@/components/DistanceLearning/VideoCarousel'
import HomeAnnouncements from '@/components/Home/HomeAnnouncements'
import HomeBanner from '@/components/Home/HomeBanner'
import HomeCourses from '@/components/Home/HomeCourses'
import HomeTestimonials from '@/components/Home/HomeTestimonials'
import styles from '@/components/Home/Home.module.css'
import { useStatic } from '@/providers/StaticProvider'
import { useRouter } from 'next/router'
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const HomeVideos = () => {
  const staticData = useStatic()
  return <VideoCarousel youtubeUrls={staticData?.data?.youtube_video || []} />
}

// Live sections an admin can place with <div data-section="name"></div>.
export const HOME_SECTIONS = {
  banner: { label: 'Banner carousel (Admin > Site banners)', render: () => <HomeBanner /> },
  courses: { label: 'Courses with batch and goal filters', render: ({ courses }) => <HomeCourses courses={courses} /> },
  announcements: { label: 'Announcements', render: () => <HomeAnnouncements /> },
  testimonials: { label: 'Testimonials', render: () => <HomeTestimonials /> },
  videos: { label: 'YouTube video carousel', render: () => <HomeVideos /> },
}

// class="hero container" -> the hashed CSS-module names, so the HTML can use the home page styles.
// Classes that aren't in Home.module.css (Bootstrap ones, for example) stay as written.
const mapClasses = (html) =>
  html.replace(/\bclass=(["'])(.*?)\1/g, (match, quote, names) => {
    const mapped = names
      .split(/\s+/)
      .filter(Boolean)
      .map((name) => styles[name] || name)
      .join(' ')
    return `class=${quote}${mapped}${quote}`
  })

const CustomHomeBody = ({ html, courses }) => {
  const router = useRouter()
  const bodyRef = useRef(null)
  const [slots, setSlots] = useState([])
  const markup = useMemo(() => ({ __html: mapClasses(html) }), [html])

  // Find the section tags once the HTML is on the page, then render each live section into its tag.
  useEffect(() => {
    const found = Array.from(bodyRef.current?.querySelectorAll('[data-section]') || [])
      .filter((el) => HOME_SECTIONS[el.dataset.section])
      .map((el, idx) => ({ el, name: el.dataset.section, key: `${el.dataset.section}-${idx}` }))
    setSlots(found)
  }, [markup])

  // Links to pages on this site open without a full page load.
  const handleClick = (event) => {
    const link = event.target.closest?.('a[href]')
    if (!link || link.target || event.defaultPrevented || event.button !== 0) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const href = link.getAttribute('href')
    if (!href?.startsWith('/') || href.startsWith('//')) return
    event.preventDefault()
    router.push(href)
  }

  return (
    <>
      <div ref={bodyRef} className={styles.customBody} onClick={handleClick} dangerouslySetInnerHTML={markup} />
      {slots.map(({ el, name, key }) => createPortal(HOME_SECTIONS[name].render({ courses }), el, key))}
    </>
  )
}

export default CustomHomeBody
