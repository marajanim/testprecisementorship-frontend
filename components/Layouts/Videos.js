import YoutubePlayer, { youtubeRegex } from '@/components/CustomYoutubePlayer/YoutubePlyr'
import { isWebview } from '@/lib/utils'
import { useCourseDetails } from '@/providers/CourseDetails'
import React, { useMemo } from 'react'
import { Alert } from 'react-bootstrap'
import ReactPlayer from 'react-player'
import BunnyPlayer from '../CustomYoutubePlayer/BunnyPlayer'
import { C, FONT, h2, rich } from '@/components/pm/player/ui'
import LessonTabs from '@/components/pm/player/LessonTabs'
import { API } from '@/api'
import { useRouter } from 'next/router'
import { useQuery } from 'react-query'
// removed react-player in favor of native iframe embeds

// Regex to detect Bunny.net video URLs
const bunnyRegex = /(?:iframe\.mediadelivery\.net|bunny\.net)/i

export default function Videos({ header = null }) {
  const { activeContent: lecture, courseDetails } = useCourseDetails()
  const router = useRouter()
  // Same query (and cache) as the sidebar: the course record, for its Facebook group links.
  const { data: courseRec } = useQuery({
    queryKey: [API.COURSES.GET_COURSES_2.name, { short_id: router?.query?.id }],
    queryFn: API.COURSES.GET_COURSES_2,
    enabled: !!router?.query?.id,
  })
  // Group links live on bundles. Opened from a bundle page (?bundle=), use that
  // bundle's links when the bundle really holds this course; the course's own
  // links otherwise. Only for a student who has the course.
  const bundleId = typeof router?.query?.bundle === 'string' ? router.query.bundle : ''
  const { data: bundleRec } = useQuery({
    queryKey: [API.COURSES.GET_COURSES_2.name, { short_id: bundleId }],
    queryFn: API.COURSES.GET_COURSES_2,
    enabled: !!bundleId,
  })
  const course = courseRec?.data?.[0]
  const bundle = bundleRec?.data?.[0]
  const inBundle = !!bundle && !!course && (bundle.course_ids || []).some((c) => String(c?._id || c) === String(course._id))
  const askLinks = courseDetails?.have_full_access
    ? [...(inBundle ? bundle.fb_group_links || [] : []), ...(course?.fb_group_links || [])].filter((f) => f?.link)
    : []
  const videoLink = lecture?.link || ''
  const playerRef = React.useRef()

  function createMarkup() {
    return { __html: lecture?.description }
  }

  const isYoutube = useMemo(() => youtubeRegex.test(videoLink), [videoLink])
  const isBunny = useMemo(() => bunnyRegex.test(videoLink), [videoLink])
  const isWebView = isWebview(window.navigator.userAgent)

  // Convert a Vimeo page URL to the player embed URL if needed.
  // Examples:
  // - https://vimeo.com/662443219 -> https://player.vimeo.com/video/662443219
  // - https://vimeo.com/662443219?h=6f0dbe6a37 -> https://player.vimeo.com/video/662443219?h=6f0dbe6a37
  const getVimeoEmbedSrc = (link) => {
    if (!link) return ''
    try {
      const url = new URL(link)
      const host = url.hostname || ''
      if (host.includes('player.vimeo.com')) return link
      if (host.includes('vimeo.com')) {
        const parts = url.pathname.split('/').filter(Boolean)
        const id = parts.pop()
        if (id) return `https://player.vimeo.com/video/${id}${url.search}`
      }
    } catch (e) {
      // Not a full URL, try to extract digits as fallback
      const m = link.match(/(\d{6,})/)
      if (m) return `https://player.vimeo.com/video/${m[1]}`
    }
    return link
  }

  const handleTimeStamp = (time) => {
    const min = time.split(':')[0]
    const sec = time.split(':')[1]
    const seekTime = parseInt(min) * 60 + parseInt(sec)
    if (lecture?.link.includes('vimeo')) {
      playerRef.current?.seekTo(seekTime, 'seconds')
    }
    if (isYoutube && playerRef?.current) {
      playerRef.current?.seekTo(seekTime)
    }
    if (isBunny && playerRef?.current) {
      playerRef.current?.seekTo(seekTime)
    }
  }

  const hasDesc = !!(lecture?.description && String(lecture.description).replace(/<[^>]*>/g, '').trim())
  const stamps = lecture?.time_stamp || []
  const frame = { borderRadius: '24px', overflow: 'hidden', background: '#140D24', boxShadow: '0 24px 48px -24px rgba(34,22,56,.45)' }
  const warn = (
    <Alert variant='warning' style={{ borderRadius: '16px', marginTop: '12px' }}>
      Open in chrome/firefox browser to watch the video with sound
    </Alert>
  )

  return (
    <div style={{ fontFamily: FONT }}>
      {lecture?.link ? (
        <div className='pm-video'>
          {isYoutube ? (
            <>
              <div style={frame}>
                <YoutubePlayer ref={playerRef} link={videoLink} isMuted={isWebView} />
              </div>
              {isWebView && warn}
            </>
          ) : isBunny ? (
            <>
              <div style={frame}>
                <BunnyPlayer ref={playerRef} link={videoLink} playing={true} controls={true} width={'100%'} height='30rem' />
              </div>
              {isWebView && warn}
            </>
          ) : (
            <div style={{ ...frame, position: 'relative', paddingTop: '56.25%' }}>
              <ReactPlayer
                muted={isWebView}
                ref={playerRef}
                url={videoLink}
                playing={true}
                controls={true}
                width='100%'
                height='100%'
                style={{ position: 'absolute', inset: 0 }}
              />
            </div>
          )}
        </div>
      ) : (
        <div style={{ ...frame, aspectRatio: '16 / 9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,.7)', fontSize: '15px' }}>
          ভিডিও লিংক এখনো যোগ করা হয়নি
        </div>
      )}

      {header}

      <LessonTabs contentId={lecture?._id} hasOverview={hasDesc || stamps.length > 0} askLinks={askLinks}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {hasDesc && (
            <div>
              <h2 style={h2}>ক্লাসের বিবরণ</h2>
              <div className='pm-desc' dangerouslySetInnerHTML={createMarkup()} style={rich} />
            </div>
          )}
          {stamps.length > 0 && (
            <div>
              <h2 style={h2}>টাইমস্ট্যাম্প</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {stamps.map((stamp, idx) => (
                  <button
                    key={idx}
                    type='button'
                    onClick={() => handleTimeStamp(stamp?.time)}
                    style={{ display: 'flex', alignItems: 'center', gap: '14px', width: '100%', textAlign: 'left', padding: '10px 12px', margin: 0, borderRadius: '14px', border: 'none', background: 'transparent', cursor: 'pointer', color: C.ink, fontSize: '15px', fontFamily: FONT }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = C.soft)}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <span style={{ flexShrink: 0, minWidth: '64px', textAlign: 'center', padding: '4px 10px', borderRadius: '999px', background: C.redSoft, color: C.red, fontWeight: 700, fontSize: '13px', fontVariantNumeric: 'tabular-nums' }}>
                      {stamp?.time}
                    </span>
                    <span style={{ overflowWrap: 'anywhere' }}>{stamp?.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </LessonTabs>
    </div>
  )
}
