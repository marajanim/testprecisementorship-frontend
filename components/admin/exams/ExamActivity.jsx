import { API } from '@/api'
import { Avatar, C, I, Panel, Svg } from '@/components/pm/admin/kit'
import { formatExamDate } from '@/utils/examUtils'
import { useState } from 'react'
import { useQuery } from 'react-query'

// Exam "Activity" tab (redesign "AExamAct" board): who did what to this exam.

const ACTION = {
  create: ['Exam created', 'settings', I.file, ['#FFF6DB', '#9A6700']],
  update: ['Edited', 'settings', I.edit, ['#EFEAF8', '#5B3FA0']],
  publish: ['Published', 'publishing', I.eye, ['#E8F6EF', '#1E8E5A']],
  unpublish: ['Unpublished', 'publishing', I.eyeOff, ['#EEF0F4', '#5C5668']],
  archive: ['Archived', 'publishing', I.archive, ['#EEF0F4', '#5C5668']],
  duplicate: ['Created as a copy', 'settings', I.copy, ['#EFEAF8', '#5B3FA0']],
  delete: ['Deleted', 'publishing', I.trash, ['#FDECEA', '#C9281E']],
  import_questions: ['Imported questions', 'questions', I.layers, ['#EFEAF8', '#5B3FA0']],
  reset_attempt: ['Retake allowed', 'results', I.check, ['#E8F6EF', '#1E8E5A']],
  regrade: ['Results recalculated', 'results', I.refresh, ['#FDECEA', '#C9281E']],
  add_bank_questions: ['Questions added', 'questions', I.book, ['#EFEAF8', '#5B3FA0']],
  link_exambatch: ['Linked to exam.pmacademy.app', 'publishing', I.globe, ['#FFF6DB', '#9A6700']],
  publish_exambatch: ['Published to exam.pmacademy.app', 'publishing', I.globe, ['#E8F6EF', '#1E8E5A']],
}
const FILTERS = [
  ['', 'Everything'],
  ['questions', 'Questions'],
  ['settings', 'Settings'],
  ['publishing', 'Publishing'],
  ['results', 'Results'],
]

const describe = (a) => {
  const d = a.details || {}
  switch (a.action) {
    case 'update':
      return (d.fields || []).join(', ')
    case 'import_questions':
    case 'add_bank_questions':
      return `${d.count} questions`
    case 'link_exambatch':
    case 'publish_exambatch':
      return `exam #${d.exambatch_exam_id}${d.questions !== undefined ? `, ${d.questions} questions` : ''}`
    case 'reset_attempt':
      return `${d.student_email || ''} (old score ${d.old_score ?? '–'})`
    case 'regrade':
      return `${d.attempts} results, ${d.changed} changed`
    case 'create':
      return d.type === 'stopwatch' ? 'Stopwatch Challenge' : 'Mock Exam'
    default:
      return ''
  }
}
// An edit that only changed the question list counts as a Questions event.
const groupOf = (a) => (a.action === 'update' && (a.details?.fields || []).length && a.details.fields.every((f) => f === 'questions') ? 'questions' : ACTION[a.action]?.[1] || 'settings')

const COLS = '170px minmax(0,1fr) minmax(0,1.3fr) minmax(0,1fr)'

export default function ExamActivity({ exam }) {
  const [filter, setFilter] = useState('')
  const q = useQuery([API.EXAMS.GET_AUDIT.name, exam._id], API.EXAMS.GET_AUDIT)
  const list = q.data?.data?.data
  if (!list) return <Panel style={{ padding: '28px 18px', color: q.isError ? C.red : C.faint }}>{q.isError ? 'Could not load activity' : 'Loading activity…'}</Panel>
  const shown = filter ? list.filter((a) => groupOf(a) === filter) : list
  return (
    <div style={{ color: C.ink }}>
      <div role='radiogroup' aria-label='Show' style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
        {FILTERS.map(([v, l]) => {
          const on = filter === v
          return (
            <button key={v} type='button' role='radio' aria-checked={on} className={on ? undefined : 'pmc-chip'} onClick={() => setFilter(v)} style={{ height: '36px', padding: '0 14px', borderRadius: '999px', border: `1px solid ${on ? C.ink : C.line}`, background: on ? C.ink : '#FFFFFF', color: on ? '#FFFFFF' : C.ink, font: '600 14px Inter, sans-serif', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
              {on && <Svg svg={I.check} style={{ color: '#FFFFFF' }} />}
              {l}
            </button>
          )
        })}
      </div>
      <Panel>
        <div className='pmc-head' style={{ display: 'grid', gridTemplateColumns: COLS, gap: '14px', padding: '14px 18px', borderBottom: `1px solid ${C.line}`, fontSize: '13px', fontWeight: 600, color: C.muted }}>
          <span>When</span>
          <span>What</span>
          <span>Details</span>
          <span>By</span>
        </div>
        {!shown.length && <div style={{ padding: '28px 18px', color: C.faint }}>{list.length ? 'Nothing of this kind yet.' : 'No activity yet.'}</div>}
        {shown.map((a, i) => {
          const [label, , svg, [bg, fg]] = ACTION[a.action] || [a.action, '', I.edit, ['#EEF0F4', C.muted]]
          const details = describe(a)
          return (
            <div key={a._id} className='pme-log' style={{ display: 'grid', gridTemplateColumns: COLS, gap: '14px', alignItems: 'center', padding: '12px 18px', borderBottom: i === shown.length - 1 ? 'none' : `1px solid ${C.line}` }}>
              <span style={{ fontSize: '13px', color: C.muted }}>{formatExamDate(a.createdAt)}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '15px', fontWeight: 700 }}>
                <span aria-hidden='true' style={{ width: '32px', height: '32px', borderRadius: '10px', background: bg, color: fg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }} dangerouslySetInnerHTML={{ __html: svg }} />
                {label}
              </span>
              <span style={{ fontSize: '13px', color: C.muted, overflowWrap: 'anywhere' }}>{details || '–'}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: C.ink, minWidth: 0 }}>
                {a.admin_email ? (
                  <>
                    <Avatar name={a.admin_email} />
                    <span style={{ overflowWrap: 'anywhere' }}>{a.admin_email}</span>
                  </>
                ) : (
                  '–'
                )}
              </span>
            </div>
          )
        })}
      </Panel>
      <p style={{ margin: '10px 0 0', fontSize: '13px', color: C.faint }}>
        Showing {shown.length === list.length ? `all ${list.length}` : `${shown.length} of ${list.length}`} events
      </p>
    </div>
  )
}
