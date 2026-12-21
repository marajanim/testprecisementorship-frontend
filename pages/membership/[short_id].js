import { API } from '@/api'
import PaymentModal from '@/components/Payment/PaymentModal'
import Footer from '@/components/_App/Footer'
import Navbar from '@/components/_App/Navbar'
import { createMarkup } from '@/lib/utils'
import styles from '@/pages/membership/Membership.module.css'
import { useAuth } from '@/providers/AuthProvider'
import { formatPrice, getDiscountPercent, getHighlights } from '@/utils/courseFilters'
import { GetCourseEnd } from '@/utils/EndPoints'
import axios from 'axios'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'
import { Spinner } from 'react-bootstrap'
import { useQuery } from 'react-query'

const fetchCourse = async (shortId) => {
  const res = await axios.get(`${GetCourseEnd}?short_id=${encodeURIComponent(shortId)}`)
  return res.data?.[0] || null
}

const PackagePrice = ({ pack }) => {
  const percent = getDiscountPercent(pack)
  return (
    <>
      <p className={styles.prices}>
        <strong>{pack.free ? 'Free' : `৳${formatPrice(pack.price)}`}</strong>
        {percent > 0 && (
          <>
            <s>৳{formatPrice(pack.old_price)}</s>
            <span className={styles.off}>{percent}% OFF</span>
          </>
        )}
      </p>
      {pack.package_validity?.trim() && <p className={styles.validity}>{pack.package_validity}</p>}
    </>
  )
}

// parentCourse: set for a normal course with the package checkout (pages/packages).
const PackageDetail = ({ shortId, onSeeOthers, parentCourse = null }) => {
  const { user } = useAuth()
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const [safeHtml, setSafeHtml] = useState('')
  const { data: pack, isLoading } = useQuery(['package', shortId], () => fetchCourse(shortId))

  const { data: purchaseData } = useQuery({
    queryFn: API.STUDENTS.PURCHASED_THE_COURSE,
    queryKey: [API.STUDENTS.PURCHASED_THE_COURSE.name, { course_id: pack?._id }],
    retry: false,
    enabled: !!pack?._id && Object.keys(user || {}).length > 0,
  })
  const hasPurchased = purchaseData?.data?.data?.purchased_course

  // Admin HTML is cleaned in the browser, so pasted scripts never run on a payment page.
  useEffect(() => {
    let isCurrent = true
    import('dompurify').then(({ default: DOMPurify }) => {
      if (isCurrent) setSafeHtml(DOMPurify.sanitize(pack?.package_html?.trim() || ''))
    })
    return () => {
      isCurrent = false
    }
  }, [pack?.package_html])

  if (isLoading) {
    return (
      <div className={styles.state}>
        <Spinner animation='border' />
      </div>
    )
  }

  if (!pack) {
    return (
      <div className={styles.detail}>
        <h2>This package isn't available</h2>
        <button type='button' className={styles.seeOthers} onClick={onSeeOthers}>
          See other packages
        </button>
      </div>
    )
  }

  const highlights = getHighlights(pack)
  const packLink = `/${pack.type === 'bundle' ? 'bundle' : 'course'}/${pack.short_id}`
  const continueLink = `/${pack.type === 'bundle' ? 'bundle-details' : 'course-details'}/${pack.short_id}`

  return (
    <article className={styles.detail}>
      {pack.thumbnail && <img className={styles.detailThumb} src={pack.thumbnail} alt='' />}
      {pack.is_popular && <span className={styles.popularBadge}>Most Popular</span>}
      <h2>{pack.title}</h2>
      {pack.package_tagline?.trim() && <p className={styles.tagline}>{pack.package_tagline}</p>}
      <PackagePrice pack={pack} />

      {highlights.length > 0 && (
        <>
          <h3>What you'll get</h3>
          <ul className={styles.features}>
            {highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </>
      )}

      {safeHtml ? (
        <div className={styles.html} dangerouslySetInnerHTML={createMarkup(safeHtml)} />
      ) : (
        <div className={styles.html} dangerouslySetInnerHTML={createMarkup(pack.description)} />
      )}

      <div className={styles.actions}>
        {hasPurchased ? (
          <Link href={continueLink}>
            <a className={styles.choose}>Continue course</a>
          </Link>
        ) : pack.free ? (
          <Link href={packLink}>
            <a className={styles.choose}>Choose this package</a>
          </Link>
        ) : (
          <button type='button' className={styles.choose} onClick={() => setIsCheckoutOpen(true)}>
            Choose this package
          </button>
        )}
        <button type='button' className={styles.seeOthers} onClick={onSeeOthers}>
          See other packages
        </button>
      </div>

      {isCheckoutOpen && (
        <PaymentModal
          course={pack}
          courseId={pack._id}
          parentCourse={parentCourse}
          isOpen
          closeModal={() => setIsCheckoutOpen(false)}
        />
      )}
    </article>
  )
}

const Membership = () => {
  const router = useRouter()
  const { short_id: shortId, package: selectedPackage, promo_code: promoCode } = router.query

  const { data: membership, isLoading } = useQuery(['membership', shortId], () => fetchCourse(shortId), {
    enabled: !!shortId,
  })

  // A membership groups its packages in course_ids; a normal course with the
  // package checkout lists them in package_course_ids.
  const isPackageCourse = membership?.type !== 'membership' && !!membership?.package_flow
  const packages = [...((isPackageCourse ? membership?.package_course_ids : membership?.course_ids) || [])]
    .filter((p) => p?._id)
    .sort((a, b) => (a.package_order || 0) - (b.package_order || 0))
  const keepPromo = promoCode ? { promo_code: promoCode } : {}

  const openPackage = (packageShortId) => {
    router.push(
      { pathname: router.pathname, query: { short_id: shortId, package: packageShortId, ...keepPromo } },
      undefined,
      { shallow: true }
    )
  }
  const seeOthers = () => {
    router.push({ pathname: router.pathname, query: { short_id: shortId, ...keepPromo } }, undefined, { shallow: true })
  }

  return (
    <React.Fragment>
      <Navbar />

      {isLoading || !router.isReady ? (
        <div className={styles.state}>
          <Spinner animation='border' />
        </div>
      ) : !membership || (membership.type !== 'membership' && !isPackageCourse) ? (
        <div className={styles.state}>
          <h1>This membership isn't available</h1>
          <Link href='/courses'>
            <a className={styles.seeOthers}>Browse all courses</a>
          </Link>
        </div>
      ) : (
        <>
          <header className={styles.hero}>
            <Link href={isPackageCourse ? `/course/${membership.short_id}` : '/courses'}>
              <a className={styles.back}>{isPackageCourse ? 'Back to course' : 'All courses'}</a>
            </Link>
            <h1>{membership.title}</h1>
            {isPackageCourse && <p className={styles.step}>প্যাকেজ বেছে নাও</p>}
            {membership.package_tagline?.trim() && <p>{membership.package_tagline}</p>}
          </header>

          <main className={styles.wrap}>
            {selectedPackage ? (
              <PackageDetail
                key={selectedPackage}
                shortId={selectedPackage}
                onSeeOthers={seeOthers}
                parentCourse={isPackageCourse ? membership : null}
              />
            ) : (
              <ul className={styles.list}>
                {packages.map((pack) => (
                  <li key={pack._id}>
                    <button
                      type='button'
                      className={`${styles.card} ${pack.is_popular ? styles.popular : ''}`}
                      onClick={() => openPackage(pack.short_id)}
                    >
                      {pack.thumbnail && <img className={styles.cardThumb} src={pack.thumbnail} alt='' />}
                      <div className={styles.cardBody}>
                        {pack.is_popular && <span className={styles.popularBadge}>Most Popular</span>}
                        <h2>{pack.title}</h2>
                        {pack.package_tagline?.trim() && <p className={styles.tagline}>{pack.package_tagline}</p>}
                        <PackagePrice pack={pack} />
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </main>
        </>
      )}

      <Footer />
    </React.Fragment>
  )
}

export default Membership
