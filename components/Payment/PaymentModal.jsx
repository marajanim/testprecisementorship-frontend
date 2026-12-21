// is this reusable: no
import { API } from '@/api'
import { CREATE_PAYMENT, PREVIEW_PAYMENT } from '@/api/payment'
import CollegeFields from '@/components/Payment/CollegeFields'
import styles from '@/components/Payment/PaymentModal.module.css'
import { makeid } from '@/components/ProfileAuthentication/LoginForm'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { useAuth } from '@/providers/AuthProvider'
import { formatPrice, getHighlights } from '@/utils/courseFilters'
import getBrowserToken from '@/utils/getBrowserToken'
import { useRouter } from 'next/router'
import { useEffect, useMemo, useState } from 'react'
import { Modal, Spinner } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import { IoCheckmarkCircle, IoLockClosed, IoPricetagOutline } from 'react-icons/io5'
import { useQuery } from 'react-query'
import { toast } from 'react-toastify'

// parentCourse: the course whose package checkout this is (package = course).
const PaymentModal = ({ isOpen, closeModal, courseId, course, parentCourse = null }) => {
  const router = useRouter()
  const { data } = useQuery({
    queryFn: API.ORDERS.GET_ORDERS_BY_STUDENT,
    queryKey: [
      API.ORDERS.GET_ORDERS_BY_STUDENT.name,
      {
        short_id: router?.query?.order_id,
      },
    ],
    enabled: !!router?.query?.order_id,
  })

  const finalLockedOrder = data?.data?.data?.data?.filter(
    (d) => d.final_payment
  )?.[0]
  const initialLockedOrder = data?.data?.data?.data?.filter(
    (d) => !d.final_payment
  )?.[0]

  if (course && !router?.query?.order_id) {
    return (
      <Modal
        show={isOpen}
        onHide={closeModal}
        scrollable
        contentClassName={styles['checkoutContent']}
        dialogClassName={styles['checkoutDialog']}
      >
        <CheckoutSteps course={course} parentCourse={parentCourse} />
      </Modal>
    )
  }

  return (
    <>
      <Modal
        show={isOpen}
        onHide={closeModal}
        contentClassName={styles['modalContent']}
        dialogClassName={styles['modalDialogue']}
      >
        <Modal.Header closeButton>
          <Modal.Title>
            {initialLockedOrder && initialLockedOrder.status !== 'confirmed'
              ? 'Please fill up these informations correctly'
              : 'Pay the final payment for locked order'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <PaymentModalBody
            courseId={courseId}
            initialLockedOrder={initialLockedOrder}
            finalLockedOrder={finalLockedOrder}
          />
        </Modal.Body>
      </Modal>
    </>
  )
}

export default PaymentModal

const PaymentModalBody = ({
  courseId,
  initialLockedOrder,
  finalLockedOrder,
}) => {
  const { getUserInfo, user } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const fieldDetails = useMemo(
    () => [
      {
        label: 'Name',
        name: 'name',
        value: user?.name,
        disabled: !!user?.name,
        id: 'name',
        isRequired: true,
        type: 'text',
      },
      {
        label: 'Email',
        name: 'email',
        value: user?.email,
        disabled: !!user?.email,
        id: 'email',
        isRequired: true,
        type: 'email',
      },
      {
        label: 'Phone Number',
        name: 'phone',
        id: 'phone',
        isRequired: true,
        type: 'tel',
      },
      {
        label: 'Guardian Phone Number',
        name: 'guardian_phone',
        id: 'guardian_phone',
        isRequired: true,
        type: 'tel',
      },
      {
        label: 'College',
        name: 'college',
        id: 'college',
        isRequired: true,
        type: 'text',
      },
      {
        label: 'HSC Batch',
        name: 'hsc_batch',
        id: 'hsc_batch',
        isRequired: true,
        type: 'text',
      },
      {
        label: 'Facebook Link',
        name: 'facebook_link',
        id: 'facebook_link',
        isRequired: true,
        type: 'text',
      },
      {
        label: 'Promo Code',
        value: router?.query?.promo_code,
        disabled: !!router?.query?.promo_code,
        name: 'promo_code',
        id: 'promo_code',
        isRequired: false,
        type: 'text',
        hide: router?.query?.order_id,
      },
    ],
    [user, router?.query]
  )

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: fieldDetails.reduce((acc, cur) => {
      if (cur.hide) {
        return acc
      }
      if (cur.name) acc[cur.name] = cur.value || ''
      return acc
    }, {}),
  })

  const onSubmit = async (data) => {
    try {
      setIsLoading(true)
      let browserToken = localStorage.getItem('browserToken')
      if (Object.keys(user).length === 0) {
        try {
          browserToken = await getBrowserToken()
          localStorage.setItem('browserToken', browserToken)
        } catch (error) {
          if (
            browserToken === null ||
            browserToken === undefined ||
            !browserToken
          ) {
            browserToken = await makeid()
            localStorage.setItem('browserToken', browserToken)
          }
        }
      }
      const paymentPayload = {
        order_short_id: router?.query?.order_id,
        course_id: courseId,
        ...data,
        fingerprint_token: browserToken,
      }
      const res = await CREATE_PAYMENT(paymentPayload)
      if (res.data?.login_token) {
        localStorage.setItem('precise-mentorship', res.data?.login_token)
        await getUserInfo(res.data?.login_token)
      }
      if (res.data?.bkashURL) {
        router.replace(res.data.bkashURL)
      }
      reset()
    } catch (e) {
      const errorMsg = e.response?.data.msg || e.message
      toast.error(errorMsg, { autoClose: 10 * 1000, hideProgressBar: false })
    } finally {
      setIsLoading(false)
    }
  }
  return (
    <form onSubmit={handleSubmit(onSubmit)} className={styles['paymentForm']}>
      {!finalLockedOrder?.facebook_link &&
        fieldDetails.map((field) => {
          if (field.hide) return null
          return (
            <div key={field.name}>
              <label>
                {field.label}
                {field.isRequired && (
                  <span className={styles['required']}>*</span>
                )}
              </label>
              <Input
                type={field.type}
                value={field.value}
                disabled={field.disabled}
                {...register(field.name, { required: field.isRequired })}
              ></Input>
              {errors[field.name] && (
                <span className={styles['error']}>
                  {errors[field.name].type === 'required'
                    ? `${field.label} is required`
                    : errors[field.name].message}
                </span>
              )}
            </div>
          )
        })}
      <Button backgroundAnimate fixedHeight type='submit'>
        {isLoading && <Spinner animation='border' size='sm' className='me-2' />}
        Proceed Payment
        {initialLockedOrder && (
          <>
            {' '}
            (
            {initialLockedOrder.status !== 'confirmed'
              ? initialLockedOrder.payable_amount
              : finalLockedOrder.payable_amount}{' '}
            TK)
          </>
        )}
      </Button>
    </form>
  )
}

const STUDENT_FIELDS = [
  { label: 'Name', name: 'name', type: 'text' },
  { label: 'Email', name: 'email', type: 'email' },
  { label: 'Phone Number', name: 'phone', type: 'tel' },
  { label: 'Guardian Phone Number', name: 'guardian_phone', type: 'tel' },
  { label: 'District', name: 'district', type: 'college-fields' },
  { label: 'College', name: 'college', type: 'college-fields' },
  { label: 'HSC Batch', name: 'hsc_batch', type: 'text' },
  { label: 'Facebook Link', name: 'facebook_link', type: 'text' },
]

const CheckoutSteps = ({ course, parentCourse = null }) => {
  const { getUserInfo, user } = useAuth()
  const router = useRouter()
  const urlPromo = router?.query?.promo_code || ''

  const [step, setStep] = useState(0)
  const [selectedAddonIds, setSelectedAddonIds] = useState([])
  // Add-on items (model Addon): from the package and from its parent course.
  const [selectedItemIds, setSelectedItemIds] = useState([])
  const [promoOpen, setPromoOpen] = useState(false)
  const [promoInput, setPromoInput] = useState('')
  const [appliedPromo, setAppliedPromo] = useState(urlPromo)
  const [isPaying, setIsPaying] = useState(false)

  const {
    data: previewData,
    isFetching: isPreviewing,
    isError: isPreviewUnavailable,
  } = useQuery({
    queryKey: ['checkout-preview', course._id, parentCourse?._id, appliedPromo, selectedAddonIds, selectedItemIds],
    queryFn: () =>
      PREVIEW_PAYMENT({
        course_id: course._id,
        ...(parentCourse?._id ? { parent_course_id: parentCourse._id } : {}),
        ...(appliedPromo ? { promo_code: appliedPromo } : {}),
        ...(selectedAddonIds.length ? { addon_course_ids: selectedAddonIds } : {}),
        ...(selectedItemIds.length ? { addon_ids: selectedItemIds } : {}),
      }),
    keepPreviousData: true,
    retry: false,
  })
  const preview = previewData?.data

  const ownedAddonIds = preview?.owned_addon_ids || []
  const addons = (course.addon_course_ids || []).filter((a) => a?._id && !ownedAddonIds.includes(a._id))
  const ownedItemIds = preview?.owned_item_ids || []
  const itemAddons = useMemo(() => {
    const seen = new Set()
    const list = []
    for (const item of [...(course.addon_ids || []), ...(parentCourse?.addon_ids || [])]) {
      if (!item?._id || item.status === 'inactive' || seen.has(item._id) || ownedItemIds.includes(item._id)) continue
      seen.add(item._id)
      list.push(item)
    }
    return list.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course, parentCourse, ownedItemIds.join(',')])
  const hasAddonStep = addons.length > 0 || itemAddons.length > 0
  const stepNames = [...(hasAddonStep ? ['Add-ons'] : []), 'Details', 'Summary']
  const currentStep = stepNames[step] || stepNames[stepNames.length - 1]

  const selectedAddons = addons.filter((a) => selectedAddonIds.includes(a._id))
  const selectedItems = itemAddons.filter((a) => selectedItemIds.includes(a._id))
  const fallbackTotal =
    course.price +
    selectedAddons.reduce((sum, a) => sum + a.price, 0) +
    selectedItems.reduce((sum, a) => sum + a.price, 0)
  // Package / course discount set by the admin (regular price struck through).
  const regularPrice = course.old_price > course.price ? course.old_price : 0
  const total = preview?.total ?? fallbackTotal
  const promoError = preview?.promo_error

  const {
    register,
    handleSubmit,
    trigger,
    reset,
    setValue,
    control,
    watch,
    formState: { errors },
  } = useForm({ mode: 'onTouched' })

  useEffect(() => {
    if (user?.name) setValue('name', user.name)
    if (user?.email) setValue('email', user.email)
  }, [user?.name, user?.email])

  useEffect(() => {
    if (promoError) setPromoOpen(true)
  }, [promoError])

  const toggleItem = (id) => {
    setSelectedItemIds((current) => (current.includes(id) ? current.filter((a) => a !== id) : [...current, id]))
  }

  const toggleAddon = (id) => {
    setSelectedAddonIds((current) => (current.includes(id) ? current.filter((a) => a !== id) : [...current, id]))
  }

  const goNext = async () => {
    if (currentStep === 'Details') {
      const isValid = await trigger(STUDENT_FIELDS.map((f) => f.name))
      if (!isValid) return
    }
    setStep((current) => current + 1)
  }

  const applyPromo = () => {
    if (promoInput.trim()) setAppliedPromo(promoInput.trim())
  }

  const removePromo = () => {
    setAppliedPromo('')
    setPromoInput('')
    setPromoOpen(false)
  }

  const onPay = async (values) => {
    // Enter in a form field moves to the next step. Only the Summary step can start a payment.
    if (currentStep !== 'Summary') {
      goNext()
      return
    }
    if (isPaying || isPreviewing || promoError) return
    try {
      setIsPaying(true)
      let browserToken = localStorage.getItem('browserToken')
      if (Object.keys(user).length === 0) {
        try {
          browserToken = await getBrowserToken()
          localStorage.setItem('browserToken', browserToken)
        } catch (error) {
          if (!browserToken) {
            browserToken = await makeid()
            localStorage.setItem('browserToken', browserToken)
          }
        }
      }
      const res = await CREATE_PAYMENT({
        course_id: course._id,
        ...values,
        fingerprint_token: browserToken,
        ...(appliedPromo && !promoError ? { promo_code: appliedPromo } : {}),
        ...(selectedAddonIds.length ? { addon_course_ids: selectedAddonIds } : {}),
        ...(selectedItemIds.length ? { addon_ids: selectedItemIds } : {}),
        ...(parentCourse?._id ? { parent_course_id: parentCourse._id } : {}),
      })
      if (res.data?.login_token) {
        localStorage.setItem('precise-mentorship', res.data?.login_token)
        await getUserInfo(res.data?.login_token)
      }
      if (res.data?.bkashURL) {
        router.replace(res.data.bkashURL)
      }
      reset()
    } catch (e) {
      const errorMsg = e.response?.data.msg || e.message
      toast.error(errorMsg, { autoClose: 10 * 1000, hideProgressBar: false })
    } finally {
      setIsPaying(false)
    }
  }

  const discount = preview?.discount_amount || 0
  const highlights = getHighlights(course)

  return (
    <form onSubmit={handleSubmit(onPay)} className={styles['checkoutForm']}>
      <Modal.Header closeButton>
        <Modal.Title>{currentStep === 'Summary' ? 'Order summary' : currentStep === 'Details' ? 'Your details' : 'সাথে আরও নিতে পারো'}</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <ol className={styles['stepper']}>
          {parentCourse && (
            <li className={styles['stepDone']}>
              <span>
                <IoCheckmarkCircle size={22} />
              </span>
              Package
            </li>
          )}
          {stepNames.map((name, idx) => (
            <li
              key={name}
              className={idx === step ? styles['stepCurrent'] : idx < step ? styles['stepDone'] : ''}
              aria-current={idx === step ? 'step' : undefined}
            >
              <span>{idx < step ? <IoCheckmarkCircle size={22} /> : idx + 1}</span>
              {name}
            </li>
          ))}
        </ol>

        <div className={styles['mainCourse']}>
          <div>
            {parentCourse && <span className={styles['parentTitle']}>{parentCourse.title}</span>}
            <strong>{course.title}</strong>
            {course.package_validity?.trim() && <p className={styles['validity']}>{course.package_validity}</p>}
            {discount > 0 ? (
              <p className={styles['mainPrice']}>
                <s>৳{formatPrice(regularPrice || preview.original_amount)}</s> ৳{formatPrice(preview.main_amount)}
                <span className={styles['saveBadge']}>
                  ৳{formatPrice((regularPrice ? regularPrice - course.price : 0) + discount)} বাঁচলো
                </span>
              </p>
            ) : regularPrice ? (
              <p className={styles['mainPrice']}>
                <s>৳{formatPrice(regularPrice)}</s> ৳{formatPrice(course.price)}
                <span className={styles['saveBadge']}>{Math.round(((regularPrice - course.price) / regularPrice) * 100)}% OFF</span>
              </p>
            ) : (
              <p className={styles['mainPrice']}>৳{formatPrice(course.price)}</p>
            )}
          </div>
        </div>

        {currentStep === 'Add-ons' && (
          <>
            <h3 className={styles['sectionTitle']}>এই কোর্সের সাথে এড-অন</h3>
            <ul className={styles['addonList']}>
              {addons.map((addon) => {
                const isSelected = selectedAddonIds.includes(addon._id)
                const addonHighlights = getHighlights(addon)
                return (
                  <li key={addon._id} className={isSelected ? styles['addonSelected'] : ''}>
                    {(addon.thumbnail || addon.banner) && <img src={addon.thumbnail || addon.banner} alt='' />}
                    <div className={styles['addonInfo']}>
                      <strong>{addon.title}</strong>
                      {addonHighlights.length > 0 && (
                        <details>
                          <summary>বিস্তারিত দেখো</summary>
                          <ul>
                            {addonHighlights.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </details>
                      )}
                    </div>
                    <span className={styles['addonPrice']}>৳{formatPrice(addon.price)}</span>
                    <button
                      type='button'
                      className={styles['addonToggle']}
                      aria-pressed={isSelected}
                      aria-label={`${isSelected ? 'Remove' : 'Add'} ${addon.title}`}
                      onClick={() => toggleAddon(addon._id)}
                    >
                      {isSelected ? '✓' : '+'}
                    </button>
                  </li>
                )
              })}
              {itemAddons.map((item) => {
                const isSelected = selectedItemIds.includes(item._id)
                return (
                  <li key={item._id} className={isSelected ? styles['addonSelected'] : ''}>
                    {item.thumbnail && <img src={item.thumbnail} alt='' />}
                    <div className={styles['addonInfo']}>
                      <strong>{item.title}</strong>
                      {item.subtitle?.trim() && <p className={styles['addonSub']}>{item.subtitle}</p>}
                      {item.details_html?.trim() && <AddonItemDetails html={item.details_html} />}
                    </div>
                    <span className={styles['addonPrice']}>
                      {item.old_price > item.price && <s className={styles['addonOld']}>৳{formatPrice(item.old_price)}</s>}
                      ৳{formatPrice(item.price)}
                    </span>
                    <button
                      type='button'
                      className={styles['addonToggle']}
                      aria-pressed={isSelected}
                      aria-label={`${isSelected ? 'Remove' : 'Add'} ${item.title}`}
                      onClick={() => toggleItem(item._id)}
                    >
                      {isSelected ? '✓' : '+'}
                    </button>
                  </li>
                )
              })}
            </ul>
          </>
        )}

        <div
          className={currentStep === 'Details' ? styles['studentFields'] : styles['hidden']}
          onKeyDown={(e) => {
            // A dropdown uses Enter to pick an option; only a plain Enter moves on.
            if (e.key === 'Enter' && !e.defaultPrevented) {
              e.preventDefault()
              goNext()
            }
          }}
        >
          {STUDENT_FIELDS.map((field) => {
            if (field.name === 'college') return null
            if (field.name === 'district')
              return (
                <CollegeFields
                  key='college-fields'
                  control={control}
                  watch={watch}
                  setValue={setValue}
                  errors={errors}
                  enabled={currentStep === 'Details'}
                />
              )
            const fixed = (field.name === 'name' && user?.name) || (field.name === 'email' && user?.email)
            return (
              <div key={field.name}>
                <label htmlFor={`checkout-${field.name}`}>
                  {field.label}
                  <span className={styles['required']}>*</span>
                </label>
                <Input
                  id={`checkout-${field.name}`}
                  type={field.type}
                  readOnly={!!fixed}
                  {...register(field.name, { required: true })}
                />
                {errors[field.name] && <span className={styles['error']}>{field.label} is required</span>}
              </div>
            )
          })}
        </div>

        {currentStep === 'Summary' && (
          <div className={styles['summary']}>
            {highlights.length > 0 && (
              <ul className={styles['highlights']}>
                {highlights.map((item) => (
                  <li key={item}>
                    <IoCheckmarkCircle size={20} aria-hidden='true' />
                    {item}
                  </li>
                ))}
              </ul>
            )}
            <h3 className={styles['sectionTitle']}>হিসাব</h3>
            <ul className={styles['summaryLines']}>
              <li>
                <span>{course.title}</span>
                <span>৳{formatPrice(regularPrice || course.price)}</span>
              </li>
              {regularPrice > 0 && (
                <li className={styles['discountLine']}>
                  <span>{parentCourse ? 'প্যাকেজ ডিসকাউন্ট' : 'ডিসকাউন্ট'}</span>
                  <span>−৳{formatPrice(regularPrice - course.price)}</span>
                </li>
              )}
              {discount > 0 && (
                <li className={styles['discountLine']}>
                  <span>প্রোমো কোড ({appliedPromo})</span>
                  <span>−৳{formatPrice(discount)}</span>
                </li>
              )}
              {selectedAddons.map((addon) => (
                <li key={addon._id}>
                  <span>{addon.title}</span>
                  <span>৳{formatPrice(addon.price)}</span>
                </li>
              ))}
              {selectedItems.map((item) => (
                <li key={item._id}>
                  <span>{item.title}</span>
                  <span>৳{formatPrice(item.price)}</span>
                </li>
              ))}
            </ul>
            {isPreviewUnavailable && appliedPromo && (
              <p className={styles['promoNote']}>Your promo code will be checked when you pay.</p>
            )}
          </div>
        )}
      </Modal.Body>

      <Modal.Footer className={styles['checkoutFooter']}>
        {/* The promo code can be added on every step, right after Enroll. */}
        <div className={styles['promo']}>
            {appliedPromo && !promoError ? (
              <p className={styles['promoApplied']}>
                <IoPricetagOutline size={18} aria-hidden='true' />
                {appliedPromo} যোগ হয়েছে
                {!urlPromo && (
                  <button type='button' onClick={removePromo}>
                    সরিয়ে দাও
                  </button>
                )}
              </p>
            ) : !promoOpen ? (
              <button type='button' className={styles['promoLink']} onClick={() => setPromoOpen(true)}>
                <IoPricetagOutline size={18} aria-hidden='true' />
                প্রোমো কোড যোগ করো
              </button>
            ) : (
              <>
                <div className={styles['promoRow']}>
                  <input
                    aria-label='Promo code'
                    placeholder='প্রোমো কোড লেখো'
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        applyPromo()
                      }
                    }}
                    autoFocus
                  />
                  <button type='button' disabled={isPreviewing || !promoInput.trim()} onClick={applyPromo}>
                    Apply
                  </button>
                </div>
                {promoError && (
                  <span className={styles['error']} role='alert'>
                    {promoError}{' '}
                    {!urlPromo && (
                      <button type='button' className={styles['promoRemove']} onClick={removePromo}>
                        সরিয়ে দাও
                      </button>
                    )}
                  </span>
                )}
              </>
            )}
        </div>

        <div className={styles['footerBar']}>
          <div className={styles['footerTotal']}>
            <span>Total</span>
            <strong>৳{formatPrice(total)}</strong>
          </div>
          <div className={styles['footerActions']}>
            {step > 0 && (
              <button type='button' className={styles['backButton']} onClick={() => setStep((current) => current - 1)}>
                Back
              </button>
            )}
            {currentStep !== 'Summary' ? (
              <button key='continue' type='button' className={styles['nextButton']} onClick={goNext}>
                Continue
              </button>
            ) : (
              <button
                key='pay'
                type='submit'
                className={styles['nextButton']}
                disabled={isPaying || isPreviewing || !!promoError}
              >
                {isPaying ? <Spinner animation='border' size='sm' /> : <IoLockClosed size={16} aria-hidden='true' />}
                Pay with bKash
              </button>
            )}
          </div>
        </div>
      </Modal.Footer>
    </form>
  )
}

// In the dev mode only
// Please use any of wallets given below. PIN and OTP will remain the same as before.
// Regular Active Customer wallet No:-
// * 01770618575
// * 01929918378
// * 01770618576
// * 01877722345
// * 01619777282
// * 01619777283
// Customer wallet No for Failed Cases:-
// * 01823074817 Insufficient
// * 01823074818 Debit Block
// otp:123456
// pin:12121

// An add-on item's admin HTML, cleaned in the browser and only when opened.
const AddonItemDetails = ({ html }) => {
  const [safeHtml, setSafeHtml] = useState(null)
  const onToggle = (e) => {
    if (!e.currentTarget.open || safeHtml !== null) return
    import('dompurify').then(({ default: DOMPurify }) => setSafeHtml(DOMPurify.sanitize(html || '')))
  }
  return (
    <details onToggle={onToggle}>
      <summary>বিস্তারিত দেখো</summary>
      {safeHtml === null ? (
        <Spinner animation='border' size='sm' />
      ) : (
        <div className={styles['addonHtml']} dangerouslySetInnerHTML={{ __html: safeHtml }} />
      )}
    </details>
  )
}
