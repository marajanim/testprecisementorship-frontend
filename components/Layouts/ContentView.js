import { useRouter } from 'next/router'
import React, { useEffect, useMemo } from 'react'
import { useCourseDetails } from '@/providers/CourseDetails'
import Quiz from '@/components/Layouts/Quiz'
import Resource from '@/components/Layouts/Resource'
import Videos from '@/components/Layouts/Videos'
import { ArrowRight, ChevronLeft } from '@/components/pm/icons'
import { C, FONT, HEAD, card, modulePaths, pill, PlayCircle, typeLabel } from '@/components/pm/player/ui'
import { markOpened } from '@/components/pm/player/progress'

// Class player main column (redesign "Lesson" board): the content itself, then
// a title row with the module kicker and previous / next buttons.
const ContentView = () => {
  const { activeContent, setActiveContent, dataForNextAndPrevious, courseDetails } = useCourseDetails()
  const router = useRouter()

  // Progress in the course content list: a content counts once it has been opened.
  useEffect(() => {
    markOpened(router.query?.id, activeContent?._id)
  }, [router.query?.id, activeContent?._id])

  const list = dataForNextAndPrevious || []
  const idx = list.findIndex((c) => c?._id === activeContent?._id)
  const canOpen = (c) => !!c && (c.public_to_access === true || courseDetails?.have_full_access === true)
  const prev = idx > 0 ? list[idx - 1] : null
  const next = idx >= 0 ? list[idx + 1] : null

  const go = (c) => {
    if (!canOpen(c)) return
    setActiveContent(c)
    // Keep ?contentId= in step (like a click in the list), so a refresh or a
    // shared link opens this content, not the one picked before.
    router.push({ query: { ...router.query, contentId: c._id } }, undefined, { shallow: true, scroll: false })
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const paths = useMemo(() => modulePaths(courseDetails?.module), [courseDetails])
  const kicker = (paths[activeContent?.module_id] || []).slice(-2).join(' · ')
  const type = activeContent?.content_type
  const isQuiz = type === 'quiz' || type === 'quiz_attempt'

  if (!activeContent?._id) {
    const noAccess = router.query?.contentId && courseDetails?.have_full_access === false
    return (
      <div style={{ ...card, minHeight: '360px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: '14px', fontFamily: FONT }}>
        <span style={{ width: '64px', height: '64px', borderRadius: '20px', background: C.redSoft, color: C.red, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          <PlayCircle size={34} />
        </span>
        <h2 style={{ margin: 0, fontSize: '22px', fontWeight: 700, color: C.ink, fontFamily: HEAD }}>
          {noAccess ? 'এই কনটেন্টটি তোমার জন্য খোলা নেই' : 'একটি ক্লাস বেছে নাও'}
        </h2>
        <p style={{ margin: 0, color: C.muted, fontSize: '15px', maxWidth: '380px', lineHeight: 1.6 }}>
          {noAccess ? 'You do not have access to this video.' : 'পাশের কোর্স কনটেন্ট থেকে ভিডিও, লেকচার শিট বা কুইজ খোলো।'}
        </p>
      </div>
    )
  }

  const nav = (
    <div className='pm-player-nav' style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', flexShrink: 0 }}>
      <button type='button' onClick={() => go(prev)} disabled={!canOpen(prev)} style={pill(false, !canOpen(prev))}>
        <ChevronLeft size={16} /> আগের
      </button>
      <button type='button' onClick={() => go(next)} disabled={!canOpen(next)} style={pill(true, !canOpen(next))}>
        {next && (next.content_type === 'quiz' || next.content_type === 'quiz_attempt') ? 'কুইজ দাও' : 'পরের'} <ArrowRight size={16} />
      </button>
    </div>
  )

  const head = (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '20px', flexWrap: 'wrap', margin: type === 'lecture' ? '24px 0' : '0 0 24px' }}>
      <div style={{ minWidth: 0, flex: '1 1 320px' }}>
        {kicker && (
          <div style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: C.red, marginBottom: '6px' }}>{kicker}</div>
        )}
        <h1 style={{ margin: 0, fontSize: 'clamp(26px, 3vw, 34px)', lineHeight: 1.2, fontWeight: 800, color: C.ink, fontFamily: HEAD, overflowWrap: 'anywhere' }}>
          {activeContent.title}
        </h1>
        <div style={{ marginTop: '8px', fontSize: '15px', color: C.muted }}>
          {typeLabel(type)}
          {idx >= 0 && list.length > 0 ? ` · কনটেন্ট ${idx + 1} / ${list.length}` : ''}
        </div>
      </div>
      {nav}
    </div>
  )

  return (
    <div style={{ fontFamily: FONT, color: C.ink }}>
      {type === 'lecture' ? (
        <Videos header={head} />
      ) : type === 'resource' ? (
        <>
          {head}
          <Resource />
        </>
      ) : isQuiz ? (
        <>
          {head}
          <Quiz />
        </>
      ) : (
        <>
          {head}
          <div style={{ ...card, color: C.muted }}>এই কনটেন্টটি এখানে দেখানো যাচ্ছে না।</div>
        </>
      )}
    </div>
  )
}

export default ContentView
