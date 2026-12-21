import React, { useEffect, useState } from 'react'
import axios from 'axios'
import A from '@/components/pm/A'
import { ChevronRight } from '@/components/pm/icons'
import { splitTitle } from '@/components/pm/PmCourseCard'
import StudentCourseCard, { continueLink } from '@/components/pm/student/StudentCourseCard'
import StudentShell, { initialsOf } from '@/components/pm/student/StudentShell'
import { useAuth } from '@/providers/AuthProvider'
import { GetMyCourseEnd } from '@/utils/EndPoints'
import PmSpinner from '@/components/pm/PmSpinner'

const greeting = () => {
  const h = new Date().getHours()
  if (h < 12) return 'শুভ সকাল,'
  if (h < 17) return 'শুভ দুপুর,'
  if (h < 20) return 'শুভ সন্ধ্যা,'
  return 'শুভ রাত্রি,'
}

const card = { background: '#FFFFFF', border: '1px solid #ECE8F1', borderRadius: '24px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }
const cardTitle = { margin: '0', fontSize: '19px', fontWeight: '800' }

const PlayIcon = () => (
  <svg width='24' height='24' viewBox='0 0 24 24' aria-hidden='true'>
    <path fill='currentColor' d='M20.4086 9.35258C22.5305 10.5065 22.5305 13.4935 20.4086 14.6474L7.59662 21.6145C5.53435 22.736 3 21.2763 3 18.9671L3 5.0329C3 2.72368 5.53435 1.26402 7.59661 2.38548L20.4086 9.35258Z'></path>
  </svg>
)

// Student home: continue the latest course, quick links and the enrolled courses.
const Dashboard = () => {
  const { user } = useAuth()
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('precise-mentorship')
    if (!token) return
    axios
      .get(GetMyCourseEnd, { headers: { 'precise-mentorship': token } })
      .then((res) => setCourses(res?.data?.data?.enrolled_courses || []))
      .catch(() => setCourses([]))
      .finally(() => setLoading(false))
  }, [])

  const first = courses[0]
  const firstName = (user?.name || '').trim().split(/\s+/)[0]
  const mentor = (first?.instructor_name || '').split(',')[0]?.trim()
  const groupLink = first?.fb_group_links?.[0]?.link || 'https://m.facebook.com/groups/precisementorship'

  return (
    <StudentShell active='dashboard'>
      <header className='pm-tbar' style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '16px', marginBottom: '28px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span style={{ fontSize: '16px', color: '#5C5668' }}>{greeting()}</span>
          <h1 className='pm-pt' style={{ margin: '0', fontSize: '40px', lineHeight: '1.2', fontWeight: '800', letterSpacing: '-0.02em' }}>
            {firstName || 'স্বাগতম'}
          </h1>
        </div>
        {user?.batch && (
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px', height: '44px', padding: '0 18px', borderRadius: '999px', background: '#FFFFFF', border: '1px solid #ECE8F1', fontSize: '15px', fontWeight: '600' }}>
            ব্যাচ: HSC {String(user.batch).replace(/^HSC\s*/i, '')}
          </span>
        )}
      </header>

      {loading ? (
        <PmSpinner />
      ) : (
        <div className='pm-dg' style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.85fr) minmax(0, 1fr)', gap: '24px', alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', minWidth: '0' }}>
            {first ? (
              <section className='pm-ban' style={{ position: 'relative', overflow: 'hidden', borderRadius: '28px', padding: '28px', background: 'radial-gradient(120% 120% at 0% 0%, #6A4C93 0%, #2E1F4A 55%, #1A1030 100%)', color: '#FFFFFF', display: 'grid', gridTemplateColumns: '280px minmax(0, 1fr)', gap: '28px', alignItems: 'center' }}>
                <span aria-hidden='true' style={{ position: 'absolute', right: '-90px', top: '-110px', width: '300px', height: '300px', borderRadius: '50%', border: '2px solid rgba(255,255,255,0.1)' }}></span>
                <A href={continueLink(first)} aria-label='চালিয়ে যাও' style={{ position: 'relative', height: '158px', borderRadius: '20px', background: first.thumbnail ? `center / cover no-repeat url("${first.thumbnail}")` : 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#FFFFFF', color: '#C9281E', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 24px rgba(0,0,0,0.3)' }}>
                    <PlayIcon />
                  </span>
                </A>
                <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '12px', minWidth: '0' }}>
                  <span style={{ fontSize: '14px', color: '#F4A39C', fontWeight: '700' }}>তোমার কোর্স</span>
                  <p className='pm-bt' style={{ margin: '0', fontSize: '30px', lineHeight: '1.25', fontWeight: '800', letterSpacing: '-0.02em' }}>
                    {splitTitle(first).title}
                  </p>
                  {first.course_ids?.length > 0 && <span style={{ fontSize: '15px', color: '#E9E1F1' }}>{first.course_ids.length} courses</span>}
                  <A className='pm-bw' href={continueLink(first)} style={{ alignSelf: 'flex-start', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '8px', height: '48px', padding: '0 24px', borderRadius: '999px', background: '#FFFFFF', color: '#C9281E', fontSize: '16px', fontWeight: '700', textDecoration: 'none' }}>
                    চালিয়ে যাও
                    <ChevronRight />
                  </A>
                </div>
              </section>
            ) : (
              <section style={{ ...card, alignItems: 'flex-start' }}>
                <h2 style={cardTitle}>এখনো কোনো কোর্সে এনরোল করোনি</h2>
                <p style={{ margin: '0', color: '#5C5668' }}>তোমার ব্যাচ আর লক্ষ্য অনুযায়ী কোর্স খুঁজে নাও।</p>
                <A className='pm-bp' href='/courses' style={{ display: 'flex', alignItems: 'center', height: '48px', padding: '0 24px', borderRadius: '999px', background: '#C9281E', color: '#FFFFFF', fontWeight: '600', textDecoration: 'none' }}>
                  সব কোর্স দেখো
                </A>
              </section>
            )}

            {courses.length > 0 && (
              <section style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <h2 style={{ margin: '0', fontSize: '22px', fontWeight: '800' }}>আমার কোর্স</h2>
                  <A href='/my-courses' style={{ fontSize: '15px', fontWeight: '700', color: '#C9281E', textDecoration: 'none' }}>
                    সব দেখো →
                  </A>
                </div>
                <div className='pm-g2' style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '20px' }}>
                  {courses.slice(0, 4).map((c) => (
                    <StudentCourseCard key={c._id} course={c} />
                  ))}
                </div>
              </section>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', minWidth: '0' }}>
            {mentor && (
              <section style={card}>
                <h2 style={cardTitle}>তোমার মেন্টর</h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span aria-hidden='true' style={{ width: '52px', height: '52px', flexShrink: '0', borderRadius: '50%', background: '#221638', color: '#FFFFFF', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {initialsOf(mentor.replace(/^(dr|md)\.?\s+/i, ''))}
                  </span>
                  <span style={{ display: 'flex', flexDirection: 'column', minWidth: '0' }}>
                    <span style={{ fontWeight: '700', fontSize: '17px' }}>{mentor}</span>
                    <span style={{ fontSize: '14px', color: '#5C5668' }}>{splitTitle(first).title}</span>
                  </span>
                </div>
                <A className='pm-chip' href={groupLink} target='_blank' rel='noopener noreferrer' style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', height: '46px', borderRadius: '999px', border: '1.5px solid #E9E1F1', color: '#C9281E', fontWeight: '700', textDecoration: 'none' }}>
                  গ্রুপে প্রশ্ন করো
                </A>
              </section>
            )}
            <section style={card}>
              <h2 style={cardTitle}>দ্রুত লিংক</h2>
              {[
                { href: '/my-courses', label: 'আমার অর্ডার ও কোর্স' },
                { href: '/user/my-profile', label: 'প্রোফাইল' },
                ...(user?.show_earnings ? [{ href: '/earning/my-earnings', label: 'আমার আয়' }] : []),
                { href: '/courses', label: 'সব কোর্স' },
              ].map((l) => (
                <A key={l.href} href={l.href} className='pm-navi' style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '48px', padding: '0 14px', borderRadius: '14px', background: '#FAF8FC', color: '#221638', fontWeight: '600', textDecoration: 'none' }}>
                  {l.label}
                  <ChevronRight />
                </A>
              ))}
            </section>
          </div>
        </div>
      )}
    </StudentShell>
  )
}

export default Dashboard
