import { API } from '@/api'
import styles from '@/components/admin/exams/Exams.module.css'
import { Avatar, Btn, C, ConfirmDialog, I, Panel, Pill, errMsg } from '@/components/pm/admin/kit'
import { createMarkup } from '@/lib/utils'
import { downloadText, formatElapsed, formatExamDate, toCsv } from '@/utils/examUtils'
import { useState } from 'react'
import { Modal, Spinner } from 'react-bootstrap'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import { toast } from 'react-toastify'

const RESULT_LABEL = { correct: 'Correct', wrong: 'Wrong', skipped: 'Skipped' }

const KPI = [
  ['submitted', 'submitted', '<svg width="20" height="20" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2" fill="currentColor"/><path d="M3.5 19a5.5 5.5 0 0111 0z" fill="currentColor"/><path d="M15 11.5l2 2 4-4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>', ['#FDECEA', '#C9281E']],
  ['in_progress', 'taking now', '<svg width="20" height="20" viewBox="0 0 24 24"><path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>', ['#FFF6DB', '#9A6700']],
  ['average_score', 'average score', '<svg width="20" height="20" viewBox="0 0 24 24"><path d="M5 20V10M12 20V4M19 20v-7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>', ['#EFEAF8', '#5B3FA0']],
  ['highest_score', 'highest score', '<svg width="20" height="20" viewBox="0 0 24 24"><path d="M7 4h10v5a5 5 0 01-10 0V4zM7 6H4v1a3 3 0 003 3M17 6h3v1a3 3 0 01-3 3M12 14v4M8 20h8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>', ['#E8F6EF', '#1E8E5A']],
]
const COLS = 'minmax(0,1.6fr) 100px 110px 90px minmax(0,1.2fr) 150px'

export default function ExamResults({ exam }) {
  const queryClient = useQueryClient()
  const resultsQuery = useQuery([API.EXAMS.GET_RESULTS.name, exam._id], API.EXAMS.GET_RESULTS, { refetchInterval: 30000 })
  const { mutateAsync: regrade, isLoading: regrading } = useMutation(API.EXAMS.REGRADE)
  const { mutateAsync: resetAttempt, isLoading: resetting } = useMutation(API.EXAMS.RESET_ATTEMPT)
  const [openAttempt, setOpenAttempt] = useState(null)
  const [confirm, setConfirm] = useState(null) // { kind: 'regrade' } | { kind: 'retake', attempt }
  const data = resultsQuery.data?.data?.data
  const refresh = () => {
    queryClient.invalidateQueries(API.EXAMS.GET_RESULTS.name)
    queryClient.invalidateQueries(API.EXAMS.GET_AUDIT.name)
  }

  if (!data) return <Panel style={{ padding: '28px 18px', color: resultsQuery.isError ? C.red : C.faint }}>{resultsQuery.isError ? 'Could not load results' : 'Loading results…'}</Panel>
  const { summary, attempts } = data

  const exportCsv = () => {
    const rows = [
      ['Rank', 'Name', 'Email', 'Phone', 'Status', 'Score', 'Total marks', 'Correct', 'Wrong', 'Skipped', 'Time', 'Started', 'Submitted', 'Auto-submitted'],
      ...attempts.map((a) => [
        a.rank ?? '',
        a.student_id?.name,
        a.student_id?.email,
        a.student_id?.phone,
        a.status === 'submitted' ? 'Submitted' : 'Taking now',
        a.score,
        a.total_marks,
        a.correct,
        a.wrong,
        a.skipped,
        formatElapsed(a.elapsed_ms),
        formatExamDate(a.started_at),
        formatExamDate(a.submitted_at),
        a.auto_submitted ? 'yes' : '',
      ]),
    ]
    downloadText(`${exam.title.replace(/[^\w\- ]+/g, '').trim() || 'exam'}-results.csv`, '\ufeff' + toCsv(rows))
  }

  const doRegrade = async () => {
    try {
      const { data: r } = await regrade(exam._id)
      toast.success(`Recalculated ${r.data.attempts} results (${r.data.changed} changed)`)
      refresh()
    } catch (err) {
      toast.error(errMsg(err))
    }
    setConfirm(null)
  }
  const doRetake = async (a) => {
    try {
      await resetAttempt(a._id)
      toast.success('Attempt reset - the student can take it again')
      refresh()
    } catch (err) {
      toast.error(errMsg(err))
    }
    setConfirm(null)
  }

  return (
    <div style={{ color: C.ink }}>
      <div className='pme-k4' style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: '12px', marginBottom: '20px' }}>
        {KPI.map(([key, label, svg, [bg, fg]]) => (
          <Panel key={key} style={{ padding: '16px', display: 'flex', gap: '12px', alignItems: 'center' }}>
            <span aria-hidden='true' style={{ width: '42px', height: '42px', borderRadius: '13px', background: bg, color: fg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }} dangerouslySetInnerHTML={{ __html: svg }} />
            <span>
              <span style={{ display: 'block', fontSize: '24px', fontWeight: 800, lineHeight: 1.1 }}>{summary[key]}</span>
              <span style={{ display: 'block', fontSize: '13px', color: C.muted }}>{label}</span>
            </span>
          </Panel>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '12px' }}>
        <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 800, marginRight: 'auto' }}>Submissions</h2>
        <Btn icon={I.refresh} disabled={regrading || !summary.submitted} onClick={() => setConfirm({ kind: 'regrade' })}>
          Recalculate results
        </Btn>
        <Btn variant='primary' icon={I.download} disabled={!attempts.length} onClick={exportCsv}>
          Download CSV
        </Btn>
      </div>
      <Panel>
        <div className='pmc-head' style={{ display: 'grid', gridTemplateColumns: COLS, gap: '14px', padding: '14px 18px', borderBottom: `1px solid ${C.line}`, fontSize: '13px', fontWeight: 600, color: C.muted }}>
          <span>Student</span>
          <span>Score</span>
          <span>✓ / ✗ / –</span>
          <span>Time</span>
          <span>Submitted</span>
          <span />
        </div>
        {!attempts.length && <div style={{ padding: '28px 18px', color: C.faint }}>Nobody has taken this exam yet.</div>}
        {attempts.map((a, i) => (
          <div key={a._id} className='pmc-row pme-res' onClick={(e) => !e.target.closest('button') && setOpenAttempt(a._id)} style={{ display: 'grid', gridTemplateColumns: COLS, gap: '14px', alignItems: 'center', padding: '12px 18px', borderBottom: i === attempts.length - 1 ? 'none' : `1px solid ${C.line}`, cursor: 'pointer' }}>
            <span className='pme-who' style={{ display: 'flex', gap: '10px', alignItems: 'center', minWidth: 0 }}>
              <span style={{ fontSize: '13px', fontWeight: 800, color: C.faint, width: '22px', flexShrink: 0 }}>{a.rank ?? '–'}</span>
              <Avatar name={a.student_id?.name} />
              <span style={{ minWidth: 0 }}>
                <span style={{ display: 'block', fontSize: '15px', fontWeight: 700 }}>{a.student_id?.name || 'Unknown'}</span>
                <span style={{ display: 'block', fontSize: '12px', color: C.faint, overflowWrap: 'anywhere' }}>{a.student_id?.email}</span>
              </span>
            </span>
            <span style={{ fontSize: '15px' }}>
              {a.status === 'submitted' ? (
                <>
                  <b>{a.score}</b>
                  <span style={{ color: C.faint }}> / {a.total_marks}</span>
                </>
              ) : (
                <Pill tone='amber'>Taking now</Pill>
              )}
            </span>
            <span style={{ fontSize: '14px', fontWeight: 700 }}>
              <span style={{ color: C.green }}>{a.correct}</span>
              <span style={{ color: C.faint }}> / </span>
              <span style={{ color: C.red }}>{a.wrong}</span>
              <span style={{ color: C.faint }}> / {a.skipped}</span>
            </span>
            <span style={{ fontSize: '14px', color: C.muted }}>{a.status === 'submitted' ? formatElapsed(a.elapsed_ms) : '–'}</span>
            <span style={{ fontSize: '13px', color: C.muted }}>
              {a.submitted_at ? formatExamDate(a.submitted_at) : '–'}
              {a.auto_submitted && (
                <span style={{ display: 'block', marginTop: '4px' }}>
                  <Pill tone='amber'>● Time ran out</Pill>
                </span>
              )}
            </span>
            <span className='pme-act' style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Btn small icon={I.refresh} onClick={() => setConfirm({ kind: 'retake', attempt: a })}>
                Allow retake
              </Btn>
            </span>
          </div>
        ))}
      </Panel>
      {openAttempt && <AttemptDetail id={openAttempt} onClose={() => setOpenAttempt(null)} />}
      {confirm?.kind === 'regrade' && (
        <ConfirmDialog
          danger={false}
          title='Recalculate results?'
          text='Every submitted result is marked again with the current right answers and marks. Use it after you change a right answer or a mark.'
          rows={[['Submitted', String(summary.submitted)]]}
          confirmLabel='Recalculate'
          busy={regrading}
          onCancel={() => setConfirm(null)}
          onConfirm={doRegrade}
        />
      )}
      {confirm?.kind === 'retake' && (
        <ConfirmDialog
          title='Allow a retake?'
          text='The student can take the exam again. Their current attempt and score are deleted.'
          rows={[
            ['Student', confirm.attempt.student_id?.name || 'Unknown'],
            ['Score', confirm.attempt.status === 'submitted' ? `${confirm.attempt.score} / ${confirm.attempt.total_marks}` : 'Taking now'],
          ]}
          confirmLabel='Allow retake'
          busy={resetting}
          onCancel={() => setConfirm(null)}
          onConfirm={() => doRetake(confirm.attempt)}
        />
      )}
    </div>
  )
}

function AttemptDetail({ id, onClose }) {
  const q = useQuery([API.EXAMS.GET_ATTEMPT.name, id], API.EXAMS.GET_ATTEMPT)
  const a = q.data?.data?.data
  return (
    <Modal show onHide={onClose} size='lg'>
      <Modal.Header closeButton>
        <Modal.Title>{a ? `${a.student_id?.name || 'Student'} — ${a.score} / ${a.total_marks}` : 'Attempt'}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {!a ? (
          <Spinner animation='border' size='sm' />
        ) : (
          <>
            <p className='text-muted'>
              {a.student_id?.email} · started {formatExamDate(a.started_at)}
              {a.submitted_at && ` · submitted ${formatExamDate(a.submitted_at)}`} · {formatElapsed(a.elapsed_ms)}
            </p>
            <div className={styles.qList}>
              {a.questions.map((qq, i) => (
                <div key={qq._id} className={styles.qItem}>
                  <div className={styles.qNum}>{i + 1}.</div>
                  <div className={styles.qBody}>
                    {qq.format === 'html' ? (
                      <div className={styles.qTitle} dangerouslySetInnerHTML={createMarkup(qq.title)} />
                    ) : (
                      <div className={styles.qTitle}>{qq.title}</div>
                    )}
                    {qq.description && <div className='mb-2' dangerouslySetInnerHTML={createMarkup(qq.description)} />}
                    <div className={styles.qOptions}>
                      {['a', 'b', 'c', 'd'].filter((l) => qq[l]).map((l) => (
                        <div key={l} className={qq.right_ans.includes(l) ? styles.right : qq.picked.includes(l) ? styles.error : ''} style={{ display: 'flex', gap: 4 }}>
                          <span>{l.toUpperCase()}.</span>
                          {qq.format === 'html' ? <span dangerouslySetInnerHTML={createMarkup(qq[l])} /> : <span>{qq[l]}</span>}
                          {qq.right_ans.includes(l) && <span>✓</span>} {qq.picked.includes(l) && <span>← picked</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                  <span className={`${styles.pill} ${styles[qq.result]}`}>{RESULT_LABEL[qq.result]}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </Modal.Body>
    </Modal>
  )
}
