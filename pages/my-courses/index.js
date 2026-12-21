import { API } from '@/api'
import A from '@/components/pm/A'
import PmSpinner from '@/components/pm/PmSpinner'
import StudentCourseCard from '@/components/pm/student/StudentCourseCard'
import StudentShell from '@/components/pm/student/StudentShell'
import LockedCourseBundle from '@/components/Courses/LockedCourseBundle'
import EditOrder from '@/components/Order/EditOrder'
import { useAuth } from '@/providers/AuthProvider'
import { GetMyCourseEnd, OrderGetEnd } from '@/utils/EndPoints'
import Toast from '@/utils/Toast'
import axios from 'axios'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'
import { Button, Modal, Spinner } from 'react-bootstrap'
import { useQuery } from 'react-query'
import { Tab, TabList, TabPanel, Tabs } from 'react-tabs'

const MyCourses = () => {
  const [enrolledCourses, setEnrolledCourses] = useState([])
  const [myCourses, setMyCourses] = useState([])

  const [spinner, setSpinner] = useState(false)
  const [enrolledSpinner, setEnrolledSpinner] = useState(false)

  useEffect(() => {
    loadMyCourses()
    loadAllEnrolledCourses()
  }, [])

  const { user, isUserLoading } = useAuth()
  const router = useRouter()
  useEffect(() => {
    if (!isUserLoading && !(Object.keys(user).length > 0)) router.replace('/login')
  }, [isUserLoading, user])

  const loadMyCourses = async () => {
    setSpinner(true)
    try {
      const res = await axios.get(GetMyCourseEnd, {
        headers: {
          'precise-mentorship': localStorage.getItem('precise-mentorship'),
        },
      })
      if (res.status === 200) {
        setMyCourses(res?.data?.data?.enrolled_courses)
        setSpinner(false)
      } else throw new Error(res?.data?.msg)
    } catch (error) {
      Toast('err', error.response?.data?.msg)
      setSpinner(false)
    }
  }

  const loadAllEnrolledCourses = async () => {
    setEnrolledSpinner(true)
    try {
      const res = await axios.get(OrderGetEnd, {
        headers: {
          'precise-mentorship': localStorage.getItem('precise-mentorship'),
        },
      })
      if (res.status === 200) {
        setEnrolledCourses(res?.data?.data?.data)
        setEnrolledSpinner(false)
      } else throw new Error(res?.data?.msg)
    } catch (error) {
      Toast('err', error.response?.data?.msg)
      setEnrolledSpinner(false)
    }
  }
  const [details, setDetails] = useState({})
  const [editOrderModal, setEditOrderModal] = useState(false)
  const [editData, setEditData] = useState({})

  const [show, setShow] = useState(false)

  const handleClose = () => {
    setShow(false)
    setDetails({})
  }

  useEffect(() => {
    details?._id && setShow(true)
  }, [details])

  const editOrder = (d) => {
    setEditOrderModal(true)
    setEditData(d)
  }

  const { data } = useQuery({
    queryFn: API.PAYMENT.GET_DISCOUNTS,
    queryKey: [
      API.PAYMENT.GET_DISCOUNTS.name,
      {
        type: 'student',
        advanced: true,
      },
    ],
  })

  const lockedCourses =
    data?.data?.map((lc) => ({
      ...(lc?.details?.course_id || {}),
      order_id: lc.short_id,
      payable_amount: lc.payable_amount,
    })) || []

  const [tab, setTab] = useState('courses')
  const tabs = [
    { id: 'courses', label: `আমার কোর্স (${myCourses?.length || 0})` },
    ...(enrolledCourses?.length > 0 ? [{ id: 'orders', label: `অর্ডার (${enrolledCourses.length})` }] : []),
    ...(lockedCourses?.length > 0 ? [{ id: 'locked', label: `Discount locked (${lockedCourses.length})` }] : []),
  ]
  const tabBtn = { height: '40px', padding: '0 16px', border: 'none', borderRadius: '999px', cursor: 'pointer', font: '600 15px Inter, LiPurno, sans-serif', background: 'transparent', color: '#5C5668' }
  const tabBtnOn = { ...tabBtn, background: '#221638', color: '#FFFFFF' }

  return (
    <StudentShell active='courses'>
      <header className='pm-tbar' style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '16px', marginBottom: '28px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: '0' }}>
          <h1 className='pm-pt' style={{ margin: '0', fontFamily: 'Inter, LiShamim, sans-serif', fontSize: '36px', lineHeight: '1.25', fontWeight: '800', letterSpacing: '-0.02em' }}>
            আমার কোর্স
          </h1>
          <p style={{ margin: '0', fontSize: '16px', color: '#5C5668' }}>যে কোর্সগুলোতে তুমি এনরোল করেছো</p>
        </div>
      </header>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {tabs.length > 1 && (
          <div className='pm-tabsx' role='tablist' style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', padding: '5px', borderRadius: '999px', background: '#FFFFFF', border: '1px solid #ECE8F1', alignSelf: 'flex-start' }}>
            {tabs.map((t) => (
              <button key={t.id} type='button' role='tab' aria-selected={tab === t.id} className={tab === t.id ? '' : 'pm-tabv2'} style={tab === t.id ? tabBtnOn : tabBtn} onClick={() => setTab(t.id)}>
                {t.label}
              </button>
            ))}
          </div>
        )}

        {tab === 'courses' &&
          (spinner ? (
            <PmSpinner />
          ) : myCourses?.length > 0 ? (
            <div className='pm-g3 pm-c3' style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '20px' }}>
              {myCourses.map((c) => (
                <StudentCourseCard key={c._id} course={c} />
              ))}
              <FindMore />
            </div>
          ) : (
            <EmptyCourses />
          ))}

        {tab === 'orders' && <MyOrders orders={enrolledCourses} loading={enrolledSpinner} onEdit={editOrder} />}

        {tab === 'locked' && (
          <div className='pmx-keep' style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(20rem, 1fr))', gridGap: '15px', width: '100%' }}>
            <LockedCourseBundle courses={lockedCourses} />
          </div>
        )}
      </div>

      <EditOrder show={editOrderModal} handleClose={() => setEditOrderModal(false)} data={editData} loadAllEnrolledCourses={loadAllEnrolledCourses} />

      <Modal centered show={show} onHide={handleClose} style={{ border: 'none' }} size='lg'>
        <Modal.Body style={{ border: 'none' }}>
          <h3 className='fw-bold mb-4'>Order Details</h3>
          <h4><strong>Course Name: </strong> {details?.details?.course?.title}</h4>
          <h4><strong>Course Id: </strong> {details?.details?.course_id}</h4>
          <h4><strong>Order Id: </strong> {details?._id}</h4>
          <h4><strong>Order Status: </strong> {details?.status}</h4>
          <h4><strong>Transaction Id: </strong> {details?.bkash_transaction_id}</h4>
          <h4><strong>Payment Provider: </strong> {details?.payment_provider}</h4>
          <h4><strong>Short Id: </strong> {details?.short_id}</h4>
          <h4><strong>Total Amount: </strong> {details?.total_amount}</h4>
          <h4><strong>Created At: </strong> {details?.createdAt?.slice(0, 10)}</h4>
          <h4><strong>Updated At: </strong> {details?.updatedAt?.slice(0, 10)}</h4>
        </Modal.Body>
        <Modal.Footer style={{ border: 'none' }}>
          <Button variant='danger' className='fw-bold' onClick={handleClose}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </StudentShell>
  )
}

const FindMore = () => (
  <A href='/courses' className='pm-chip' style={{ border: '1.5px dashed #E9E1F1', borderRadius: '28px', padding: '28px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', textAlign: 'center', textDecoration: 'none', color: '#221638', minHeight: '220px' }}>
    <span style={{ fontSize: '19px', fontWeight: '700' }}>আরও কোর্স খুঁজে নাও</span>
    <span style={{ fontSize: '14px', color: '#5C5668' }}>তোমার ব্যাচ আর লক্ষ্য অনুযায়ী</span>
  </A>
)

const EmptyCourses = () => (
  <div style={{ background: '#FFFFFF', border: '1px solid #ECE8F1', borderRadius: '28px', padding: '40px 28px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', textAlign: 'center' }}>
    <h2 style={{ margin: '0', fontSize: '21px', fontWeight: '700' }}>এখনো কোনো কোর্সে এনরোল করোনি</h2>
    <p style={{ margin: '0', color: '#5C5668' }}>তোমার ব্যাচ আর লক্ষ্য অনুযায়ী কোর্স খুঁজে নাও।</p>
    <A className='pm-bp' href='/courses' style={{ display: 'flex', alignItems: 'center', height: '48px', padding: '0 24px', borderRadius: '999px', background: '#C9281E', color: '#FFFFFF', fontWeight: '600', textDecoration: 'none' }}>
      সব কোর্স দেখো
    </A>
  </div>
)

export default MyCourses

const ORDER_STATUS = {
  confirmed: { text: 'Paid', color: '#16a34a' },
  pending: { text: 'Pending', color: '#b45309' },
  'to-pay': { text: 'Not paid', color: '#b45309' },
  rejected: { text: 'Rejected', color: '#dc2626' },
}

// The student's orders: course or package, add-ons (with delivery status for
// items the team sends by hand), total and payment status.
const MyOrders = ({ orders = [], loading, onEdit }) => {
  if (loading) return <PmSpinner />
  return (
    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '12px' }}>
      {orders.map((order) => {
        const status = ORDER_STATUS[order.status] || { text: order.status, color: '#5C5668' }
        const addons = [
          ...(order.details?.addons || []).map((a) => ({ key: `c-${a.course_id}`, title: a.title, note: '' })),
          ...(order.details?.items || []).map((i) => ({
            key: `i-${i.addon_id}`,
            title: i.title,
            note: i.course_id ? '' : order.status !== 'confirmed' ? '' : i.delivered ? 'পৌঁছে গেছে' : 'পাঠানো হবে',
          })),
        ]
        return (
          <li key={order._id} style={{ border: '1px solid #ECE8F1', borderRadius: '20px', padding: '18px 20px', background: '#FFFFFF' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
              <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {order.details?.parent_course_title && <span style={{ fontSize: '13px', color: '#5C5668' }}>{order.details.parent_course_title}</span>}
                <span style={{ fontWeight: 700, fontSize: '16px', color: '#221638' }}>{order.details?.course?.title || 'Course'}</span>
                <span style={{ fontSize: '13px', color: '#5C5668' }}>
                  #{order.short_id} · {order.createdAt?.slice(0, 10)}
                </span>
              </div>
              <div style={{ flex: '0 0 auto', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                <span style={{ fontWeight: 800, fontSize: '17px', color: '#221638' }}>৳{order.payable_amount ?? order.total_amount}</span>
                <span style={{ fontSize: '13px', fontWeight: 700, color: status.color, background: '#FAF8FC', borderRadius: '999px', padding: '2px 10px' }}>{status.text}</span>
              </div>
            </div>
            {addons.length > 0 && (
              <ul style={{ margin: '10px 0 0', paddingLeft: '18px', color: '#5C5668', fontSize: '14px' }}>
                {addons.map((a) => (
                  <li key={a.key}>
                    + {a.title}
                    {a.note && <span> — {a.note}</span>}
                  </li>
                ))}
              </ul>
            )}
          </li>
        )
      })}
    </ul>
  )
}
