import { API } from '@/api'
import AdminLayout from '@/components/admin/AdminLayout'
import OrgExamsList from '@/components/admin/exams/OrgExamsList'
import { Btn, C, ConfirmDialog, I, KebabMenu, Panel, Pill, Svg, TabBar, errMsg } from '@/components/pm/admin/kit'
import { copyText, formatExamDate } from '@/utils/examUtils'
import { useRouter } from 'next/router'
import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import { toast } from 'react-toastify'

// Admin: exams students take in the PM Academy app (redesign "AExams" board).

const FILTERS = [
  { label: 'All (not archived)', value: '' },
  { label: 'Published', value: 'published' },
  { label: 'Drafts', value: 'draft' },
  { label: 'Archived', value: 'archived' },
]
const TYPE_LABEL = { mock: 'Mock Exam', stopwatch: 'Stopwatch Challenge' }
const STATUS = { draft: ['amber', 'Draft'], published: ['green', 'Published'], archived: ['grey', 'Archived'] }
const COLS = 'minmax(0,1.6fr) 112px 84px minmax(0,1.2fr) minmax(0,1.5fr) 120px 40px'

const placedText = (e) =>
  e.audience === 'everyone'
    ? 'Anyone logged in (link)'
    : (e.course_ids || []).length
    ? `${e.course_ids.map((c) => c.title).join(', ')}${e.module_id ? ` › ${e.module_id.title}` : ' (no module yet)'}${e.student_count ? ` · only ${e.student_count} student${e.student_count > 1 ? 's' : ''}` : ''}`
    : null

export default function Exams() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [source, setSource] = useState('website')
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [term, setTerm] = useState('')
  const [archiving, setArchiving] = useState(null)
  useEffect(() => {
    const t = setTimeout(() => setTerm(search.trim()), 300)
    return () => clearTimeout(t)
  }, [search])

  const params = { ...(status ? { status } : {}), ...(term ? { search: term } : {}) }
  const examsQuery = useQuery([API.EXAMS.GET_EXAMS.name, params], API.EXAMS.GET_EXAMS, { keepPreviousData: true })
  const { mutateAsync: setExamStatus, isLoading: statusBusy } = useMutation(API.EXAMS.SET_EXAM_STATUS)
  const { mutateAsync: duplicateExam } = useMutation(API.EXAMS.DUPLICATE_EXAM)
  const rows = useMemo(() => examsQuery.data?.data?.data || [], [examsQuery.data])

  const run = async (fn, okMsg) => {
    try {
      await fn()
      toast.success(okMsg)
      await queryClient.invalidateQueries(API.EXAMS.GET_EXAMS.name)
    } catch (err) {
      toast.error(errMsg(err))
    }
  }
  const open = (id) => router.push(`/admin/exams/${id}`)

  return (
    <AdminLayout redesigned>
      <div style={{ color: C.ink, fontFamily: 'Inter, LiPurno, sans-serif' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap', marginBottom: '18px' }}>
          <div style={{ flex: '1 1 360px', maxWidth: '520px' }}>
            <h1 style={{ margin: 0, fontSize: '32px', fontWeight: 800, letterSpacing: '-0.02em' }}>Exams</h1>
            <p style={{ margin: '6px 0 0', fontSize: '15px', color: C.muted }}>Mock exams and stopwatch challenges that students take in the PM Academy app. Each exam sits in a module of a course, next to its videos and quizzes.</p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <div role='radiogroup' aria-label='Where the exams are' style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', padding: '4px', background: '#FFFFFF', border: `1px solid ${C.line}`, borderRadius: '22px', maxWidth: '100%', boxSizing: 'border-box' }}>
              {[
                ['website', 'PM Academy website'],
                ['exambatch', 'exam.pmacademy.app'],
              ].map(([v, l]) => (
                <button key={v} type='button' role='radio' aria-checked={source === v} onClick={() => setSource(v)} style={{ height: '36px', padding: '0 14px', borderRadius: '999px', border: 'none', background: source === v ? C.ink : 'transparent', color: source === v ? '#FFFFFF' : C.muted, font: '700 14px Inter, sans-serif', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                  {l}
                </button>
              ))}
            </div>
            <Btn variant='primary' icon={I.plus} onClick={() => router.push('/admin/exams/new')}>
              New exam
            </Btn>
          </div>
        </div>

        {source === 'exambatch' ? (
          <Panel className='pmx-keep' style={{ padding: '16px', overflowX: 'auto' }}>
            <OrgExamsList />
          </Panel>
        ) : (
          <>
            <TabBar label='Exam status' current={status} onChange={setStatus} tabs={FILTERS.map((f) => ({ ...f, count: f.value === status && examsQuery.isSuccess ? rows.length : undefined }))} />
            <label style={{ width: '100%', maxWidth: '360px', height: '44px', display: 'flex', alignItems: 'center', gap: '10px', padding: '0 16px', borderRadius: '999px', border: `1px solid ${C.line}`, background: '#FFFFFF', color: C.faint, boxSizing: 'border-box', marginBottom: '14px' }}>
              <Svg svg={I.search} />
              <input aria-label='Search exams by title' value={search} onChange={(e) => setSearch(e.target.value)} placeholder='Search exams by title' style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent', font: '500 15px Inter, sans-serif', color: C.ink, boxShadow: 'none' }} />
            </label>
            <Panel>
              <div className='pmc-head' style={{ display: 'grid', gridTemplateColumns: COLS, gap: '14px', padding: '14px 18px', borderBottom: `1px solid ${C.line}`, fontSize: '13px', fontWeight: 600, color: C.muted }}>
                <span>Exam</span>
                <span>Status</span>
                <span>Questions</span>
                <span>Open</span>
                <span>Course › Module</span>
                <span>Taken</span>
                <span />
              </div>
              {examsQuery.isLoading && <div style={{ padding: '28px 18px', color: C.faint }}>Loading exams…</div>}
              {examsQuery.isError && <div style={{ padding: '28px 18px', color: C.red }}>Could not load exams. {errMsg(examsQuery.error)}</div>}
              {examsQuery.isSuccess && !rows.length && <div style={{ padding: '28px 18px', color: C.faint }}>{term ? 'No exams match this search.' : 'No exams here yet.'}</div>}
              {rows.map((e, i) => {
                const placed = placedText(e)
                const [tone, label] = STATUS[e.status] || STATUS.draft
                return (
                  <div
                    key={e._id}
                    className='pmc-row pme-row'
                    onClick={(ev) => !ev.target.closest('button, a, [role="menu"]') && open(e._id)}
                    style={{ display: 'grid', gridTemplateColumns: COLS, gap: '14px', alignItems: 'center', padding: '14px 18px', borderBottom: i === rows.length - 1 ? 'none' : `1px solid ${C.line}`, cursor: 'pointer' }}
                  >
                    <span className='pmc-title' style={{ minWidth: 0 }}>
                      <a
                        href={`/admin/exams/${e._id}`}
                        onClick={(ev) => {
                          ev.preventDefault()
                          open(e._id)
                        }}
                        style={{ display: 'block', fontSize: '15px', fontWeight: 700, color: C.ink, textDecoration: 'none' }}
                      >
                        {e.title}
                      </a>
                      <span style={{ display: 'block', fontSize: '13px', color: C.faint }}>
                        {TYPE_LABEL[e.type]}
                        {e.exambatch ? ' · exam.pmacademy.app' : ''}
                      </span>
                    </span>
                    <span>
                      <Pill tone={tone}>● {label}</Pill>
                    </span>
                    <span style={{ fontSize: '14px', fontWeight: 700 }}>
                      {e.question_count}
                      <span className='pma-only-m' style={{ fontWeight: 500, color: C.muted }}>
                        {' '}
                        questions
                      </span>
                    </span>
                    <span style={{ fontSize: '13px', color: C.muted }}>
                      {e.start_at ? formatExamDate(e.start_at) : 'Any time'} → {e.deadline ? formatExamDate(e.deadline) : 'No deadline'}
                    </span>
                    <span style={{ fontSize: '13px', color: placed ? C.muted : C.amber, fontWeight: placed ? 500 : 700, minWidth: 0 }}>{placed || 'Not placed yet'}</span>
                    <span style={{ fontSize: '13px', color: C.muted }}>
                      {e.attempts?.submitted || 0} submitted
                      {e.attempts?.in_progress ? `, ${e.attempts.in_progress} taking` : ''}
                    </span>
                    <span className='pmc-menu' style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <KebabMenu
                        label={`More actions for ${e.title}`}
                        items={[
                          { label: 'Open', icon: I.edit, onClick: () => open(e._id) },
                          e.share_url && { label: 'Copy link', icon: I.link, onClick: () => copyText(e.share_url) },
                          e.status !== 'published' && { label: 'Publish', icon: I.eye, onClick: () => run(() => setExamStatus({ id: e._id, status: 'published' }), 'Exam published') },
                          e.status === 'published' && { label: 'Unpublish', icon: I.eyeOff, onClick: () => run(() => setExamStatus({ id: e._id, status: 'draft' }), 'Exam unpublished') },
                          { label: 'Duplicate', icon: I.copy, onClick: () => run(() => duplicateExam(e._id), 'Copied as a new draft') },
                          e.status !== 'archived' && 'sep',
                          e.status !== 'archived' && { label: 'Archive', icon: I.archive, danger: true, onClick: () => setArchiving(e) },
                        ]}
                      />
                    </span>
                  </div>
                )
              })}
            </Panel>
          </>
        )}
      </div>
      {archiving && (
        <ConfirmDialog
          title='Archive this exam?'
          text="Students won't see it any more. Their results are kept, and you can still open it under Archived."
          rows={[
            ['Exam', archiving.title],
            ['Taken', `${archiving.attempts?.submitted || 0} submitted`],
          ]}
          confirmLabel='Archive exam'
          busy={statusBusy}
          onCancel={() => setArchiving(null)}
          onConfirm={async () => {
            await run(() => setExamStatus({ id: archiving._id, status: 'archived' }), 'Exam archived')
            setArchiving(null)
          }}
        />
      )}
    </AdminLayout>
  )
}
