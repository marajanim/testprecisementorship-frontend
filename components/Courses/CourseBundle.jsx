import styles from '@/components/Courses/CourseCard.module.css'
import { cleanTitle, formatPrice, getBatch, getCourseLink, getDiscountPercent } from '@/utils/courseFilters'
import Link from 'next/link'

const getTypeLabel = (course) => {
  if (course.type === 'membership') {
    const count = course.course_ids?.length
    return count > 0 ? `Membership, ${count} packages` : 'Membership'
  }
  if (course.type !== 'bundle') return 'Course'
  const count = course.course_ids?.length
  return count > 0 ? `Bundle of ${count} courses` : 'Bundle'
}

const CourseCard = ({ course, owned, hideMentors }) => {
  const link = getCourseLink(course)
  const isMembership = course.type === 'membership'
  const packagePrices = (course.course_ids || []).map((p) => p?.price).filter(Number.isFinite)
  const discountPercent = getDiscountPercent(course)
  const batch = getBatch(course)
  const hasBatch = batch !== 'other'
  const title = hasBatch ? cleanTitle(course.title) : course.title

  return (
    <article className={styles.card}>
      <div className={styles.media}>
        {course.thumbnail || course.banner ? (
          <img src={course.thumbnail || course.banner} alt='' loading='lazy' className={styles.banner} />
        ) : (
          <span className={styles.noBanner}>Precise Mentorship</span>
        )}
      </div>

      <div className={styles.body}>
        <div className={styles.tags}>
          {hasBatch && <span className={styles.batch}>HSC {batch}</span>}
          <span className={styles.type}>{getTypeLabel(course)}</span>
        </div>

        <h3 className={styles.title}>
          <Link href={link}>
            <a className={styles.titleLink}>{title}</a>
          </Link>
        </h3>

        {course.instructor_name && !hideMentors && (
          <p className={styles.mentors}>Mentors: {course.instructor_name}</p>
        )}

        <div className={styles.footer}>
          {!owned && (
            <div>
              {discountPercent > 0 && (
                <p className={styles.oldPrice}>
                  <s>BDT {formatPrice(course.old_price)}</s> <span>{discountPercent}% OFF</span>
                </p>
              )}
              <p className={styles.price}>
                {isMembership
                  ? packagePrices.length > 0
                    ? `From BDT ${formatPrice(Math.min(...packagePrices))}`
                    : ''
                  : course.free
                  ? 'Free'
                  : `BDT ${formatPrice(course.price)}`}
              </p>
            </div>
          )}
          <span className={styles.action} aria-hidden='true'>
            {owned ? 'Continue course' : isMembership ? 'See packages' : 'See details'}
          </span>
        </div>
      </div>
    </article>
  )
}

const CourseBundle = ({ courses, owned = false, hideMentors = false }) => {
  if (!courses?.length) {
    return <h3 className='fw-bold'>No Course found!</h3>
  }

  return courses.map((course) => <CourseCard key={course._id} course={course} owned={owned} hideMentors={hideMentors} />)
}

export const CourseCardSkeleton = () => (
  <div className={styles.skeleton} aria-hidden='true'>
    <div className={styles.skeletonMedia} />
    <div className={styles.skeletonLine} />
    <div className={`${styles.skeletonLine} ${styles.skeletonLineShort}`} />
  </div>
)

export default CourseBundle
