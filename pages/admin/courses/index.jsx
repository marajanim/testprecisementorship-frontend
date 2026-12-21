import { API } from '@/api'
import AdminLayout from '@/components/admin/AdminLayout'
import AssignByEmails from '@/components/admin/modals/AssignByEmails'
import RevokeByEmails from '@/components/admin/modals/RevokeByEmails'
import { ADMIN_ICONS } from '@/components/pm/admin/adminIcons'
import { deleteConfirmation } from '@/lib/sweetAlert'
import Toast from '@/utils/Toast'
import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useMutation, useQuery } from 'react-query'
import { toast } from 'react-toastify'

// Admin: Courses (redesign "ACourses" board). Same data and actions as before:
// search + batch filters go to /course/get, Type / Visibility filter the
// result here, 20 rows per page. Add / Edit open the course form page
// (/admin/courses/new, /admin/courses/[id]); Assign / Revoke are the existing
// pop-ups (redesigned separately).

const C = { ink: '#221638', muted: '#5C5668', faint: '#716B7D', line: '#ECE8F1', soft: '#F5F1F9', red: '#C9281E' }
const PER_PAGE = 20
const TYPE_BADGE = {
  bundle: { label: 'Bundle', bg: '#FDECEA', color: C.red },
  course: { label: 'Course', bg: '#EEF0F4', color: '#3F4656' },
  membership: { label: 'Membership', bg: '#FEF3C7', color: '#92400E' },
}
const badgeFor = (type) => TYPE_BADGE[type] || { label: type ? type[0].toUpperCase() + type.slice(1) : 'Course', bg: '#EEF0F4', color: '#3F4656' }
const shortId = (id = '') => (id.length > 10 ? `${id.slice(0, 4)}...${id.slice(-4)}` : id)
const isHidden = (c) => c?.hide === true || c?.hide === 'true'
const isFree = (c) => !Number(c?.price)

const Svg = ({ svg }) => <span aria-hidden='true' style={{ display: 'flex', flexShrink: 0 }} dangerouslySetInnerHTML={{ __html: svg }} />
const I = {
  search: '<svg width="18" height="18" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M20 20l-3.5-3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  filter: '<svg width="16" height="16" viewBox="0 0 24 24"><path d="M4 5h16l-6 7.5V19l-4-2v-4.5L4 5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  caret: '<svg width="14" height="14" viewBox="0 0 24 24"><path d="M19 9l-7 6-7-6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  check: '<svg width="14" height="14" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="#221638" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  dots: '<svg width="18" height="18" viewBox="0 0 24 24"><circle cx="12" cy="5" r="1.7" fill="currentColor"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/><circle cx="12" cy="19" r="1.7" fill="currentColor"/></svg>',
  edit: '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  copy: '<svg width="18" height="18" viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M16 8V6.5A2.5 2.5 0 0013.5 4h-7A2.5 2.5 0 004 6.5v7A2.5 2.5 0 006.5 16H8" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
  mail: '<svg width="18" height="18" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M4 7l8 6 8-6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  revoke: '<svg width="18" height="18" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="currentColor" opacity=".75"/><path d="M9 9l6 6M15 9l-6 6" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>',
  trash: '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M12 3l10 18H2L12 3z" fill="currentColor" opacity=".85"/><path d="M12 10v5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="18" r="1.1" fill="#fff"/></svg>',
  plus: '<svg width="16" height="16" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
}

function useOutside(open, close) {
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && close()
    const onKey = (e) => e.key === 'Escape' && close()
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, close])
  return ref
}

function SelectMenu({ label, value, options, onChange }) {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const ref = useOutside(open, close)
  const current = options.find((o) => o.value === value)
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button type='button' aria-haspopup='listbox' aria-expanded={open} onClick={() => setOpen(!open)} style={{ height: '44px', padding: '0 14px', borderRadius: '999px', border: `1px solid ${C.line}`, background: value ? C.soft : '#FFFFFF', color: C.ink, display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', font: '700 15px Inter, sans-serif', whiteSpace: 'nowrap' }}>
        <Svg svg={I.filter} />
        {value ? `${label}: ${current?.label}` : label}
        <Svg svg={I.caret} />
      </button>
      {open && (
        <div role='listbox' aria-label={label} style={{ position: 'absolute', top: '50px', left: 0, zIndex: 30, minWidth: '180px', background: '#FFFFFF', border: `1px solid ${C.line}`, borderRadius: '16px', padding: '6px', boxShadow: '0 18px 40px rgba(34,22,56,0.14)' }}>
          {[{ value: '', label: 'All' }, ...options].map((o) => (
            <button
              key={o.value || 'all'}
              type='button'
              role='option'
              aria-selected={value === o.value}
              className='pma-mi'
              onClick={() => {
                onChange(o.value)
                setOpen(false)
              }}
              style={{ display: 'flex', width: '100%', height: '38px', alignItems: 'center', padding: '0 12px', borderRadius: '10px', border: 'none', background: value === o.value ? C.soft : 'transparent', color: value === o.value ? C.red : C.ink, font: '600 14px Inter, sans-serif', cursor: 'pointer', textAlign: 'left' }}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

const menuItem = { display: 'flex', alignItems: 'center', gap: '12px', width: '100%', height: '40px', padding: '0 12px', borderRadius: '10px', border: 'none', background: 'transparent', color: C.ink, font: '600 14px Inter, sans-serif', cursor: 'pointer', textAlign: 'left', textDecoration: 'none', whiteSpace: 'nowrap' }
const Sep = () => <span aria-hidden='true' style={{ display: 'block', height: '1px', background: C.line, margin: '4px 6px' }} />

// The menu stays mounted (only hidden) so the pop-ups it opens, which keep
// their own open state, are not unmounted when the menu closes.
function RowMenu({ course, onDuplicate, onDelete }) {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const ref = useOutside(open, close)
  const pick = (fn) => () => {
    setOpen(false)
    fn?.()
  }
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button type='button' aria-label={`More actions for ${course.title}`} aria-haspopup='menu' aria-expanded={open} onClick={() => setOpen(!open)} style={{ width: '36px', height: '36px', borderRadius: '10px', border: 'none', background: open ? '#FDECEA' : 'transparent', color: open ? C.red : C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
        <Svg svg={I.dots} />
      </button>
      <div role='menu' style={{ display: open ? 'block' : 'none', position: 'absolute', right: 0, top: '42px', zIndex: 30, width: '212px', background: '#FFFFFF', border: `1px solid ${C.line}`, borderRadius: '16px', padding: '6px', boxShadow: '0 18px 40px rgba(34,22,56,0.14)' }}>
        <Link href={`/admin/courses/${course._id}`}>
          <a role='menuitem' className='pma-mi' style={menuItem}>
            <Svg svg={I.edit} />
            Edit
          </a>
        </Link>
        <Link href={`/admin/courses/manage/${course._id}`}>
          <a role='menuitem' className='pma-mi' style={menuItem}>
            <Svg svg={ADMIN_ICONS.Courses} />
            Manage content
          </a>
        </Link>
        <button type='button' role='menuitem' className='pma-mi' style={menuItem} onClick={pick(() => onDuplicate(course._id))}>
          <Svg svg={I.copy} />
          Duplicate
        </button>
        <Sep />
        <AssignByEmails data={course}>
          <button type='button' role='menuitem' className='pma-mi' style={menuItem} onMouseUp={close}>
            <Svg svg={I.mail} />
            Assign by emails
          </button>
        </AssignByEmails>
        <RevokeByEmails data={course}>
          <button type='button' role='menuitem' className='pma-mi' style={menuItem} onMouseUp={close}>
            <Svg svg={I.revoke} />
            Revoke by emails
          </button>
        </RevokeByEmails>
        <Sep />
        <button type='button' role='menuitem' className='pma-mi' style={{ ...menuItem, color: C.red }} onClick={pick(() => onDelete(course._id))}>
          <Svg svg={I.trash} />
          Delete
        </button>
      </div>
    </div>
  )
}

function Pager({ page, pages, setPage }) {
  if (pages <= 1) return null
  const nums = []
  for (let p = 1; p <= pages; p++) if (p === 1 || p === pages || Math.abs(p - page) <= 2) nums.push(p)
  const btn = (active) => ({ minWidth: '40px', height: '40px', padding: '0 6px', borderRadius: '12px', border: `1px solid ${active ? C.ink : C.line}`, background: active ? C.ink : '#FFFFFF', color: active ? '#FFFFFF' : C.ink, font: '700 14px Inter, sans-serif', cursor: 'pointer' })
  return (
    <nav aria-label='Pages' style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
      <button type='button' aria-label='Previous page' disabled={page === 1} onClick={() => setPage(page - 1)} style={{ ...btn(false), opacity: page === 1 ? 0.45 : 1 }}>
        ‹
      </button>
      {nums.map((p, i) => (
        <span key={p} style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          {i > 0 && p - nums[i - 1] > 1 && <span style={{ color: C.faint }}>…</span>}
          <button type='button' aria-current={p === page ? 'page' : undefined} onClick={() => setPage(p)} style={btn(p === page)}>
            {p}
          </button>
        </span>
      ))}
      <button type='button' aria-label='Next page' disabled={page === pages} onClick={() => setPage(page + 1)} style={{ ...btn(false), opacity: page === pages ? 0.45 : 1 }}>
        ›
      </button>
    </nav>
  )
}

const COLS = 'minmax(0,2.2fr) minmax(0,1.5fr) 100px 110px 120px'

export default function Courses() {
  const [input, setInput] = useState('')
  const [search, setSearch] = useState('')
  const [filterKey, setFilterKey] = useState([])
  const [type, setType] = useState('')
  const [visibility, setVisibility] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    const t = setTimeout(() => setSearch(input.trim()), 300)
    return () => clearTimeout(t)
  }, [input])
  useEffect(() => setPage(1), [search, filterKey, type, visibility])

  const {
    data: coursesData,
    status,
    refetch,
  } = useQuery({
    queryKey: [API.COURSES.GET_COURSES.name, { ...(search ? { title: search } : {}), ...(filterKey.length > 0 ? { filter: filterKey } : {}), admin: true }],
    queryFn: API.COURSES.GET_COURSES,
    retry: false,
    keepPreviousData: true,
    onError: (error) => Toast('err', error?.response?.data?.msg || 'Try again later!'),
  })
  const { data: allTagsData } = useQuery({
    queryKey: [API.COURSES.GET_COURSE_TAGS.name],
    queryFn: API.COURSES.GET_COURSE_TAGS,
    retry: false,
  })
  const allTags = allTagsData?.data?.data ? JSON.parse(allTagsData.data.data) : []

  const { mutateAsync: duplicateCourse } = useMutation(API.COURSES.DUPLICATE_COURSE)
  const { mutateAsync: deleteCourse } = useMutation(API.COURSES.DELETE_COURSE)

  const handleDelete = useCallback(async (id) => {
    try {
      const { isConfirmed } = await deleteConfirmation()
      if (!isConfirmed) return
      await deleteCourse(id)
      await refetch()
      toast.success('Successfully deleted course')
    } catch (err) {
      toast.error(err?.response?.data?.msg || err?.message)
    }
  }, [])
  const handleDuplicate = useCallback(async (id) => {
    try {
      const { isConfirmed } = await deleteConfirmation()
      if (!isConfirmed) return
      await duplicateCourse({ course_id: id })
      await refetch()
      toast.success('Successfully duplicated course')
    } catch (err) {
      toast.error(err?.response?.data?.msg || err?.message)
    }
  }, [])

  const all = Array.isArray(coursesData?.data) ? coursesData.data : []
  const types = useMemo(() => [...new Set(all.map((c) => c.type || 'course'))].sort(), [all])
  const rows = useMemo(
    () =>
      all.filter((c) => {
        if (type && (c.type || 'course') !== type) return false
        if (visibility === 'visible' && isHidden(c)) return false
        if (visibility === 'hidden' && !isHidden(c)) return false
        return true
      }),
    [all, type, visibility]
  )
  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE))
  const cur = Math.min(page, pages)
  const shown = rows.slice((cur - 1) * PER_PAGE, cur * PER_PAGE)
  const toggleTag = (id) => setFilterKey((k) => (k.includes(id) ? k.filter((x) => x !== id) : [...k, id]))
  const countText = `${all.length} ${all.length === 1 ? 'course, bundle or membership' : 'courses, bundles and memberships'}${search || filterKey.length ? ' found' : ''}`

  return (
    <AdminLayout redesigned>
      <div style={{ color: C.ink, fontFamily: 'Inter, LiPurno, sans-serif' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap', marginBottom: '22px' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '32px', fontWeight: 800, letterSpacing: '-0.02em' }}>Courses</h1>
            <p style={{ margin: '6px 0 0', fontSize: '15px', color: C.muted }}>{status === 'loading' ? 'Loading…' : countText}</p>
          </div>
          <Link href='/admin/courses/new'>
            <a className='pmc-primary' style={{ height: '48px', padding: '0 22px', borderRadius: '999px', background: C.red, color: '#FFFFFF', display: 'flex', alignItems: 'center', gap: '10px', font: '700 16px Inter, sans-serif', textDecoration: 'none', boxShadow: '0 8px 18px rgba(201,40,30,0.22)' }}>
              <Svg svg={I.plus} />
              Add course
            </a>
          </Link>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '14px' }}>
          <label style={{ flex: '1 1 300px', maxWidth: '420px', height: '44px', display: 'flex', alignItems: 'center', gap: '10px', padding: '0 16px', borderRadius: '999px', border: `1px solid ${C.line}`, background: '#FFFFFF', color: C.faint, boxSizing: 'border-box' }}>
            <Svg svg={I.search} />
            <input aria-label='Search by course name' value={input} onChange={(e) => setInput(e.target.value)} placeholder='Search by course name' style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent', font: '500 15px Inter, sans-serif', color: C.ink }} />
          </label>
          <SelectMenu label='Type' value={type} onChange={setType} options={types.map((t) => ({ value: t, label: badgeFor(t).label }))} />
          <SelectMenu
            label='Visibility'
            value={visibility}
            onChange={setVisibility}
            options={[
              { value: 'visible', label: 'Visible' },
              { value: 'hidden', label: 'Hidden' },
            ]}
          />
        </div>

        {allTags.length > 0 && (
          <div role='group' aria-label='Filter by batch and category' style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '18px' }}>
            {allTags.map((tag) => {
              const on = filterKey.includes(tag._id)
              return (
                <button key={tag._id} type='button' aria-pressed={on} className={on ? '' : 'pmc-chip'} onClick={() => toggleTag(tag._id)} style={{ height: '36px', padding: '0 14px', borderRadius: '999px', border: `1px solid ${on ? C.ink : C.line}`, background: on ? C.ink : '#FFFFFF', color: on ? '#FFFFFF' : C.muted, display: 'flex', alignItems: 'center', gap: '6px', font: '600 14px Inter, LiPurno, sans-serif', cursor: 'pointer' }}>
                  {on && <Svg svg={I.check} />}
                  {tag.processed_value}
                </button>
              )
            })}
          </div>
        )}

        <div style={{ background: '#FFFFFF', border: `1px solid ${C.line}`, borderRadius: '24px' }}>
          <div className='pmc-head' style={{ display: 'grid', gridTemplateColumns: COLS, gap: '16px', padding: '14px 18px', borderBottom: `1px solid ${C.line}`, fontSize: '13px', fontWeight: 600, color: C.muted }}>
            <span>Course</span>
            <span>Instructor</span>
            <span>Price</span>
            <span>Visibility</span>
            <span />
          </div>
          {status === 'loading' && <div style={{ padding: '28px 18px', color: C.faint }}>Loading courses…</div>}
          {status === 'error' && <div style={{ padding: '28px 18px', color: C.red }}>Could not load courses. Try again in a moment.</div>}
          {status === 'success' && shown.length === 0 && <div style={{ padding: '28px 18px', color: C.faint }}>No courses match these filters.</div>}
          {shown.map((c, i) => {
            const b = badgeFor(c.type)
            const hidden = isHidden(c)
            return (
              <div key={c._id} className='pmc-row' style={{ display: 'grid', gridTemplateColumns: COLS, gap: '16px', alignItems: 'center', padding: '14px 18px', borderBottom: i === shown.length - 1 ? 'none' : `1px solid ${C.line}` }}>
                <span className='pmc-title' style={{ minWidth: 0 }}>
                  <span style={{ display: 'block', fontSize: '15px', fontWeight: 700, lineHeight: 1.35 }}>
                    <span style={{ display: 'inline-block', marginRight: '8px', padding: '2px 7px', borderRadius: '6px', background: b.bg, color: b.color, fontSize: '12px', fontWeight: 700, verticalAlign: '2px' }}>{b.label}</span>
                    {c.title}
                  </span>
                  <span style={{ display: 'block', fontSize: '12px', color: C.faint, marginTop: '3px' }} title={c._id}>
                    ID {shortId(c._id)}
                  </span>
                </span>
                <span className='pmc-instr' style={{ fontSize: '14px', color: C.muted, lineHeight: 1.4, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }} title={c.instructor_name}>
                  {c.instructor_name}
                </span>
                <span className='pmc-price' style={{ fontSize: '15px', fontWeight: 800 }}>
                  {isFree(c) ? <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '3px 10px', borderRadius: '999px', background: '#FDECEA', color: C.red, fontSize: '13px', fontWeight: 700 }}>● Free</span> : `৳${c.price}`}
                </span>
                <span className='pmc-vis'>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '3px 10px', borderRadius: '999px', background: hidden ? '#EEF0F4' : '#E8F6EF', color: hidden ? C.muted : '#1E8E5A', fontSize: '13px', fontWeight: 700 }}>● {hidden ? 'Hidden' : 'Visible'}</span>
                </span>
                <span className='pmc-act' style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px' }}>
                  <Link href={`/admin/courses/manage/${c._id}`}>
                    <a style={{ height: '36px', padding: '0 14px', borderRadius: '999px', background: '#FDECEA', color: C.red, display: 'flex', alignItems: 'center', font: '700 14px Inter, sans-serif', textDecoration: 'none' }}>Manage</a>
                  </Link>
                  <RowMenu course={c} onDuplicate={handleDuplicate} onDelete={handleDelete} />
                </span>
              </div>
            )
          })}
        </div>

        {rows.length > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginTop: '16px' }}>
            <span style={{ fontSize: '14px', color: C.muted }}>
              Showing {(cur - 1) * PER_PAGE + 1}–{Math.min(cur * PER_PAGE, rows.length)} of {rows.length}
            </span>
            <Pager page={cur} pages={pages} setPage={setPage} />
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
