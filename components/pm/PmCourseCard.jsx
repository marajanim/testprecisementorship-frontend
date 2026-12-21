import React from 'react'
import A from '@/components/pm/A'
import { COVER_GRADIENT, COVER_ICON, CoverImage, courseImage } from '@/components/pm/covers'
import { cleanTitle, formatPrice, getBatch, getCourseGroups, getCourseLink, getCourseTargets, getDiscountPercent, TARGETS } from '@/utils/courseFilters'

// Which cover a course gets, and the small caps line on it ("VARSITY", "HUMANITIES · BUSINESS").
export const getCourseKind = (course) => {
  const groups = getCourseGroups(course)
  const targets = getCourseTargets(course)
  const families = new Set(targets.map((t) => ({ du: 'varsity', buet: 'engineering', dmc: 'medical' }[t] || t)))
  if (groups.includes('humanities') && groups.includes('business')) return 'humbiz'
  if (groups.includes('humanities') || groups.includes('business')) return 'humanities'
  if (families.size > 1) return 'multi'
  if (families.has('medical')) return 'medical'
  if (families.has('engineering')) return 'engineering'
  return 'varsity'
}

export const getCourseKicker = (course) => {
  const groups = getCourseGroups(course)
  const labels = []
  if (groups.includes('humanities')) labels.push('Humanities')
  if (groups.includes('business')) labels.push('Business')
  getCourseTargets(course).forEach((id) => {
    const t = TARGETS.find((x) => x.id === id)
    if (t) labels.push(t.label)
  })
  if (!labels.length) labels.push(course?.type === 'bundle' ? 'Bundle' : 'Course')
  return labels.join(' · ').toUpperCase()
}

// "Humanities Mentorship Bundle ( Bangla +English +GK )" -> title + "Bangla + English + GK".
export const splitTitle = (course) => {
  const batch = getBatch(course)
  let title = (batch !== 'other' ? cleanTitle(course?.title) : course?.title || '').trim()
  let sub = course?.tagline || ''
  const m = title.match(/^(.*?)\s*[(\[]\s*([^()\[\]]+?)\s*[)\]]\s*$/)
  if (m && m[1].length > 8) {
    title = m[1]
    if (!sub) sub = m[2].replace(/\s*\+\s*/g, ' + ')
  }
  return { title, sub }
}

export const countMentors = (course) =>
  (course?.instructor_name || '')
    .split(/,|\n/)
    .map((x) => x.trim())
    .filter(Boolean).length

const StackIcon = () => (
  <svg width='18' height='18' viewBox='0 0 24 24' aria-hidden='true'>
    <path fill='currentColor' d='M19.0215 10.3145C21.0073 11.1088 22 11.5065 22 12C22 12.4935 21.0073 12.8912 19.0215 13.6855L18.2334 14L19.0215 14.3145C21.0073 15.1088 22 15.5065 22 16C22 16.4935 21.0073 16.8912 19.0215 17.6855L16.2129 18.8086C14.227 19.6029 13.2339 20 12 20C10.7661 20 9.773 19.6029 7.78711 18.8086L4.97852 17.6855C2.9927 16.8912 2 16.4935 2 16C2 15.5065 2.9927 15.1088 4.97852 14.3145L5.7666 14L4.97852 13.6855C2.9927 12.8912 2 12.4935 2 12C2 11.5065 2.9927 11.1088 4.97852 10.3145L5.7666 10L7.78711 10.8086C9.773 11.6029 10.7661 12 12 12C13.2339 12 14.227 11.6029 16.2129 10.8086L18.2334 10L19.0215 10.3145Z' opacity='.4'></path>
    <path fill='currentColor' d='M12 4C13.2339 4 14.227 4.39705 16.2129 5.19141L19.0215 6.31445C21.0073 7.10878 22 7.50646 22 8C22 8.49354 21.0073 8.89122 19.0215 9.68555L16.2129 10.8086C14.227 11.6029 13.2339 12 12 12C10.7661 12 9.773 11.6029 7.78711 10.8086L4.97852 9.68555C2.9927 8.89122 2 8.49354 2 8C2 7.50646 2.9927 7.10878 4.97852 6.31445L7.78711 5.19141C9.773 4.39705 10.7661 4 12 4Z'></path>
  </svg>
)

const Person = () => (
  <svg width='13' height='13' viewBox='0 0 24 24' aria-hidden='true'>
    <g fill='none' stroke='currentColor' strokeLinecap='round' strokeWidth='1.5'>
      <circle cx='12' cy='6' r='4'></circle>
      <ellipse cx='12' cy='17' rx='7' ry='4'></ellipse>
    </g>
  </svg>
)

const avatar = (bg, ml) => ({ width: '26px', height: '26px', borderRadius: '50%', background: bg, border: '2px solid #FFFFFF', marginLeft: ml, color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center' })

export const ArrowUpRight = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox='0 0 24 24' aria-hidden='true'>
    <path fill='none' stroke='currentColor' strokeLinecap='round' strokeLinejoin='round' strokeWidth='1.5' d='M6 18L18 6M18 15V6H9'></path>
  </svg>
)

const priceLabel = (course) => {
  if (course?.free) return 'Free'
  if (course?.type === 'membership') {
    const prices = (course.course_ids || []).map((p) => p?.price).filter(Number.isFinite)
    return prices.length ? `From BDT ${formatPrice(Math.min(...prices))}` : 'Membership'
  }
  return `BDT ${formatPrice(course?.price)}`
}

const PmCourseCard = ({ course, owned = false, className = '', coverHeight = 176 }) => {
  const kind = getCourseKind(course)
  const batch = getBatch(course)
  const { title, sub } = splitTitle(course)
  const courseCount = course?.course_ids?.length || 0
  const mentors = countMentors(course)
  const discount = getDiscountPercent(course)
  const image = courseImage(course)

  return (
    <A className={`pm-lift ${className}`.trim()} href={getCourseLink(course)} style={{ background: '#FFFFFF', border: '1px solid #ECE8F1', borderRadius: '28px', padding: '10px', display: 'flex', flexDirection: 'column', textDecoration: 'none', color: '#221638', boxShadow: '0 18px 40px rgba(34,22,56,0.08)', minWidth: '0' }}>
      {image ? (
        <div style={{ position: 'relative' }}>
          <CoverImage src={image} />
          {(course?.is_popular || discount > 0) && (
            <span style={{ position: 'absolute', right: '12px', top: '12px', height: '28px', padding: '0 12px', borderRadius: '999px', background: '#C9281E', color: '#FFFFFF', fontSize: '13px', fontWeight: '700', display: 'flex', alignItems: 'center' }}>
              {discount > 0 ? `${discount}% OFF` : 'Most popular'}
            </span>
          )}
        </div>
      ) : (
      <div style={{ position: 'relative', overflow: 'hidden', height: `${coverHeight}px`, borderRadius: '20px', background: COVER_GRADIENT[kind], color: 'rgba(255,255,255,0.9)' }}>
        <span aria-hidden='true' style={{ position: 'absolute', right: '-18px', bottom: '-30px', transform: 'rotate(-12deg)', display: 'flex' }}>
          {COVER_ICON[kind]}
        </span>
        {batch !== 'other' && (
          <span style={{ position: 'absolute', left: '14px', top: '14px', height: '30px', padding: '0 12px', borderRadius: '999px', background: '#FFFFFF', color: '#221638', fontSize: '13px', fontWeight: '700', display: 'flex', alignItems: 'center' }}>
            HSC {batch}
          </span>
        )}
        {(course?.is_popular || discount > 0) && (
          <span style={{ position: 'absolute', right: '14px', top: '14px', height: '30px', padding: '0 12px', borderRadius: '999px', background: '#C9281E', color: '#FFFFFF', fontSize: '13px', fontWeight: '700', display: 'flex', alignItems: 'center' }}>
            {discount > 0 ? `${discount}% OFF` : 'Most popular'}
          </span>
        )}
        <span style={{ position: 'absolute', left: '16px', bottom: '16px', right: '120px', color: '#FFFFFF', fontSize: '12px', fontWeight: '700', letterSpacing: '0.08em', lineHeight: '1.5' }}>
          {getCourseKicker(course)}
        </span>
      </div>
      )}
      <div style={{ padding: '18px 12px 10px', display: 'flex', flexDirection: 'column', gap: '12px', flex: '1' }}>
        <span style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span style={{ fontSize: '21px', lineHeight: '1.35', fontWeight: '700', letterSpacing: '-0.01em', overflowWrap: 'anywhere' }}>{title}</span>
          {sub && <span style={{ fontSize: '14px', lineHeight: '1.5', color: '#5C5668' }}>{sub}</span>}
        </span>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 14px', fontSize: '14px', color: '#5C5668', marginTop: 'auto' }}>
          {courseCount > 0 && (
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ color: '#C9281E', display: 'flex' }}>
                <StackIcon />
              </span>
              {course?.type === 'membership' ? `${courseCount} packages` : `${courseCount} courses`}
            </span>
          )}
          {mentors > 0 && (
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span aria-hidden='true' style={{ display: 'flex', alignItems: 'center' }}>
                <span style={avatar('#C9281E', '0px')}>
                  <Person />
                </span>
                {mentors > 1 && (
                  <span style={avatar('#785A9D', '-9px')}>
                    <Person />
                  </span>
                )}
                {mentors > 2 && (
                  <span style={avatar('#221638', '-9px')}>
                    <Person />
                  </span>
                )}
              </span>
              {mentors === 1 ? '1 mentor' : `${mentors} mentors`}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '14px', borderTop: '1px solid #ECE8F1' }}>
          {owned ? (
            <span style={{ fontSize: '16px', fontWeight: '700', color: '#C9281E' }}>Continue course</span>
          ) : (
            <span style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '13px', color: '#5C5668' }}>
                {discount > 0 ? (
                  <>
                    Course fee <s style={{ marginLeft: '4px' }}>BDT {formatPrice(course.old_price)}</s>
                  </>
                ) : (
                  'Course fee'
                )}
              </span>
              <span style={{ fontSize: '21px', fontWeight: '800' }}>{priceLabel(course)}</span>
            </span>
          )}
          <span className='pm-bp' style={{ width: '46px', height: '46px', borderRadius: '50%', background: '#C9281E', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 18px rgba(34,22,56,0.3)' }} aria-hidden='true'>
            <ArrowUpRight />
          </span>
        </div>
      </div>
    </A>
  )
}

export default PmCourseCard
