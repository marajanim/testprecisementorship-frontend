import React, { useState } from 'react'
import { useQuery } from 'react-query'
import { API } from '@/api'
import A from '@/components/pm/A'
import { ArrowUpRight } from '@/components/pm/PmCourseCard'

const INITIAL_COUNT = 4

const initials = (name = '') => {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (!words.length) return ''
  if (/[\u0980-\u09FF]/.test(words[0])) return words[0].charAt(0)
  return (words[0].charAt(0) + (words[1]?.charAt(0) || '')).toUpperCase()
}

// Admins often paste the name at the end of the quote: drop it, and the outer quote marks.
const cleanQuote = (item) => {
  let text = (item?.text || '').trim()
  if (item?.name) text = text.replace(new RegExp(`\\s*-\\s*${item.name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}.*$`), '')
  return text.replace(/"\s*"/g, ' ').replace(/^"|"$/g, '').trim()
}

const isVideo = (link = '') => /youtu\.?be/.test(link)

const Story = ({ item, dark }) => (
  <figure style={{ margin: '0', background: dark ? '#221638' : '#FFFFFF', color: dark ? '#FFFFFF' : '#221638', border: `1px solid ${dark ? '#221638' : '#ECE8F1'}`, borderRadius: '28px', padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
    <span aria-hidden='true' style={{ fontSize: '64px', lineHeight: '0.6', height: '30px', fontWeight: '800', color: dark ? '#F4A39C' : '#C9281E' }}>
      “
    </span>
    <blockquote className='pm-qt' style={{ margin: '0', flex: '1', fontSize: '18px', lineHeight: '1.75' }}>
      {cleanQuote(item)}
    </blockquote>
    <figcaption className='pm-fcap' style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingTop: '18px', borderTop: `1px solid ${dark ? 'rgba(255,255,255,0.14)' : '#ECE8F1'}` }}>
      {item.photo ? (
        <img src={item.photo} alt='' loading='lazy' style={{ width: '46px', height: '46px', flexShrink: '0', borderRadius: '50%', objectFit: 'cover' }} />
      ) : (
        <span aria-hidden='true' style={{ width: '46px', height: '46px', flexShrink: '0', borderRadius: '50%', background: dark ? '#FFFFFF' : '#F5F1F9', color: '#C9281E', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {initials(item.name)}
        </span>
      )}
      <span style={{ flex: '1', minWidth: '0', display: 'flex', flexDirection: 'column' }}>
        <span style={{ fontWeight: '700', fontSize: '16px' }}>{item.name}</span>
        {item.designation && <span style={{ fontSize: '14px', color: dark ? '#E9E1F1' : '#5C5668' }}>{item.designation.replace(/\s*,\s*/g, ' · ').replace(/\s+/g, ' ').trim()}</span>}
      </span>
      {item.link && (
        <A href={item.link} target='_blank' rel='noopener noreferrer' style={{ flexShrink: '0', display: 'flex', alignItems: 'center', gap: '6px', minHeight: '44px', fontSize: '14px', fontWeight: '700', color: dark ? '#FFFFFF' : '#C9281E', textDecoration: 'none' }}>
          {isVideo(item.link) ? 'ভিডিও দেখো' : 'পুরো গল্প দেখো'}
          <ArrowUpRight size={16} />
        </A>
      )}
    </figcaption>
  </figure>
)

export default function HomeStories() {
  const [showAll, setShowAll] = useState(false)
  const { data } = useQuery([API.MISC.GET_STATIC.name], API.MISC.GET_STATIC)
  const stories = data?.data?.testimonial?.filter((t) => t?.text) || []
  if (!stories.length) return null

  return (
    <section className='pm-sec' style={{ padding: '0 0 104px' }}>
      <div className='pm-wrap' style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '40px' }}>
          <span style={{ fontSize: '14px', fontWeight: '700', letterSpacing: '0.08em', color: '#C9281E' }}>STUDENT STORIES</span>
          <h2 className='pm-th2' style={{ margin: '0', fontFamily: 'Inter, LiShamim, sans-serif', fontSize: '48px', lineHeight: '1.25', fontWeight: '800' }}>
            শিক্ষার্থীরা যা বলছে
          </h2>
        </div>
        <div className='pm-g2' style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '20px' }}>
          {(showAll ? stories : stories.slice(0, INITIAL_COUNT)).map((item, idx) => (
            <Story key={item._id || idx} item={item} dark={idx === 0} />
          ))}
        </div>
        {!showAll && stories.length > INITIAL_COUNT && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '32px' }}>
            <button type='button' className='pm-chip' onClick={() => setShowAll(true)} style={{ display: 'flex', alignItems: 'center', height: '52px', padding: '0 26px', borderRadius: '999px', fontSize: '17px', fontWeight: '600', background: '#FFFFFF', color: '#C9281E', border: '1.5px solid #E9E1F1', cursor: 'pointer', fontFamily: 'inherit' }}>
              আরও দেখো
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
