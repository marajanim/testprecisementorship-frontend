import React from 'react'
import A from '@/components/pm/A'
import { COVER_GRADIENT, COVER_ICON, CoverImage, courseImage } from '@/components/pm/covers'
import { ChevronRight } from '@/components/pm/icons'
import { countMentors, getCourseKind, splitTitle } from '@/components/pm/PmCourseCard'
import { getBatch } from '@/utils/courseFilters'

// Where "Continue" goes for a course the student owns.
// From a bundle page, the course link names the bundle (?bundle=), so the class
// player can show that bundle's Facebook group links under 'প্রশ্ন করো'.
export const continueLink = (course, bundle) =>
  course?.type === 'bundle' ? `/bundle-details/${course?.short_id}` : `/course-details/${course?.short_id}${bundle ? `?bundle=${encodeURIComponent(bundle)}` : ''}`

// An enrolled course in the student area.
export default function StudentCourseCard({ course, bundle }) {
  const kind = getCourseKind(course)
  const batch = getBatch(course)
  const { title } = splitTitle(course)
  const count = (course?.course_ids || []).length
  const mentors = countMentors(course)
  const meta = [count > 0 ? `${count} courses` : null, mentors > 0 ? `${mentors} ${mentors === 1 ? 'mentor' : 'mentors'}` : null].filter(Boolean).join(' · ')

  return (
    <A className='pm-lift' href={continueLink(course, bundle)} style={{ background: '#FFFFFF', border: '1px solid #ECE8F1', borderRadius: '28px', padding: '10px', display: 'flex', flexDirection: 'column', textDecoration: 'none', color: '#221638', minWidth: '0' }}>
      {courseImage(course) ? (
        <CoverImage src={courseImage(course)} radius='16px' />
      ) : (
      <span style={{ position: 'relative', display: 'block' }}>
        <span aria-hidden='true' style={{ display: 'block', position: 'relative', overflow: 'hidden', flexShrink: '0', width: '100%', height: '150px', borderRadius: '16px', background: COVER_GRADIENT[kind], color: 'rgba(255,255,255,0.9)' }}>
          <span style={{ position: 'absolute', right: '-10px', bottom: '-14px', transform: 'rotate(-12deg) scale(0.8)', transformOrigin: 'bottom right', display: 'flex' }}>{COVER_ICON[kind]}</span>
        </span>
        {batch !== 'other' && <span style={{ position: 'absolute', left: '14px', top: '14px', height: '30px', padding: '0 12px', borderRadius: '999px', background: '#FFFFFF', fontSize: '13px', fontWeight: '700', display: 'flex', alignItems: 'center' }}>HSC {batch}</span>}
      </span>
      )}
      <span style={{ padding: '16px 10px 8px', display: 'flex', flexDirection: 'column', gap: '10px', flex: '1' }}>
        <span style={{ fontSize: '19px', fontWeight: '700', lineHeight: '1.35', overflowWrap: 'anywhere' }}>{title}</span>
        {meta && <span style={{ fontSize: '14px', color: '#5C5668' }}>{meta}</span>}
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '10px', paddingTop: '12px', borderTop: '1px solid #ECE8F1', marginTop: 'auto' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#C9281E', fontWeight: '700', fontSize: '15px' }}>
            চালিয়ে যাও
            <ChevronRight />
          </span>
        </span>
      </span>
    </A>
  )
}
