import EmblaVideoCarousel from '@/components/Carousels/VideoAndThumbnail'
import styles from '@/components/SingleCourses/styles.module.css'
import { useAuth } from '@/providers/AuthProvider'

// Shows nothing when a course has no preview video.
const CoursePreview = ({ preview = [] }) => {
  const { user } = useAuth()
  const videos = preview.filter((url) => url?.trim())

  if (videos.length === 0) return null

  return (
    <div className={styles['course-preview']}>
      <EmblaVideoCarousel slides={videos} autoPlay={!user?.affiliation_code && !(user?.rolls?.length > 0)} />
    </div>
  )
}

export default CoursePreview
