import { API } from '@/api'
import AdminLayout from '@/components/admin/AdminLayout'
import { CourseFilter, courseTitle, OrderDialog, orderAmount, orderDate, Pager, ProviderPill, money, statusPill, studentName, trxId } from '@/components/admin/orders/OrderParts'
import { Avatar, Btn, C, ConfirmDialog, errMsg, I, KebabMenu, Panel, Svg, TabBar } from '@/components/pm/admin/kit'
import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import { toast } from 'react-toastify'

// Admin: Orders (redesign "AOrders" board). Same data and actions as before:
// /order/get_by_admin (10 per page, server-side search, course and status
// filters) and /order/edit_by_admin to confirm (gives the course and its course
// add-ons) or reject (takes them away). View opens the order details pop-up.

const TABS = [
  { label: 'All', value: '' },
  { label: 'Pending', value: 'pending' },
  { label: 'Confirmed', value: 'confirmed' },
  { label: 'Rejected', value: 'rejected' },
]
const COLS = 'minmax(0,1.35fr) minmax(0,1.4fr) minmax(0,1.05fr) 92px 112px 236px'

export default function Orders() {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState('')
  const [course, setCourse] = useState(null)
  const [search, setSearch] = useState('')
  const [term, setTerm] = useState('')
  const [viewing, setViewing] = useState(null)
  const [asking, setAsking] = useState(null) // { order, to: 'confirmed' | 'rejected' }
  useEffect(() => {
    const t = setTimeout(() => {
      const next = search.trim()
      setTerm((cur) => {
        if (cur !== next) setPage(1)
        return next
      })
    }, 350)
    return () => clearTimeout(t)
  }, [search])

  const params = { page, ...(term ? { filter: term } : {}), ...(status ? { status } : {}), ...(course ? { course_id: course } : {}) }
  const ordersQuery = useQuery([API.ORDERS.GET_ORDERS_BY_ADMIN.name, params], API.ORDERS.GET_ORDERS_BY_ADMIN, { keepPreviousData: true })
  const coursesQuery = useQuery([API.COURSES.GET_COURSES.name, {}], API.COURSES.GET_COURSES, { staleTime: 30 * 60 * 1000 })
  const { mutateAsync: updateOrder, isLoading: saving } = useMutation(API.ORDERS.UPDATE_ORDER_BY_ADMIN)

  const box = ordersQuery.data?.data?.data
  const rows = useMemo(() => box?.data || [], [box])
  const totalPages = box?.total_page || 0
  const courses = useMemo(() => (coursesQuery.data?.data || []).map((c) => ({ _id: c._id, title: c.title })), [coursesQuery.data])

  const ask = (order, to) => setAsking({ order, to })
  const decide = async () => {
    const { order, to } = asking
    try {
      await updateOrder({ id: order._id, status: to })
      toast.success(to === 'confirmed' ? 'Order confirmed. The student has the course.' : 'Order rejected.')
      setAsking(null)
      setViewing(null)
      await queryClient.invalidateQueries(API.ORDERS.GET_ORDERS_BY_ADMIN.name)
    } catch (err) {
      toast.error(errMsg(err))
    }
  }
  const changeTab = (v) => {
    setStatus(v)
    setPage(1)
  }

  return (
    <AdminLayout redesigned>
      <div style={{ color: C.ink, fontFamily: 'Inter, LiPurno, sans-serif' }}>
        <div style={{ marginBottom: '18px' }}>
          <h1 style={{ margin: 0, fontSize: '32px', fontWeight: 800, letterSpacing: '-0.02em' }}>Orders</h1>
          <p style={{ margin: '6px 0 0', fontSize: '15px', color: C.muted }}>Course purchases waiting for a payment check. Confirm gives the student the course; reject takes it away.</p>
        </div>

        <TabBar label='Order status' current={status} onChange={changeTab} tabs={TABS.map((t) => ({ ...t, count: t.value === status && box ? box.total_documents : undefined }))} />

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '14px' }}>
          <label style={{ flex: '1 1 300px', maxWidth: '420px', height: '44px', display: 'flex', alignItems: 'center', gap: '10px', padding: '0 16px', borderRadius: '999px', border: `1px solid ${C.line}`, background: '#FFFFFF', color: C.faint, boxSizing: 'border-box' }}>
            <Svg svg={I.search} />
            <input aria-label='Search orders' value={search} onChange={(e) => setSearch(e.target.value)} placeholder='Search by name, email, phone or transaction ID' style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent', font: '500 15px Inter, sans-serif', color: C.ink, boxShadow: 'none' }} />
          </label>
          <CourseFilter
            courses={courses}
            value={course}
            onChange={(id) => {
              setCourse(id)
              setPage(1)
            }}
          />
        </div>

        <Panel>
          <div className='pmc-head pmo-head' style={{ display: 'grid', gridTemplateColumns: COLS, gap: '14px', padding: '14px 18px', borderBottom: `1px solid ${C.line}`, fontSize: '13px', fontWeight: 600, color: C.muted }}>
            <span>Student</span>
            <span>Course</span>
            <span>Payment</span>
            <span>Date</span>
            <span>Status</span>
            <span />
          </div>
          {ordersQuery.isLoading && <div style={{ padding: '28px 18px', color: C.faint }}>Loading orders…</div>}
          {ordersQuery.isError && <div style={{ padding: '28px 18px', color: C.red }}>Could not load orders. {errMsg(ordersQuery.error)}</div>}
          {ordersQuery.isSuccess && !rows.length && <div style={{ padding: '28px 18px', color: C.faint }}>{term || status || course ? 'No orders match these filters.' : 'No orders yet.'}</div>}
          {rows.map((o, i) => {
            const amount = money(orderAmount(o))
            const trx = trxId(o)
            return (
              <div
                key={o._id}
                className='pmc-row pmo-row'
                onClick={(ev) => !ev.target.closest('button, a, [role="menu"]') && setViewing(o)}
                style={{ display: 'grid', gridTemplateColumns: COLS, gap: '14px', alignItems: 'center', padding: '14px 18px', borderBottom: i === rows.length - 1 ? 'none' : `1px solid ${C.line}`, cursor: 'pointer', opacity: ordersQuery.isFetching && ordersQuery.isPreviousData ? 0.6 : 1 }}
              >
                <span className='pmo-who' style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                  <Avatar name={studentName(o)} />
                  <span style={{ minWidth: 0 }}>
                    <span style={{ display: 'block', fontSize: '15px', fontWeight: 700, overflowWrap: 'anywhere' }}>{studentName(o)}</span>
                    <span title={o.student_id?.email} style={{ display: 'block', fontSize: '13px', color: C.muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{o.student_id?.email || '—'}</span>
                    {o.student_id?.phone && <span style={{ display: 'block', fontSize: '13px', color: C.faint }}>{o.student_id.phone}</span>}
                  </span>
                </span>
                <span className='pmo-course' style={{ fontSize: '14px', fontWeight: 600, minWidth: 0, overflowWrap: 'anywhere' }}>
                  {courseTitle(o)}
                  {o.details?.parent_course_title && <span style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: C.faint }}>Package of {o.details.parent_course_title}</span>}
                </span>
                <span style={{ fontSize: '13px', color: C.muted, minWidth: 0 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <ProviderPill provider={o.payment_provider} />
                    {amount && <b style={{ color: C.ink }}>{amount}</b>}
                  </span>
                  {o.phone && <span style={{ display: 'block', marginTop: '4px' }}>From {o.phone}</span>}
                  {trx && (
                    <span title={trx} style={{ display: 'block', color: C.faint, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      Trx {trx}
                    </span>
                  )}
                </span>
                <span style={{ fontSize: '14px', whiteSpace: 'nowrap' }}>{orderDate(o)}</span>
                <span>{statusPill(o.status)}</span>
                <span className='pmo-act' style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '6px' }}>
                  {o.status === 'pending' ? (
                    <>
                      <Btn small variant='soft' style={{ background: C.greenBg, color: C.green }} onClick={() => ask(o, 'confirmed')}>
                        Confirm
                      </Btn>
                      <Btn small variant='danger' onClick={() => ask(o, 'rejected')}>
                        Reject
                      </Btn>
                    </>
                  ) : (
                    <>
                      <Btn small onClick={() => setViewing(o)}>
                        View
                      </Btn>
                      {o.status === 'confirmed' && (
                        <Btn small variant='danger' onClick={() => ask(o, 'rejected')}>
                          Reject
                        </Btn>
                      )}
                    </>
                  )}
                  <KebabMenu
                    label={`More actions for ${studentName(o)}'s order`}
                    items={[
                      { label: 'View order', icon: I.eye, onClick: () => setViewing(o) },
                      o.status !== 'confirmed' && o.status !== 'to-pay' && { label: 'Confirm', icon: I.check, onClick: () => ask(o, 'confirmed') },
                      o.status !== 'rejected' && o.status !== 'to-pay' && 'sep',
                      o.status !== 'rejected' && o.status !== 'to-pay' && { label: 'Reject', icon: I.trash, danger: true, onClick: () => ask(o, 'rejected') },
                    ]}
                  />
                </span>
              </div>
            )
          })}
        </Panel>

        {totalPages > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginTop: '14px' }}>
            <span style={{ fontSize: '14px', color: C.muted }}>
              Page {page} of {totalPages.toLocaleString('en-US')}
              {box?.total_documents != null ? ` · ${box.total_documents.toLocaleString('en-US')} ${box.total_documents === 1 ? 'order' : 'orders'}` : ''}
            </span>
            <Pager
              page={page}
              total={totalPages}
              onPage={(n) => {
                setPage(n)
                if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            />
          </div>
        )}
      </div>

      {viewing && <OrderDialog order={viewing} onClose={() => setViewing(null)} onConfirm={(o) => ask(o, 'confirmed')} onReject={(o) => ask(o, 'rejected')} />}
      {asking && (
        <ConfirmDialog
          title={asking.to === 'confirmed' ? 'Confirm this order?' : 'Reject this order?'}
          text={
            asking.to === 'confirmed'
              ? `${studentName(asking.order)} gets the course (and any course add-ons) right away. Only confirm after you've found the payment.`
              : asking.order.status === 'confirmed'
              ? `${studentName(asking.order)} loses the course (and its course add-ons). Use this when the payment turned out not to be real.`
              : `${studentName(asking.order)} will not get the course. Use this when no matching payment arrived.`
          }
          rows={[
            ['Course', courseTitle(asking.order)],
            ['Amount', [money(orderAmount(asking.order)), asking.order.payment_provider].filter(Boolean).join(' · ') || '—'],
            trxId(asking.order) && ['Trx ID', trxId(asking.order)],
          ].filter(Boolean)}
          confirmLabel={asking.to === 'confirmed' ? 'Confirm order' : 'Reject order'}
          danger={asking.to !== 'confirmed'}
          busy={saving}
          onCancel={() => setAsking(null)}
          onConfirm={decide}
        />
      )}
    </AdminLayout>
  )
}
