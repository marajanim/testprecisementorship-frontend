import ContentView from '@/components/Layouts/ContentView'
import SideBar from '@/components/Layouts/sidebar/SideBar'
import A from '@/components/pm/A'
import { ChevronLeft } from '@/components/pm/icons'
import StudentShell from '@/components/pm/student/StudentShell'
import { useCourseDetails } from '@/providers/CourseDetails'
import { memo, useEffect } from 'react'
import { API } from '@/api'
import { useRouter } from 'next/router'
import { useQuery } from 'react-query'

const CourseDetails = () => {
  const {
    loadPreviouslyExploredModules,
    loadPreviouslyViewedContent,
    courseId,
    setActiveContent,
  } = useCourseDetails()
  useEffect(() => {
    loadPreviouslyExploredModules()
    loadPreviouslyViewedContent()
    return () => {
      setActiveContent(null)
    }
  }, [courseId])

  return <CourseDetailsBody />
}

const CourseDetailsBody = memo(() => {
  const { courseDetails } = useCourseDetails()
  const router = useRouter()
  // The course tree has no title; the course record does (same query and
  // cache as the sidebar and the video view).
  const { data: courseRec } = useQuery({
    queryKey: [API.COURSES.GET_COURSES_2.name, { short_id: router?.query?.id }],
    queryFn: API.COURSES.GET_COURSES_2,
    enabled: !!router?.query?.id,
  })
  // Opened from a bundle page: the back link names that bundle and goes back to it.
  const bundleId = typeof router?.query?.bundle === 'string' ? router.query.bundle : ''
  const { data: bundleRec } = useQuery({
    queryKey: [API.COURSES.GET_COURSES_2.name, { short_id: bundleId }],
    queryFn: API.COURSES.GET_COURSES_2,
    enabled: !!bundleId,
  })
  const title = (bundleId && bundleRec?.data?.[0]?.title) || courseDetails?.title || courseDetails?.course?.title || courseRec?.data?.[0]?.title
  return (
    <StudentShell active='courses' requireUser={false}>
      <A href={bundleId ? `/bundle-details/${encodeURIComponent(bundleId)}` : '/my-courses'} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', minHeight: '44px', marginBottom: '8px', fontSize: '15px', fontWeight: '600', color: '#5C5668', textDecoration: 'none' }}>
        <ChevronLeft />
        {title || 'আমার কোর্স'}
      </A>
      <div className='pm-dg pm-player' style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 380px', gap: '24px', alignItems: 'start' }}>
        <div className='pmx-keep pm-player-main' style={{ minWidth: '0' }}>
          <ContentView />
        </div>
        <aside id='sidebar' aria-label='Course content' className='pmx-keep pm-player-side' style={{ background: '#FFFFFF', border: '1px solid #ECE8F1', borderRadius: '24px', padding: '20px 12px 12px', minWidth: '0' }}>
          <SideBar />
        </aside>
      </div>
    </StudentShell>
  )
})

export default CourseDetails
