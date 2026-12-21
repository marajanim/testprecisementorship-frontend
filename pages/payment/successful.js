import { API } from '@/api'
import Footer from '@/components/_App/Footer'
import Navbar from '@/components/_App/Navbar'
import styles from '@/styles/payment.module.css'
import { useRouter } from 'next/router'
import { Spinner } from 'react-bootstrap'
import { IoCheckbox } from 'react-icons/io5'
import { useQuery } from 'react-query'

const Successful = ({}) => {
  const router = useRouter()
  const course_id = router.query.course_id

  const { data, isLoading, isError, error } = useQuery(
    [API.COURSES.GET_COURSES, { _id: course_id }],
    API.COURSES.GET_COURSES
  )

  const courseData = data?.data[0]

  return (
    <>
      <Navbar />

      <div className={styles['wrapper']}>
        <p className={styles['success-message']}>
          <span>
            <IoCheckbox size={28} />
          </span>{' '}
          Successfully purchased
        </p>
        {isError && <span>{error.message}</span>}
        {isLoading ? (
          <span>
            Wait a moment{' '}
            <Spinner animation='border' size='sm' className='ms-2' />
          </span>
        ) : (
          <button
            onClick={() => {
              if (courseData?.type === 'bundle') {
                router.push(`/bundle/${courseData?.short_id}?showFBLinks=true`)
              } else {
                router.push(`/course/${courseData?.short_id}?showFBLinks=true`)
              }
            }}
            className={styles['btn-continue']}
          >
            Continue course
          </button>
        )}
      </div>

      <Footer />
    </>
  )
}

export default Successful
