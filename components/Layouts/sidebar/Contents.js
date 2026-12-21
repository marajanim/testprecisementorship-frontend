import { ExpandableCourseDetailsBarContext } from '@/components/Layouts/sidebar/SideBar'
import { useCourseDetails } from '@/providers/CourseDetails'
import { useRouter } from 'next/router'
import { useContext, useEffect } from 'react'
import { ListGroup } from 'react-bootstrap'
import { BiVideo } from 'react-icons/bi'
import { BsClipboardCheck, BsQuestionCircle } from 'react-icons/bs'
import { IoMdPaper } from 'react-icons/io'

export function ContentAccordionItem({ content }) {
  if (!content._id) return null

  const { setActiveContent, activeContent, access } = useCourseDetails()
  const router = useRouter()
  const activeContentId = router.query.contentId

  useEffect(() => {
    if (activeContentId && activeContentId === content._id) {
      if (access || content.public_to_access) setActiveContent(content)
    }
  }, [activeContentId])

  const { handleContentOnClick } = useContext(ExpandableCourseDetailsBarContext)
  return (
    <>
      <div>
        <ListGroup
          style={{
            border: 'none',
            borderRadius: '0px',
          }}
        >
          <ListGroup.Item
            style={{
              cursor: 'pointer',
              borderTop: 'none',
              borderRight: 'none',
              borderLeft: 'none',
              borderRadius: '0px',
              padding: '16px 20px',
              borderLeft: '2px',
              borderLeftStyle: 'solid',
              borderLeftColor:
                activeContent?._id === content._id ? '#fe4a55' : 'transparent',
              transition: 'backgroundColor, 1s ease',
            }}
          >
            <a className=' d-flex justify-content-between align-items-center'>
              {access === false && !content.link ? (
                <>
                  {content.content_type === 'lecture' ? (
                    <BiVideo />
                  ) : content.content_type === 'resource' ? (
                    <IoMdPaper />
                  ) : (
                    <BsQuestionCircle />
                  )}
                  <span
                    className='ms-2'
                    style={{ cursor: 'not-allowed', width: '100%' }}
                  >
                    {content.title}
                  </span>
                  <span className='status locked'>
                    <i className='flaticon-password'></i>
                  </span>
                </>
              ) : (
                <span
                  style={{ width: '100%' }}
                  onClick={() => handleContentOnClick(content)}
                >
                  {content.content_type === 'lecture' ? (
                    <BiVideo className='me-2' />
                  ) : content.content_type === 'resource' ? (
                    <IoMdPaper className='me-2' />
                  ) : (
                    <BsQuestionCircle className='me-2' />
                  )}
                  {content.title}
                </span>
              )}
            </a>
          </ListGroup.Item>
        </ListGroup>
      </div>
    </>
  )
}

const examState = (exam) => {
  const a = exam.attempt
  if (a?.status === 'submitted') {
    return exam.type === 'mock' && a.total_marks != null
      ? { label: `${a.score}/${a.total_marks}`, bg: '#198754' }
      : { label: 'Done', bg: '#198754' }
  }
  if (a?.status === 'in_progress') return { label: 'Continue', bg: '#fe4a55' }
  if (exam.window === 'upcoming') return { label: 'Upcoming', bg: '#6c757d' }
  if (exam.window === 'closed') return { label: 'Closed', bg: '#6c757d' }
  return { label: 'Take exam', bg: '#fe4a55' }
}

/** An exam assigned to this module: opens the exam player on this website. */
export function ExamAccordionItem({ exam }) {
  const router = useRouter()
  const state = examState(exam)
  const open = () => {
    // web=1: play here (no hand-off to the app / exam.pmacademy.app);
    // back: the exam page's "Back to course" link.
    router
      .push({ pathname: '/exam/[code]', query: { code: exam.code, web: '1', back: router.asPath } })
      .then(() => window.scrollTo(0, 0))
  }
  return (
    <ListGroup style={{ border: 'none', borderRadius: '0px' }}>
      <ListGroup.Item
        style={{
          cursor: 'pointer',
          borderTop: 'none',
          borderRight: 'none',
          borderRadius: '0px',
          padding: '16px 20px',
          borderLeft: '2px solid transparent',
        }}
        onClick={open}
      >
        <a className='d-flex justify-content-between align-items-center gap-2'>
          <span style={{ width: '100%' }}>
            <BsClipboardCheck className='me-2' />
            {exam.title}
            <small className='text-muted d-block ms-4'>
              {exam.type === 'stopwatch' ? 'Stopwatch Challenge' : 'Mock exam'} · {exam.question_count} questions
              {exam.duration_minutes > 0 ? ` · ${exam.duration_minutes} min` : ''}
            </small>
          </span>
          <span
            style={{
              background: state.bg,
              color: '#fff',
              borderRadius: 12,
              padding: '2px 10px',
              fontSize: 12,
              whiteSpace: 'nowrap',
            }}
          >
            {state.label}
          </span>
        </a>
      </ListGroup.Item>
    </ListGroup>
  )
}
