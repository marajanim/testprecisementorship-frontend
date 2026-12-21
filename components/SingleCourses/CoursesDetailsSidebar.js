import Toast from '@/utils/Toast'
import { useRouter } from 'next/router'
import React, { useState } from 'react'
import { Modal, Spinner } from 'react-bootstrap'

import { API } from '@/api'
import PaymentModal from '@/components/Payment/PaymentModal'
import paymentModalStyles from '@/components/Payment/PaymentModal.module.css'
import styles from '@/components/SingleCourses/styles.module.css'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { useAuth } from '@/providers/AuthProvider'
import { formatPrice, getDiscountPercent } from '@/utils/courseFilters'
import { format } from 'date-fns'
import { useForm } from 'react-hook-form'
import { IoCheckmarkDone, IoClipboardOutline, IoLockClosed, IoOpenOutline } from 'react-icons/io5'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import FBGroupLinksAccordion from '../Courses/FBGroupLinksAccordion'

// possible optimization: currently we fetch course then
// based on that course data we send another network
// request to get have-purchased-the-course and then
// based on that we send another network request to get promotional link
// we can use a single network request to get all the data that we need

const CoursesDetailsSidebar = React.memo(({ data: courseData, render }) => {
  if (!courseData) return null

  // payment modal
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false)

  const openPaymentModal = () => {
    setIsPaymentModalOpen(true)
  }

  const closePaymentModal = () => {
    setIsPaymentModalOpen(false)
  }

  const { user } = useAuth()
  const { data, isLoading: isHaveFullAccessPending } = useQuery({
    queryFn: API.STUDENTS.PURCHASED_THE_COURSE,
    queryKey: [API.STUDENTS.PURCHASED_THE_COURSE.name, { course_id: courseData._id }],
    retry: false,
    enabled: !!(Object.keys(user).length > 0),
  })

  const havePurchased = data?.data.data?.purchased_course || false

  /*
    // can continue, either purchased or its free
    // and info about student is available
    if canContinueCourse
      continue course button

    // cannot continue course,
    // either have to purchase if paid coruse
    // or give student info and enroll if free course
    else
      if canEnrollWithStudentData
        enroll with form keeping student data
      else
        show payment modal
  */
  const canContinueCourse = havePurchased || (courseData?.free && !!localStorage.getItem('free_student_data'))

  const canEnrollWithStudentData =
    !canContinueCourse &&
    courseData?.free &&
    typeof window !== 'undefined' &&
    !localStorage.getItem('free_student_data')

  const haveToBuyCourse = !canContinueCourse && !canEnrollWithStudentData
  // Package checkout: Enroll opens the package page; the price is "from" the cheapest package.
  const packages = courseData?.package_flow ? (courseData.package_course_ids || []).filter((p) => p?._id) : []
  const lowestPackagePrice = packages.length ? Math.min(...packages.map((p) => Number(p.price) || 0)) : null

  const { data: promoData } = useQuery({
    queryFn: API.COURSES.GET_PROMOTIONAL_LINK,
    queryKey: [
      API.COURSES.GET_PROMOTIONAL_LINK.name,
      {
        _id: courseData._id,
      },
    ],
  })

  const promoDetails = promoData?.data?.data

  const actions = (
    <>
      {canContinueCourse && <ContinueCourse courseData={courseData} />}

      {canEnrollWithStudentData && (
        <FreeStudentForm courseData={courseData} isHaveFullAccessPending={isHaveFullAccessPending} />
      )}

      {haveToBuyCourse && packages.length > 0 && <EnrollWithPackages courseData={courseData} />}

      {haveToBuyCourse && packages.length === 0 && (
        <EnrollWithPayment
          openPaymentModal={openPaymentModal}
          isHaveFullAccessPending={isHaveFullAccessPending}
          courseData={courseData}
          isPaymentModalOpen={isPaymentModalOpen}
          closePaymentModal={closePaymentModal}
        />
      )}
    </>
  )

  // The redesigned pages draw their own card around the same enrol logic.
  if (render) {
    return render({
      actions,
      lowestPackagePrice,
      canContinueCourse,
      lockedDiscount: promoDetails ? <LockedDiscount courseData={courseData} /> : null,
      extras: (
        <>
          {canContinueCourse && <FBGroupLinksAccordion fbGroupLinks={courseData.fb_group_links || []} />}
          <PromoDetailsCard promoDetails={promoDetails} />
        </>
      ),
    })
  }

  return (
    <React.Fragment>
      {/* If you want to change the video need to update videoID */}
      <div className='courses-details-info'>
        <div className='image'>
          <img
            src={courseData?.thumbnail || '/images/courses/courses1.jpg'}
            alt=''
            style={{ aspectRatio: '16 / 9', objectFit: 'cover', width: '100%', height: 'auto' }}
          />
        </div>
        <ul className={`info ${styles['info-wrapper']}`}>
          <li className='price'>
            <div className='d-flex align-items-center'>
              <span>
                <i className='flaticon-tag'></i> Course fee
              </span>
              <div className='ms-auto text-end'>
                {lowestPackagePrice !== null ? (
                  `From BDT ${formatPrice(lowestPackagePrice)}`
                ) : (
                  <>
                    {getDiscountPercent(courseData) > 0 && (
                      <s className={styles['old-price']}>BDT {formatPrice(courseData.old_price)}</s>
                    )}
                    {courseData?.free ? 'Free' : `BDT ${formatPrice(courseData?.price)}`}
                  </>
                )}
              </div>
              {promoDetails && <LockedDiscount courseData={courseData} />}
            </div>
          </li>
          <li>
            <span>
              <i className='flaticon-teacher'></i> Mentors
            </span>
            <p className={styles['mentor-names']}>{courseData?.instructor_name}</p>
          </li>
        </ul>
        <div className='btn-box'>
          {canContinueCourse && <ContinueCourse courseData={courseData} />}

          {canEnrollWithStudentData && (
            <FreeStudentForm courseData={courseData} isHaveFullAccessPending={isHaveFullAccessPending} />
          )}

          {haveToBuyCourse && packages.length > 0 && <EnrollWithPackages courseData={courseData} />}

          {haveToBuyCourse && packages.length === 0 && (
            <EnrollWithPayment
              openPaymentModal={openPaymentModal}
              isHaveFullAccessPending={isHaveFullAccessPending}
              courseData={courseData}
              isPaymentModalOpen={isPaymentModalOpen}
              closePaymentModal={closePaymentModal}
            />
          )}
        </div>
      </div>
      {canContinueCourse && <FBGroupLinksAccordion fbGroupLinks={courseData.fb_group_links || []} />}
      <PromoDetailsCard promoDetails={promoDetails} />
    </React.Fragment>
  )
})

export default CoursesDetailsSidebar

const LockedDiscount = ({ courseData }) => {
  const [isOpen, setIsOpen] = useState(false)
  const closeModal = () => setIsOpen(false)
  const openModal = () => setIsOpen(true)
  const [copied, setCopied] = useState(false)
  const router = useRouter()
  const { register, handleSubmit } = useForm({
    values: {
      course_id: courseData._id,
      booking_money: 0,
      email: '',
    },
  })

  const queryClient = useQueryClient()
  const { mutateAsync: createDiscount, isLoading } = useMutation({
    mutationFn: API.PAYMENT.GENERATE_DISCOUNT_LOCKING_LINK,
    mutationKey: API.PAYMENT.GENERATE_DISCOUNT_LOCKING_LINK.name,
  })
  const onSubmit = async (formData) => {
    if (!courseData?._id) return
    try {
      const res = await createDiscount(formData)
      const link = `${process.env.NEXT_PUBLIC_Frontend_URI}${router.asPath}?order_id=${res.data.short_id}`
      navigator.clipboard.writeText(link)
      setCopied(true)
      setTimeout(() => setCopied(false), 4000)
      await queryClient.invalidateQueries(API.PAYMENT.GET_DISCOUNTS.name)
      Toast('suc', 'Successfully copied link')
    } catch (e) {
      Toast('err', e.response?.data?.msg || e.message)
    }
  }

  return (
    <>
      <Button type='button' className='ms-2 p-1' variant='icon' onClick={openModal}>
        <IoLockClosed size={20} />
      </Button>

      <Modal
        show={isOpen}
        onHide={closeModal}
        contentClassName={paymentModalStyles['modalContent']}
        dialogClassName={paymentModalStyles['modalDialogue']}
      >
        <Modal.Header closeButton>
          <Modal.Title>Create Locked Discount</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <form onSubmit={handleSubmit(onSubmit)} className={styles['form-discount']}>
            <div className={styles['form-element']}>
              <label>Student's Email</label>
              <Input type='email' {...register('email')} />
            </div>
            <div className={styles['form-element']}>
              <label>Discount Locking Amount</label>
              <Input type='number' inputMode='numeric' {...register('booking_money')} />
            </div>

            <Button disabled={isLoading} type='submit' backgroundAnimate fullWidth>
              Copy Link
              {isLoading && <Spinner size='sm' animation='border' />}
              {copied && <IoCheckmarkDone size={20} />}
            </Button>
          </form>
        </Modal.Body>
      </Modal>
    </>
  )
}

const ContinueCourse = ({ courseData }) => {
  const router = useRouter()

  const handleClick = () => {
    if (courseData?.type === 'bundle') {
      router.push(`/bundle-details/${courseData?.short_id}`)
    } else {
      router.push(`/course-details/${courseData?.short_id}`)
    }
  }

  return (
    <div>
      <Button backgroundAnimate fullWidth onClick={handleClick}>
        Continue course
      </Button>
    </div>
  )
}

// promo details card api response example
// const dummy = {
//   discounted_price: 1800,
//   promo_code: 'coderbro121',
//   discount: 1200,
//   earning: 200,
//   promotional_link: 'https://google.com',
// }

const PromoDetailsCard = ({ promoDetails }) => {
  const [copied, setCopied] = useState(false)
  const router = useRouter()

  // Build the link from the page being viewed, replacing any promo code already in it.
  const getPromoCodeLink = () => {
    const origin = typeof window !== 'undefined' ? window.location.origin : process.env.NEXT_PUBLIC_Frontend_URI
    const url = new URL(router.asPath.split('#')[0], origin)
    url.searchParams.set('promo_code', promoDetails?.promo_code)
    return url.toString()
  }
  const handleCopy = async () => {
    const link = getPromoCodeLink()
    try {
      await navigator.clipboard.writeText(link)
    } catch (error) {
      window.prompt('Copy this link', link)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 4000)
  }
  return promoDetails ? (
    <div className={styles['promo-details-card']}>
      {promoDetails.earning !== undefined && (
        <div>
          <label>Earning</label>
          <span>BDT {promoDetails.earning}</span>
        </div>
      )}
      <div>
        <label className={styles['discount']}>
          Discount{' '}
          {promoDetails.expires_on && <span>(Till {format(new Date(promoDetails.expires_on), 'dd-MMM')})</span>}
        </label>
        <span>
          {String(promoDetails.discount).includes('%') ? '' : 'BDT'} {promoDetails.discount}
        </span>
      </div>
      <div>
        <label>Discounted Price</label>
        <span>BDT {promoDetails.discounted_price}</span>
      </div>
      <div className={styles['promo-code']}>
        <Button fullWidth variant='outlined' onClick={handleCopy}>
          Promo Code Applied Link
          {copied ? <IoCheckmarkDone size={20} /> : <IoClipboardOutline size={20} />}
        </Button>
      </div>
      {promoDetails?.promotional_content_link && (
        <div className={styles['promo-link']}>
          <a href={promoDetails?.promotional_content_link} target='_blank' rel='noopener noreferrer'>
            <Button fullWidth backgroundAnimate>
              Open Content Link <IoOpenOutline size={16} />
            </Button>
          </a>
        </div>
      )}
    </div>
  ) : null
}
const FREE_STUDENT_FORM_DEFAULT_VALUES = {
  name: '',
  phone: '',
  batch: '',
}
const FreeStudentForm = ({ courseData, isHaveFullAccessPending }) => {
  const router = useRouter()

  const { isLoading, mutateAsync: saveFreeStudent } = useMutation({
    mutationFn: API.STUDENTS.SAVE_FREE_STUDENT,
    mutationKey: API.STUDENTS.SAVE_FREE_STUDENT.name,
    retry: false,
  })

  const {
    register,
    formState: { errors },
    handleSubmit,
  } = useForm({
    values: FREE_STUDENT_FORM_DEFAULT_VALUES,
  })

  const onSubmit = async ({ name, phone, batch }) => {
    const payload = { name, phone, batch: String(batch) }
    try {
      await saveFreeStudent(payload)
      if (!!localStorage) {
        localStorage.setItem('free_student_data', JSON.stringify(payload))
        if (courseData?.type === 'bundle') {
          router.push(`/bundle-details/${courseData?.short_id}`)
        } else {
          router.push(`/course-details/${courseData?.short_id}`)
        }
      }
    } catch (err) {
      Toast('err', err.response?.data?.msg || err.message || 'Try again later!')
    }
  }

  return (
    <>
      <form className={styles['save_free_student_form']} onSubmit={handleSubmit(onSubmit)}>
        <div>
          <label htmlFor='free_student_name'>name:</label>
          <Input
            name='name'
            id='free_student_name'
            required
            type='text'
            placeholder='example: Sakib Hasan'
            {...register('name')}
          ></Input>
        </div>
        <div>
          <label htmlFor='free_student_phone'>phone:</label>
          <Input
            name='phone'
            id='free_student_phone'
            required
            type='tel'
            placeholder='example: 01XXXXXXXXX'
            {...register('phone')}
          ></Input>
        </div>
        <div>
          <label htmlFor='free_student_batch'>batch:</label>
          <Input
            name='batch'
            id='free_student_batch'
            required
            type='number'
            placeholder='example: 26'
            {...register('batch')}
          ></Input>
        </div>
        <div>
          {errors && (
            <div>
              <div>{errors.name?.message}</div>
              <div>{errors.phone?.message}</div>
              <div>{errors.batch?.message}</div>
            </div>
          )}
        </div>
        {!isHaveFullAccessPending ? (
          <Button type='submit' fixedHeight backgroundAnimate fullWidth>
            Enroll Now
            {isLoading && <Spinner animation='border' size='sm' className='ms-2' />}
          </Button>
        ) : (
          <div className='m-auto'>
            <Spinner animation='border' size='sm' className='ms-2' />
          </div>
        )}
      </form>
    </>
  )
}

const EnrollWithPayment = ({
  openPaymentModal,
  isHaveFullAccessPending,
  courseData,
  isPaymentModalOpen,
  closePaymentModal,
}) => {
  return (
    <>
      <Button fullWidth backgroundAnimate type='button' onClick={openPaymentModal}>
        {!isHaveFullAccessPending ? 'Enroll Now' : <Spinner animation='border' size='sm' className='ms-2' />}
      </Button>
      <PaymentModal course={courseData} courseId={courseData._id} isOpen={isPaymentModalOpen} closeModal={closePaymentModal} />
    </>
  )
}

// Package checkout: choose a package first (pages/packages), then the usual checkout.
const EnrollWithPackages = ({ courseData }) => {
  const router = useRouter()
  const promo = router?.query?.promo_code
  return (
    <Button
      fullWidth
      backgroundAnimate
      type='button'
      onClick={() =>
        router.push({
          pathname: `/packages/${courseData.short_id}`,
          ...(promo ? { query: { promo_code: promo } } : {}),
        })
      }
    >
      Enroll Now
    </Button>
  )
}
