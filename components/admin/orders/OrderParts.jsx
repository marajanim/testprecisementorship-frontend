import { API } from '@/api'
import { Avatar, Btn, C, errMsg, I, Pill, Svg } from '@/components/pm/admin/kit'
import { format } from 'date-fns'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useMutation, useQueryClient } from 'react-query'
import { toast } from 'react-toastify'

// Pieces of the admin Orders page (redesign "AOrders" + "AMOrderView" boards).

export const STATUS = {
  pending: ['amber', 'Pending'],
  confirmed: ['green', 'Confirmed'],
  rejected: ['red', 'Rejected'],
  'to-pay': ['grey', 'Not paid'],
}
export const statusPill = (s) => {
  const [tone, label] = STATUS[s] || ['grey', s || '—']
  return <Pill tone={tone}>● {label}</Pill>
}

const PROVIDER = {
  bkash: { label: 'bKash', bg: '#FDE7F1', fg: '#B5195B' },
  nagad: { label: 'Nagad', bg: '#FFF0E0', fg: '#B4530A' },
  rocket: { label: 'Rocket', bg: '#F1EAFB', fg: '#6B3FB5' },
}
export const ProviderPill = ({ provider }) => {
  if (!provider) return <span style={{ fontSize: '13px', color: C.faint }}>—</span>
  const p = PROVIDER[String(provider).toLowerCase()] || { label: provider, bg: C.soft, fg: C.muted }
  return <span style={{ display: 'inline-block', padding: '2px 10px', borderRadius: '999px', background: p.bg, color: p.fg, fontSize: '12px', fontWeight: 700, whiteSpace: 'nowrap' }}>{p.label}</span>
}

export const money = (n) => (n == null || n === '' || Number.isNaN(Number(n)) ? null : `৳${Number(n).toLocaleString('en-US')}`)
export const orderAmount = (o) => o?.payable_amount ?? o?.total_amount ?? o?.details?.main_amount
export const trxId = (o) => o?.transaction_id || o?.bkash_transaction_id || ''
export const orderDate = (o) => (o?.createdAt ? format(new Date(o.createdAt), 'dd-MM-yyyy') : '—')
export const courseTitle = (o) => o?.details?.course?.title || 'Course removed'
export const studentName = (o) => o?.student_id?.name || 'Unknown student'
const shortId = (id = '') => (id.length > 10 ? `${id.slice(0, 4)}…${id.slice(-4)}` : id)

/** "Filter by course" pill that opens a searchable list. */
export function CourseFilter({ courses, value, onChange }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])
  const selected = courses.find((c) => c._id === value)
  const list = useMemo(() => {
    const t = q.trim().toLowerCase()
    return (t ? courses.filter((c) => (c.title || '').toLowerCase().includes(t)) : courses).slice(0, 80)
  }, [courses, q])
  const pick = (id) => {
    onChange(id)
    setOpen(false)
    setQ('')
  }
  return (
    <div ref={ref} style={{ position: 'relative', minWidth: 0 }}>
      <button
        type='button'
        aria-haspopup='listbox'
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        style={{ height: '44px', maxWidth: '100%', display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '0 16px', borderRadius: '999px', border: `1px solid ${selected ? C.red : C.line}`, background: selected ? '#FDECEA' : '#FFFFFF', color: selected ? C.red : C.ink, font: '600 14px Inter, sans-serif', cursor: 'pointer' }}
      >
        <Svg svg='<svg width="16" height="16" viewBox="0 0 24 24"><path d="M4 5h16l-6 7.5V19l-4-2v-4.5L4 5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>' />
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '260px' }}>{selected ? selected.title : 'Filter by course'}</span>
        <Svg svg={I.down} />
      </button>
      {open && (
        <div role='listbox' style={{ position: 'absolute', zIndex: 40, top: '50px', left: 0, width: 'min(380px, 86vw)', background: '#FFFFFF', border: `1px solid ${C.line}`, borderRadius: '16px', boxShadow: '0 16px 40px rgba(34,22,56,0.14)', padding: '8px' }}>
          <input autoFocus aria-label='Search courses' value={q} onChange={(e) => setQ(e.target.value)} placeholder='Search courses' style={{ width: '100%', height: '40px', boxSizing: 'border-box', borderRadius: '12px', border: `1px solid ${C.line}`, padding: '0 12px', font: '500 14px Inter, sans-serif', color: C.ink, outline: 'none', marginBottom: '6px' }} />
          <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
            {value && (
              <button type='button' role='option' aria-selected={false} onClick={() => pick(null)} style={optStyle(false, true)}>
                All courses
              </button>
            )}
            {list.map((c) => (
              <button key={c._id} type='button' role='option' aria-selected={c._id === value} onClick={() => pick(c._id)} style={optStyle(c._id === value)}>
                {c.title}
              </button>
            ))}
            {!list.length && <div style={{ padding: '10px 12px', color: C.faint, fontSize: '14px' }}>No course matches.</div>}
          </div>
        </div>
      )}
    </div>
  )
}
const optStyle = (on, muted) => ({ display: 'block', width: '100%', textAlign: 'left', padding: '9px 12px', borderRadius: '10px', border: 'none', background: on ? '#FDECEA' : 'transparent', color: on ? C.red : muted ? C.muted : C.ink, font: `${on ? 700 : 500} 14px Inter, sans-serif`, cursor: 'pointer', lineHeight: 1.35 })

/** Page numbers: 1 2 3 4 5 … N, with arrows. */
export function Pager({ page, total, onPage }) {
  if (!total || total < 2) return null
  const nums = new Set([1, total, page - 1, page, page + 1])
  if (page <= 3) [2, 3, 4, 5].forEach((n) => nums.add(n))
  if (page >= total - 2) [total - 4, total - 3, total - 2, total - 1].forEach((n) => nums.add(n))
  const list = [...nums].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b)
  const btn = (on) => ({ minWidth: '36px', height: '36px', padding: '0 8px', borderRadius: '12px', border: on ? 'none' : `1px solid ${C.line}`, background: on ? C.ink : '#FFFFFF', color: on ? '#FFFFFF' : C.ink, font: '700 14px Inter, sans-serif', cursor: 'pointer' })
  return (
    <nav aria-label='Pages' style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
      <button type='button' aria-label='Previous page' disabled={page <= 1} onClick={() => onPage(page - 1)} style={{ ...btn(false), opacity: page <= 1 ? 0.4 : 1 }}>
        ‹
      </button>
      {list.map((n, i) => (
        <span key={n} style={{ display: 'contents' }}>
          {i > 0 && n - list[i - 1] > 1 && <span style={{ color: C.faint, padding: '0 2px' }}>…</span>}
          <button type='button' aria-current={n === page ? 'page' : undefined} onClick={() => onPage(n)} style={btn(n === page)}>
            {n}
          </button>
        </span>
      ))}
      <button type='button' aria-label='Next page' disabled={page >= total} onClick={() => onPage(page + 1)} style={{ ...btn(false), opacity: page >= total ? 0.4 : 1 }}>
        ›
      </button>
    </nav>
  )
}

/** Order details pop-up (redesign "AMOrderView"). */
export function OrderDialog({ order, onClose, onConfirm, onReject }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])
  const o = order
  const amount = money(orderAmount(o))
  const full = money(o.total_amount)
  const rows = [
    ['Course', courseTitle(o)],
    o.details?.parent_course_title && ['Package of', o.details.parent_course_title],
    ['Amount', amount ? `${amount}${full && full !== amount ? ` (full price ${full})` : ''}` : '—'],
    o.promo_code && ['Promo code', String(o.promo_code)],
    ['Paid with', <ProviderPill provider={o.payment_provider} />],
    ['Sent from', o.phone || '—'],
    ['Transaction ID', trxId(o) || '—'],
    ['Date', orderDate(o)],
    ['Order ID', <span title={o._id}>{shortId(o._id)}</span>],
  ].filter(Boolean)
  const provider = (PROVIDER[String(o.payment_provider || '').toLowerCase()] || {}).label
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1050, background: 'rgba(15,23,42,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role='dialog' aria-modal='true' aria-labelledby='pmo-title' style={{ width: '100%', maxWidth: '520px', maxHeight: '92vh', display: 'flex', flexDirection: 'column', background: '#FFFFFF', borderRadius: '24px', boxShadow: '0 24px 60px rgba(15,23,42,0.28)', fontFamily: 'Inter, LiPurno, sans-serif', color: C.ink, overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '22px 22px 14px' }}>
          <span aria-hidden='true' style={{ width: '40px', height: '40px', borderRadius: '12px', background: '#FDECEA', color: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }} dangerouslySetInnerHTML={{ __html: I.file }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 id='pmo-title' style={{ margin: 0, fontSize: '20px', fontWeight: 800 }}>
              Order details
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px', fontSize: '13px', color: C.muted, flexWrap: 'wrap' }}>
              {statusPill(o.status)} Placed {orderDate(o)}
            </div>
          </div>
          <button type='button' aria-label='Close' onClick={onClose} style={{ width: '36px', height: '36px', borderRadius: '50%', border: 'none', background: 'transparent', color: C.muted, fontSize: '22px', cursor: 'pointer', lineHeight: 1 }}>
            ×
          </button>
        </div>
        <div style={{ padding: '0 22px 18px', overflowY: 'auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', border: `1px solid ${C.line}`, borderRadius: '16px', marginBottom: '12px' }}>
            <Avatar name={studentName(o)} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '15px', fontWeight: 700, overflowWrap: 'anywhere' }}>{studentName(o)}</div>
              <div style={{ fontSize: '13px', color: C.muted, overflowWrap: 'anywhere' }}>{[o.student_id?.email, o.student_id?.phone].filter(Boolean).join(' · ') || '—'}</div>
            </div>
          </div>
          <div style={{ border: `1px solid ${C.line}`, borderRadius: '16px', fontSize: '14px' }}>
            {rows.map(([k, v], i) => (
              <div key={k} style={{ display: 'flex', gap: '12px', padding: '10px 14px', borderTop: i ? `1px solid ${C.line}` : 'none' }}>
                <span style={{ width: '112px', flexShrink: 0, color: C.faint }}>{k}</span>
                <span style={{ fontWeight: 700, minWidth: 0, overflowWrap: 'anywhere' }}>{v}</span>
              </div>
            ))}
          </div>
          <OrderExtras order={o} />
          {o.status === 'pending' && (
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '12px', padding: '10px 14px', borderRadius: '14px', background: C.soft, color: C.muted, fontSize: '13px' }}>
              <Svg svg={I.warn} style={{ transform: 'scale(.8)' }} />
              Check the transaction ID in {provider || 'the payment app'} before you confirm.
            </div>
          )}
        </div>
        {(o.status === 'pending' || o.status === 'confirmed' || o.status === 'rejected') && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', padding: '14px 22px', borderTop: `1px solid ${C.line}` }}>
            {o.status !== 'rejected' && (
              <Btn variant='danger' onClick={() => onReject(o)}>
                Reject
              </Btn>
            )}
            {o.status !== 'confirmed' && (
              <Btn variant='primary' onClick={() => onConfirm(o)}>
                Confirm order
              </Btn>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

// Package + add-ons of an order (same behaviour as the old pop-up: hand-delivered
// add-ons can be marked delivered; course add-ons are given on confirm).
function OrderExtras({ order }) {
  const queryClient = useQueryClient()
  const { mutateAsync: setDelivered, isLoading } = useMutation(API.ORDERS.SET_ITEM_DELIVERED)
  const [items, setItems] = useState(order.details?.items || [])
  useEffect(() => setItems(order.details?.items || []), [order])
  const addons = order.details?.addons || []
  if (!addons.length && !items.length) return null
  const toggle = async (item) => {
    try {
      await setDelivered({ id: order._id, addon_id: item.addon_id, delivered: !item.delivered })
      setItems((list) => list.map((i) => (i.addon_id === item.addon_id ? { ...i, delivered: !i.delivered } : i)))
      await queryClient.invalidateQueries(API.ORDERS.GET_ORDERS_BY_ADMIN.name)
    } catch (err) {
      toast.error(errMsg(err))
    }
  }
  const line = { display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px' }
  return (
    <div style={{ marginTop: '12px' }}>
      <div style={{ fontSize: '13px', fontWeight: 700, color: C.muted, margin: '0 0 6px 2px' }}>Add-ons</div>
      <div style={{ border: `1px solid ${C.line}`, borderRadius: '16px', fontSize: '14px' }}>
        {addons.map((a, i) => (
          <div key={'a' + i} style={{ ...line, borderTop: i ? `1px solid ${C.line}` : 'none' }}>
            <span style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
              {a.title} <span style={{ color: C.faint }}>· {money(a.price)}</span>
            </span>
            <Pill tone={a.assigned ? 'green' : 'grey'}>{a.assigned ? 'Course given' : 'Course on confirm'}</Pill>
          </div>
        ))}
        {items.map((item, i) => (
          <div key={item.addon_id} style={{ ...line, borderTop: addons.length || i ? `1px solid ${C.line}` : 'none' }}>
            <span style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
              {item.title} <span style={{ color: C.faint }}>· {money(item.price)}</span>
            </span>
            {item.course_id ? (
              <Pill tone={item.assigned ? 'green' : 'grey'}>{item.assigned ? 'Course given' : 'Course on confirm'}</Pill>
            ) : (
              <Btn small variant={item.delivered ? 'soft' : 'secondary'} disabled={isLoading} onClick={() => toggle(item)}>
                {item.delivered ? 'Delivered ✓' : 'Mark delivered'}
              </Btn>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
