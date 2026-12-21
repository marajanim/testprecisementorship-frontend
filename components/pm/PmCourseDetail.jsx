import React, { useState } from 'react'
import dynamic from 'next/dynamic'
import { useQuery } from 'react-query'
import { API } from '@/api'
import A from '@/components/pm/A'
import { COVER_GRADIENT, COVER_ICON, CoverImage, courseImage } from '@/components/pm/covers'
import { ArrowRight, CheckCircle, ChevronLeft, ChevronRight, Layers, Users, VideoIcon } from '@/components/pm/icons'
import { countMentors, getCourseKicker, getCourseKind, splitTitle } from '@/components/pm/PmCourseCard'
import CourseDescription from '@/components/SingleCourses/CourseDescription'
import CoursePreview from '@/components/SingleCourses/CoursePreview'
import CoursesDetailsSidebar from '@/components/SingleCourses/CoursesDetailsSidebar'
import { formatPrice, getBatch, getCourseLink, getDiscountPercent, getHighlights } from '@/utils/courseFilters'

// The video player needs the browser, so these only load on the client.
const ExpandableCourseDetailsBar = dynamic(() => import('@/components/Layouts/sidebar/SideBar').then((m) => m.ExpandableCourseDetailsBar), { ssr: false })
const ModalVideo = dynamic(() => import('@/pages/course/[course_id]').then((m) => m.ModalVideo), { ssr: false })

const OVERVIEW_COURSE_COUNT = 4

const heroTag = { height: '32px', padding: '0 14px', borderRadius: '999px', background: 'rgba(255,255,255,0.14)', border: '1px solid rgba(255,255,255,0.2)', fontSize: '14px', fontWeight: '600', display: 'flex', alignItems: 'center' }
const tabStyle = { height: '44px', padding: '0 20px', border: 'none', borderRadius: '999px', background: 'transparent', color: '#5C5668', font: '600 15px Inter, sans-serif', cursor: 'pointer' }
const tabOn = { ...tabStyle, background: '#221638', color: '#FFFFFF' }
const h2 = { margin: '0', fontSize: '28px', fontWeight: '800' }
const fact = { display: 'flex', alignItems: 'center', gap: '12px', fontSize: '15px', color: '#221638' }

const toPlainText = (html = '') =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const initials = (name = '') =>
  name
    .replace(/^(dr|md)\.?\s+/i, '')
    .split(/\s+/)
    .filter((w) => /^[A-Za-z\u0980-\u09FF]/.test(w))
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('')

const Person = () => (
  <svg width='13' height='13' viewBox='0 0 24 24' aria-hidden='true'>
    <g fill='none' stroke='currentColor' strokeLinecap='round' strokeWidth='1.5'>
      <circle cx='12' cy='6' r='4'></circle>
      <ellipse cx='12' cy='17' rx='7' ry='4'></ellipse>
    </g>
  </svg>
)
const avatar = (bg, ml) => ({ width: '26px', height: '26px', borderRadius: '50%', background: bg, border: '2px solid #FFFFFF', marginLeft: ml, color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center' })

const CourseRow = ({ course, index }) => (
  <A href={getCourseLink(course)} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 16px', borderRadius: '18px', background: '#FFFFFF', border: '1px solid #ECE8F1', textDecoration: 'none', color: '#221638' }} className='pm-chip'>
    <span style={{ width: '40px', height: '40px', flexShrink: '0', borderRadius: '12px', background: '#F5F1F9', color: '#C9281E', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800' }}>{index + 1}</span>
    <span style={{ flex: '1', fontWeight: '600', minWidth: '0', overflowWrap: 'anywhere' }}>{course.title}</span>
    {course.price > 0 && <span style={{ fontSize: '14px', color: '#5C5668', whiteSpace: 'nowrap' }}>BDT {formatPrice(course.price)}</span>}
    <span style={{ color: '#5C5668', display: 'flex' }}>
      <ChevronRight />
    </span>
  </A>
)

// Course and bundle detail page of the redesign; the enrol card keeps the existing checkout logic.
export default function PmCourseDetail({ course, curriculum = [], onCurriculumContent }) {
  const [tab, setTab] = useState('overview')
  const [videoOpen, setVideoOpen] = useState(false)
  const [content, setContent] = useState(null)

  const isBundle = course.type === 'bundle' || course.type === 'membership'
  const courses = (course.course_ids || []).filter((c) => c && typeof c === 'object')
  const kind = getCourseKind(course)
  const batch = getBatch(course)
  const hasBatch = batch !== 'other'
  const { title, sub } = splitTitle(course)
  const mentors = (course.instructor_name || '')
    .split(/,|\n/)
    .map((x) => x.trim())
    .filter(Boolean)
  const uniqueMentors = [...new Set(mentors)]
  const highlights = getHighlights(course)
  const allCoursesLink = hasBatch ? `/courses?batch=${batch}` : '/courses'
  const descriptionText = toPlainText(course.description)
  const hasDescription = course.description_mode === 'html' || (descriptionText && descriptionText !== toPlainText(course.title))
  const discount = getDiscountPercent(course)

  const { data: demoTree } = useQuery({
    queryKey: [API.MODULES.GET_FULL_COURSE_TREE_STUDENT.name, { demo: true, short_id: course.short_id }],
    enabled: !!course.short_id,
    queryFn: API.MODULES.GET_FULL_COURSE_TREE_STUDENT,
  })
  const demoModules = demoTree?.data?.module || []

  const tabs = [
    { id: 'overview', label: 'Overview' },
    ...(courses.length > 0 ? [{ id: 'courses', label: `${isBundle ? 'Bundle courses' : 'Courses'} (${courses.length})` }] : []),
    ...(curriculum.length > 0 ? [{ id: 'curriculum', label: 'Curriculum' }] : []),
    ...(demoModules.length > 0 ? [{ id: 'demo', label: 'Demo class' }] : []),
  ]
  const mentorLine = uniqueMentors.length > 2 ? `${uniqueMentors.slice(0, 2).join(', ')} +${uniqueMentors.length - 2} mentors` : uniqueMentors.join(', ')

  return (
    <main>
      <section className='pm-bh' style={{ position: 'relative', overflow: 'hidden', marginTop: '-84px', padding: '148px 0 72px', background: 'radial-gradient(120% 120% at 0% 0%, #6A4C93 0%, #2E1F4A 55%, #1A1030 100%)', color: '#FFFFFF' }}>
        <span aria-hidden='true' style={{ position: 'absolute', right: '-120px', top: '-140px', width: '420px', height: '420px', borderRadius: '50%', border: '2px solid rgba(255,255,255,0.10)' }}></span>
        <div className='pm-wrap pm-bgrid' style={{ position: 'relative', maxWidth: '1200px', margin: '0 auto', padding: '0 24px', display: 'grid', gap: '40px' }}>
          <div className='pm-bmain' style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <A href={allCoursesLink} style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '6px', minHeight: '44px', color: '#E9E1F1', fontSize: '15px', fontWeight: '600', textDecoration: 'none' }}>
              <ChevronLeft />
              All courses
            </A>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {hasBatch && <span style={heroTag}>HSC {batch}</span>}
              <span style={heroTag}>{getCourseKicker(course)}</span>
              {courses.length > 0 && <span style={heroTag}>{`${courses.length} ${courses.length === 1 ? 'course' : 'courses'} in this ${isBundle ? 'bundle' : 'course'}`}</span>}
            </div>
            <h1 className='pm-td' style={{ margin: '0', fontSize: '56px', lineHeight: '1.15', fontWeight: '800', letterSpacing: '-0.02em', maxWidth: '680px', overflowWrap: 'anywhere' }}>
              {title}
            </h1>
            {sub && <p style={{ margin: '0', fontSize: '18px', color: '#E9E1F1' }}>{sub}</p>}
            {uniqueMentors.length > 0 && (
              <span style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '16px', color: '#E9E1F1' }}>
                <span aria-hidden='true' style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={avatar('#C9281E', '0px')}>
                    <Person />
                  </span>
                  {uniqueMentors.length > 1 && (
                    <span style={avatar('#785A9D', '-9px')}>
                      <Person />
                    </span>
                  )}
                  {uniqueMentors.length > 2 && (
                    <span style={avatar('#221638', '-9px')}>
                      <Person />
                    </span>
                  )}
                </span>
                {mentorLine}
              </span>
            )}
          </div>
        </div>
      </section>
      <section className='pm-sec' style={{ padding: '40px 0 104px', background: '#FFFFFF' }}>
        <div className='pm-wrap pm-bgrid' style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px', display: 'grid', gap: '40px', alignItems: 'start' }}>
          <CoursesDetailsSidebar
            data={course}
            render={({ actions, lowestPackagePrice, canContinueCourse, lockedDiscount, extras }) => (
              <aside className='pm-bside' style={{ position: 'sticky', top: '100px', marginTop: '-236px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ background: '#FFFFFF', border: '1px solid #ECE8F1', borderRadius: '28px', padding: '12px', boxShadow: '0 30px 60px rgba(34,22,56,0.14)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {courseImage(course) ? (
                    <CoverImage src={courseImage(course)} />
                  ) : (
                  <div aria-hidden='true' style={{ position: 'relative', overflow: 'hidden', height: '168px', borderRadius: '20px', background: COVER_GRADIENT[kind], color: 'rgba(255,255,255,0.9)' }}>
                    <span style={{ position: 'absolute', right: '-16px', bottom: '-28px', transform: 'rotate(-12deg)', display: 'flex' }}>{COVER_ICON[kind]}</span>
                    {hasBatch && <span style={{ position: 'absolute', left: '14px', top: '14px', height: '30px', padding: '0 12px', borderRadius: '999px', background: '#FFFFFF', color: '#221638', fontSize: '13px', fontWeight: '700', display: 'flex', alignItems: 'center' }}>HSC {batch}</span>}
                  </div>
                  )}
                  <div style={{ padding: '18px 14px 14px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {!canContinueCourse && (
                      <span style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '8px' }}>
                        <span style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontSize: '14px', color: '#5C5668' }}>
                            Course fee
                            {discount > 0 && lowestPackagePrice === null && <s style={{ marginLeft: '8px' }}>BDT {formatPrice(course.old_price)}</s>}
                          </span>
                          <span style={{ fontSize: '36px', fontWeight: '800', letterSpacing: '-0.02em' }}>
                            {lowestPackagePrice !== null ? `From BDT ${formatPrice(lowestPackagePrice)}` : course.free ? 'Free' : `BDT ${formatPrice(course.price)}`}
                          </span>
                        </span>
                        {lockedDiscount && <span className='pmx-keep'>{lockedDiscount}</span>}
                      </span>
                    )}
                    <div className='pmx-keep pm-actions'>{actions}</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingTop: '16px', borderTop: '1px solid #ECE8F1' }}>
                      {courses.length > 0 && (
                        <span style={fact}>
                          <span style={{ color: '#C9281E', display: 'flex' }}>
                            <Layers />
                          </span>
                          {`${courses.length} ${courses.length === 1 ? 'course' : 'courses'} in this ${isBundle ? 'bundle' : 'course'}`}
                        </span>
                      )}
                      {uniqueMentors.length > 0 && (
                        <span style={fact}>
                          <span style={{ color: '#C9281E', display: 'flex' }}>
                            <Users />
                          </span>
                          {uniqueMentors.length === 1 ? '1 mentor' : `${uniqueMentors.length} mentors`}
                        </span>
                      )}
                      {course.access && (
                        <span style={fact}>
                          <span style={{ color: '#C9281E', display: 'flex' }}>
                            <VideoIcon />
                          </span>
                          {course.access}
                        </span>
                      )}
                    </div>
                    <A href='/refund-policy' style={{ alignSelf: 'center', display: 'flex', alignItems: 'center', minHeight: '44px', fontSize: '14px', fontWeight: '600', color: '#5C5668' }}>
                      Refund policy
                    </A>
                  </div>
                </div>
                <div className='pmx-keep'>{extras}</div>
              </aside>
            )}
          />
          <div className='pm-bmain' style={{ display: 'flex', flexDirection: 'column', gap: '40px', minWidth: '0' }}>
            {tabs.length > 1 && (
              <div role='tablist' aria-label='Course' style={{ display: 'flex', gap: '6px', padding: '5px', borderRadius: '999px', background: '#F5F1F9', alignSelf: 'flex-start', flexWrap: 'wrap' }}>
                {tabs.map((t) => (
                  <button key={t.id} type='button' role='tab' aria-selected={tab === t.id} className={tab === t.id ? '' : 'pm-tabv2'} style={tab === t.id ? tabOn : tabStyle} onClick={() => setTab(t.id)}>
                    {t.label}
                  </button>
                ))}
              </div>
            )}

            {tab === 'overview' && (
              <>
                {course.preview?.length > 0 && (
                  <div className='pmx-keep' style={{ borderRadius: '24px', overflow: 'hidden' }}>
                    <CoursePreview preview={course.preview} />
                  </div>
                )}
                <section aria-labelledby='ab-h' style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                  <h2 id='ab-h' style={h2}>
                    About this {isBundle ? 'bundle' : 'course'}
                  </h2>
                  {highlights.length > 0 && (
                    <div className='pm-g2' style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '12px' }}>
                      {highlights.map((item) => (
                        <div key={item} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '18px', borderRadius: '20px', background: '#F5F1F9' }}>
                          <span style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '16px', lineHeight: '1.6', color: '#221638' }}>
                            <span style={{ flexShrink: '0', marginTop: '2px', color: '#C9281E', display: 'flex' }}>
                              <CheckCircle />
                            </span>
                            <span>{item}</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  {hasDescription ? (
                    <div className='pmx-keep pm-desc'>
                      <CourseDescription course={course} />
                    </div>
                  ) : (
                    highlights.length === 0 && (
                      <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.7', color: '#5C5668' }}>
                        {courses.length > 0 ? `This ${isBundle ? 'bundle' : 'course'} includes ${courses.length} ${courses.length === 1 ? 'course' : 'courses'}, taught by the mentors listed on this page.` : 'Course details will be added here soon.'}
                      </p>
                    )
                  )}
                </section>
                {uniqueMentors.length > 0 && (
                  <section aria-labelledby='mt-h' style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                    <h2 id='mt-h' style={h2}>
                      Mentors
                    </h2>
                    <div className='pm-g3' style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '12px' }}>
                      {uniqueMentors.map((name, idx) => (
                        <div key={name} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px', borderRadius: '20px', border: '1px solid #ECE8F1', minWidth: '0' }}>
                          <span aria-hidden='true' style={{ width: '48px', height: '48px', flexShrink: '0', borderRadius: '50%', background: idx === 0 ? '#221638' : '#F5F1F9', color: idx === 0 ? '#FFFFFF' : '#C9281E', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {initials(name)}
                          </span>
                          <span style={{ fontWeight: '600', minWidth: '0', overflowWrap: 'anywhere' }}>{name}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
                {courses.length > 0 && (
                  <section aria-labelledby='bc-h' style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <h2 id='bc-h' style={h2}>
                      {isBundle ? 'Bundle courses' : 'Courses'} ({courses.length})
                    </h2>
                    {courses.slice(0, OVERVIEW_COURSE_COUNT).map((c, i) => (
                      <CourseRow key={c._id} course={c} index={i} />
                    ))}
                    {courses.length > OVERVIEW_COURSE_COUNT && (
                      <button type='button' className='pm-chip' onClick={() => setTab('courses')} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', height: '52px', padding: '0 26px', borderRadius: '999px', fontSize: '17px', fontWeight: '600', whiteSpace: 'nowrap', boxSizing: 'border-box', background: '#FFFFFF', color: '#C9281E', border: '1.5px solid #E9E1F1', alignSelf: 'flex-start', cursor: 'pointer', fontFamily: 'Inter, LiPurno, sans-serif' }}>
                        {`আরও ${(courses.length - OVERVIEW_COURSE_COUNT).toLocaleString('bn-BD')}টি কোর্স দেখো `}
                        <ArrowRight />
                      </button>
                    )}
                  </section>
                )}
              </>
            )}

            {tab === 'courses' && (
              <section style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {courses.map((c, i) => (
                  <CourseRow key={c._id} course={c} index={i} />
                ))}
              </section>
            )}

            {tab === 'curriculum' && (
              <div className='pmx-keep'>
                <ExpandableCourseDetailsBar showBadges modules={curriculum} handleContentOnClick={onCurriculumContent} />
              </div>
            )}

            {tab === 'demo' && (
              <div className='pmx-keep'>
                <ExpandableCourseDetailsBar
                  showBadges
                  handleContentOnClick={(selected) => {
                    setContent(selected)
                    setVideoOpen(true)
                  }}
                  modules={demoModules}
                />
              </div>
            )}
          </div>
        </div>
      </section>
      <ModalVideo open={videoOpen} onHide={() => setVideoOpen(false)} content={content} />
    </main>
  )
}

export const PmState = ({ title, text, loading }) => (
  <main>
    <section className='pm-sec pm-hero' style={{ marginTop: '-84px', padding: '180px 0 120px', backgroundColor: '#FFFFFF', backgroundImage: 'radial-gradient(rgba(34,22,56,0.10) 1px, transparent 1px)', backgroundSize: '28px 28px' }}>
      <div className='pm-wrap' style={{ maxWidth: '640px', margin: '0 auto', padding: '0 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px', textAlign: 'center' }}>
        {loading ? (
          <span role='status' aria-label='Loading' style={{ width: '40px', height: '40px', borderRadius: '50%', border: '4px solid #F5F1F9', borderTopColor: '#C9281E', animation: 'pmspin 0.8s linear infinite' }} />
        ) : (
          <>
            <h1 style={{ margin: '0', fontSize: '36px', fontWeight: '800' }}>{title}</h1>
            {text && <p style={{ margin: '0', fontSize: '17px', color: '#5C5668' }}>{text}</p>}
            <A className='pm-bp' href='/courses' style={{ display: 'flex', alignItems: 'center', height: '52px', padding: '0 26px', borderRadius: '999px', background: '#C9281E', color: '#FFFFFF', fontWeight: '600', textDecoration: 'none' }}>
              সব কোর্স দেখো
            </A>
          </>
        )}
      </div>
    </section>
  </main>
)
