import Link from 'next/link'
import { useState } from 'react'
import { useQuery } from 'react-query'
import AdminLayout from '@/components/admin/AdminLayout'
import { ADMIN_ICONS } from '@/components/pm/admin/adminIcons'
import { GET_DASHBOARD } from '@/api/adminDashboard'
import { useAuth } from '@/providers/AuthProvider'

// Admin dashboard (redesign "ADash" board). Numbers come from
// GET /admin_dashboard/stats (read-only).

const C = { ink: '#221638', muted: '#5C5668', faint: '#716B7D', line: '#ECE8F1', soft: '#F5F1F9', red: '#C9281E', bar: '#EC3C31', yellow: '#FBD34D' }
const card = { background: '#FFFFFF', border: `1px solid ${C.line}`, borderRadius: '24px', padding: '22px', boxSizing: 'border-box', minWidth: 0 }
const fmt = (n) => Number(n || 0).toLocaleString('en-IN')
const RANGES = [
  { d: 1, label: 'Today' },
  { d: 7, label: '7 days' },
  { d: 30, label: '30 days' },
]
const Icon = ({ name, bg, color }) => (
  <span aria-hidden='true' style={{ width: '44px', height: '44px', borderRadius: '14px', background: bg, color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }} dangerouslySetInnerHTML={{ __html: ADMIN_ICONS[name] || '' }} />
)
const Chip = ({ change }) => {
  if (change === null || change === undefined) return null
  const up = change >= 0
  return <span style={{ fontSize: '13px', fontWeight: 700, borderRadius: '999px', padding: '4px 10px', background: up ? '#E8F6EF' : '#FDECEA', color: up ? '#1E8E5A' : C.red }}>{`${up ? '+' : ''}${change}%`}</span>
}
const greeting = () => {
  const h = Number(new Date().toLocaleString('en-US', { hour: 'numeric', hour12: false, timeZone: 'Asia/Dhaka' }))
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}
const Skel = ({ h = 20, w = '60%' }) => <span style={{ display: 'block', height: h, width: w, borderRadius: '8px', background: C.soft }} />

function Kpi({ icon, bg, color, label, value, sub, change, loading }) {
  return (
    <div style={{ ...card, display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
        <Icon name={icon} bg={bg} color={color} />
        <Chip change={change} />
      </span>
      <span style={{ fontSize: '15px', color: C.muted }}>{label}</span>
      {loading ? <Skel h={34} /> : <span className='pma-kn' style={{ fontSize: '30px', fontWeight: 800, color: C.ink, letterSpacing: '-0.02em' }}>{value}</span>}
      <span style={{ fontSize: '13px', color: C.faint, lineHeight: 1.4 }}>{sub}</span>
    </div>
  )
}

function OrdersChart({ chart = [] }) {
  const max = Math.max(1, ...chart.map((d) => d.confirmed + d.pending))
  const last = chart.length - 1
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '190px', paddingTop: '10px' }} role='img' aria-label={`Orders per day, last ${chart.length} days`}>
      {chart.map((d, i) => {
        const total = d.confirmed + d.pending
        const h = (total / max) * 160
        return (
          <div key={d.date} title={`${d.date}: ${d.confirmed} confirmed, ${d.pending} pending`} style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
            <div style={{ width: '100%', maxWidth: '28px', height: `${Math.max(h, total ? 4 : 2)}px`, display: 'flex', flexDirection: 'column', borderRadius: '8px', overflow: 'hidden', background: total ? 'transparent' : C.line }}>
              {d.pending > 0 && <span style={{ flex: d.pending, background: C.yellow }} />}
              {d.confirmed > 0 && <span style={{ flex: d.confirmed, background: i === last ? '#C9281E' : C.bar }} />}
            </div>
            <span style={{ fontSize: '11px', color: i === last ? C.red : C.faint, fontWeight: i === last ? 700 : 400 }}>{Number(d.date.slice(8))}</span>
          </div>
        )
      })}
    </div>
  )
}

function AttentionRow({ icon, bg, color, title, sub, action, href }) {
  return (
    <Link href={href}>
      <a className='pma-mi' style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '10px', margin: '0 -10px', borderRadius: '14px', textDecoration: 'none', color: C.ink }}>
        <Icon name={icon} bg={bg} color={color} />
        <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '15px', fontWeight: 700 }}>{title}</span>
          <span style={{ fontSize: '13px', color: C.faint }}>{sub}</span>
        </span>
        <span style={{ fontSize: '14px', fontWeight: 700, color: C.red, whiteSpace: 'nowrap' }}>{action} ›</span>
      </a>
    </Link>
  )
}

export default function AdminDashboard() {
  const [days, setDays] = useState(7)
  const auth = useAuth()
  const q = useQuery(['admin-dashboard', days], GET_DASHBOARD, { keepPreviousData: true, staleTime: 60 * 1000 })
  const s = q.data?.data?.data // axios response -> { msg, data }
  const loading = !s
  const rangeText = days === 1 ? 'today' : `last ${days} days`
  const topMax = Math.max(1, ...(s?.top_courses || []).map((t) => t.amount))

  return (
    <AdminLayout redesigned>
      <div style={{ color: C.ink, fontFamily: 'Inter, LiPurno, sans-serif', maxWidth: '1180px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap', marginBottom: '24px' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '32px', fontWeight: 800, letterSpacing: '-0.02em' }}>Dashboard</h1>
            <p style={{ margin: '6px 0 0', fontSize: '15px', color: C.muted }}>
              {greeting()}
              {auth?.admin?.name ? `, ${auth.admin.name.split(' ')[0]}` : ''}. Here’s how things are going.
            </p>
          </div>
          <div role='group' aria-label='Time range' style={{ display: 'flex', gap: '4px', padding: '4px', background: '#FFFFFF', border: `1px solid ${C.line}`, borderRadius: '14px' }}>
            {RANGES.map((r) => (
              <button
                key={r.d}
                type='button'
                aria-pressed={days === r.d}
                onClick={() => setDays(r.d)}
                style={{ height: '36px', padding: '0 14px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: '14px', fontWeight: 700, background: days === r.d ? C.soft : 'transparent', color: days === r.d ? C.red : C.muted }}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {q.isError && <div style={{ ...card, marginBottom: '16px', color: C.red }}>Could not load the dashboard. Try again in a moment.</div>}

        <div className='pma-k4' style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: '16px', marginBottom: '16px' }}>
          <Kpi icon='Payment Requests' bg='#E8F6EF' color='#1E8E5A' label='Revenue' loading={loading} value={`৳${fmt(s?.revenue.value)}`} sub={`Confirmed · ${rangeText}`} change={s?.revenue.change} />
          <Kpi icon='Orders' bg='#FDECEA' color={C.red} label='Orders' loading={loading} value={fmt(s?.orders.value)} sub={s ? `${fmt(s.orders.confirmed)} confirmed · ${fmt(s.orders.pending)} pending · ${fmt(s.orders.rejected)} rejected` : ''} change={s?.orders.change} />
          <Kpi icon='Students' bg={C.soft} color={C.red} label='New students' loading={loading} value={fmt(s?.students.value)} sub={`Sign-ups ${days === 1 ? 'today' : `in the ${rangeText}`}`} change={s?.students.change} />
          <Kpi icon='Exams' bg='#FEF3C7' color='#B45309' label='Exam results' loading={loading} value={fmt(s?.exam_results.value)} sub={s ? `Submissions across ${fmt(s.exam_results.published_exams)} published exams` : ''} change={s?.exam_results.change} />
        </div>

        <div className='pma-a2' style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 350px', gap: '16px', alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0 }}>
            <div style={card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '19px', fontWeight: 800 }}>Orders per day</h2>
                  <span style={{ fontSize: '14px', color: C.faint }}>Last 14 days</span>
                </div>
                <span style={{ display: 'flex', gap: '14px', fontSize: '13px', color: C.muted }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: C.bar }} />
                    Confirmed
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: C.yellow }} />
                    Pending
                  </span>
                </span>
              </div>
              {loading ? <Skel h={190} w='100%' /> : <OrdersChart chart={s.chart} />}
            </div>

            <div style={card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '19px', fontWeight: 800 }}>Top selling courses</h2>
                  <span style={{ fontSize: '14px', color: C.faint }}>Confirmed orders, {rangeText}</span>
                </div>
                <Link href='/admin/courses'>
                  <a style={{ height: '36px', padding: '0 14px', borderRadius: '999px', background: C.soft, color: C.red, fontWeight: 700, fontSize: '14px', display: 'flex', alignItems: 'center', textDecoration: 'none', whiteSpace: 'nowrap' }}>All courses</a>
                </Link>
              </div>
              {loading ? (
                <Skel h={120} w='100%' />
              ) : s.top_courses.length === 0 ? (
                <span style={{ fontSize: '14px', color: C.faint }}>No confirmed orders {rangeText}.</span>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {s.top_courses.map((t) => (
                    <div key={t.course_id} style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      {t.thumbnail ? (
                        <img src={t.thumbnail} alt='' style={{ width: '64px', height: '36px', objectFit: 'cover', borderRadius: '8px', flexShrink: 0 }} />
                      ) : (
                        <span style={{ width: '64px', height: '36px', borderRadius: '8px', background: C.soft, flexShrink: 0 }} />
                      )}
                      <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <span style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', fontSize: '15px' }}>
                          <span style={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.title}</span>
                          <span style={{ fontWeight: 800, whiteSpace: 'nowrap' }}>৳{fmt(t.amount)}</span>
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ flex: 1, height: '6px', borderRadius: '3px', background: C.line, overflow: 'hidden' }}>
                            <span style={{ display: 'block', height: '100%', width: `${(t.amount / topMax) * 100}%`, background: C.bar, borderRadius: '3px' }} />
                          </span>
                          <span style={{ fontSize: '13px', color: C.faint, whiteSpace: 'nowrap' }}>{fmt(t.orders)} orders</span>
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className='pma-firstm' style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0 }}>
            <div style={card}>
              <h2 style={{ margin: '0 0 12px', fontSize: '19px', fontWeight: 800 }}>Needs attention</h2>
              {loading ? (
                <Skel h={150} w='100%' />
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <AttentionRow icon='Orders' bg='#FEF3C7' color='#B45309' title={`${fmt(s.attention.pending_orders)} orders to check`} sub='Waiting for confirmation' action='Review' href='/admin/orders' />
                  <AttentionRow icon='Payment Requests' bg={C.soft} color={C.red} title={`${fmt(s.attention.payment_requests)} payment requests`} sub={`৳${fmt(s.attention.payment_requests_amount)} to pay by bKash`} action='Pay' href='/admin/payment-requests' />
                  <AttentionRow icon='Exams' bg={C.soft} color={C.muted} title={`${fmt(s.attention.unplaced_exams)} exams not placed yet`} sub='No course or module yet' action='Open' href='/admin/exams' />
                </div>
              )}
            </div>
            <div style={card}>
              <h2 style={{ margin: '0 0 12px', fontSize: '19px', fontWeight: 800 }}>At a glance</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: '10px' }}>
                {[
                  [s?.glance.courses, 'Courses & bundles'],
                  [s?.glance.exams, 'Exams (not archived)'],
                  [s?.glance.promotions, 'Running promotions'],
                  [s?.glance.addons, s?.glance.addons === 1 ? 'Active add-on' : 'Active add-ons'],
                ].map(([v, l]) => (
                  <div key={l} style={{ border: `1px solid ${C.line}`, borderRadius: '16px', padding: '14px' }}>
                    {loading ? <Skel h={26} w='40%' /> : <span style={{ display: 'block', fontSize: '24px', fontWeight: 800 }}>{fmt(v)}</span>}
                    <span style={{ fontSize: '13px', color: C.faint }}>{l}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
