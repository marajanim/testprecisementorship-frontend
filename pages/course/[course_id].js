import CourseDescription from '@/components/SingleCourses/CourseDescription'
import { getHighlights } from '@/utils/courseFilters'
import { API } from '@/api'
import YoutubePlayer, {
  youtubeRegex,
} from '@/components/CustomYoutubePlayer/YoutubePlyr'
import { ExpandableCourseDetailsBar } from '@/components/Layouts/sidebar/SideBar'
import CoursePreview from '@/components/SingleCourses/CoursePreview'
import StaticCoursesDetailsSidebar from '@/components/SingleCourses/CoursesDetailsSidebar'
import PmCourseDetail, { PmState } from '@/components/pm/PmCourseDetail'
import PmFooter from '@/components/pm/PmFooter'
import PmHeader from '@/components/pm/PmHeader'
import { http2 } from '@/lib/axios'
import { isWebview } from '@/lib/utils'
import styles from '@/pages/course/style.module.css'
import { useCourseDetails } from '@/providers/CourseDetails'
import { FullCourseTreeEndNew, GetCourseEnd } from '@/utils/EndPoints'
import Toast from '@/utils/Toast'
import axios from 'axios'
import { useRouter } from 'next/router'
import React, { useEffect, useMemo, useState } from 'react'
import { Modal } from 'react-bootstrap'
import ReactPlayer from 'react-player'
import { useQuery } from 'react-query'
import { Tab, TabList, TabPanel, Tabs } from 'react-tabs'

export default function CourseId() {
  const router = useRouter()

  const [courseData, setCourseData] = useState([])
  const [fullCourseData, setFullCourseData] = useState({})
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false)
  const [content, setContent] = useState(null)

  useEffect(() => {
    if (router?.query?.course_id) loadCourseDetails()
  }, [router?.query?.course_id])

  const loadCourseDetails = async () => {
    try {
      const res = await axios.get(
        GetCourseEnd + `?short_id=${router?.query?.course_id}`
      )

      if (res.status === 200) {
        setCourseData(res?.data)
        loadFullCourse(res?.data[0]?.short_id)
      } else
        throw new Error(
          res?.data?.msg || "Something went wrong, can't load course"
        )
    } catch (error) {
      Toast('err', error?.response?.data?.msg || error.message)
    }
  }

  const { data: demoCourseTree, isLoading: isDemoCourseLoading } = useQuery({
    queryKey: [
      API.MODULES.GET_FULL_COURSE_TREE_STUDENT.name,
      { demo: true, short_id: router?.query?.course_id },
    ],
    enabled: !!router?.query?.course_id,
    queryFn: API.MODULES.GET_FULL_COURSE_TREE_STUDENT,
  })

  const loadFullCourse = async (id) => {
    try {
      const res = await http2.get(
        `${FullCourseTreeEndNew}?short_id=${id}&demo=false`
      )
      if (res.status === 200) {
        setFullCourseData(res?.data)
      } else
        throw new Error(
          res?.data?.msg || "Something went wrong, can't load course"
        )
    } catch (error) {
      Toast('err', error?.response?.data?.msg || error.message)
    }
  }

  const { setCourseDetails, setActiveContent } = useCourseDetails()

  const handlePreview = (fullCourseData, content) => {
    setCourseDetails(fullCourseData)
    setActiveContent(content)

    router.push(`/course-details/${courseData[0]?.short_id}`)
  }

  const course = courseData?.[0]

  return (
    <div className='pmx pmx-course' style={{ background: '#FFFFFF', minWidth: '320px' }}>
      <PmHeader active='courses' />
      {course ? (
        <PmCourseDetail
          course={course}
          curriculum={fullCourseData?.module || []}
          onCurriculumContent={(content) => {
            if (!course?.short_id || !content?._id) return
            setContent(content)
            setActiveContent(content)
            router.push(`/course-details/${course.short_id}?contentId=${content._id}`)
          }}
        />
      ) : (
        <PmState loading />
      )}
      <PmFooter />
    </div>
  )
}

export const ModalVideo = ({ open, onHide, content }) => {
  const videoLink = content?.link || ''
  const isYoutube = useMemo(() => youtubeRegex.test(), [videoLink])
  const isWebView = isWebview(
    (typeof window !== 'undefined' && window.navigator.userAgent) || ''
  )

  return (
    <Modal
      show={open}
      onHide={onHide}
      contentClassName='border-radius'
      dialogClassName={styles['modal-video-dialog']}
    >
      <Modal.Header closeButton closeLabel='Close'>
        <span className={styles['modal-video-title']}>{content?.title}</span>
      </Modal.Header>
      <Modal.Body className={styles['modal-video-body']}>
        {videoLink ? (
          isYoutube ? (
            <>
              <YoutubePlayer link={videoLink} isMuted={isWebView} />
              {isWebView && (
                <Alert variant='warning'>
                  Open in chrome/firefox browser to watch the video with sound
                </Alert>
              )}
            </>
          ) : (
            <ReactPlayer
              muted={isWebView}
              url={videoLink}
              playing={true}
              controls={true}
              width={'100%'}
            />
          )
        ) : null}
      </Modal.Body>
    </Modal>
  )
}
