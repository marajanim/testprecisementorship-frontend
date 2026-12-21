import { API } from '@/api'
import styles from '@/components/admin/exams/Exams.module.css'
import Button from '@/components/admin/shared/Button'
import { Btn, C, CardIcon, I, Panel } from '@/components/pm/admin/kit'
import { useMemo, useState } from 'react'
import { Spinner } from 'react-bootstrap'
import { useMutation, useQuery } from 'react-query'
import Select from 'react-select'
import { toast } from 'react-toastify'
import { format } from 'date-fns'
import { fromLocalInput, toLocalInput } from '@/utils/examUtils'

const TYPES = [
  { value: false, label: 'Exam' },
  { value: true, label: 'Quiz' },
]

/**
 * "Publish to exam.pmacademy.app": makes this exam (all questions from the
 * ExamBatch question bank) an exam of the organization too, in one of its
 * batches, and links the two. From then on the one exam link opens it in
 * the PM Academy app, or on exam.pmacademy.app without the app.
 */
export default function PublishToExamBatch({ exam, onDone }) {
  const [open, setOpen] = useState(false)
  const [batch, setBatch] = useState(null)
  const [isQuiz, setIsQuiz] = useState(false)
  // When it opens / closes on exam.pmacademy.app. Filled from the exam's own
  // start time and deadline; a close time is required (no silent 1-year window).
  const [opensAt, setOpensAt] = useState(() => toLocalInput(exam.start_at))
  const [closesAt, setClosesAt] = useState(() => toLocalInput(exam.deadline))
  const batchesQuery = useQuery([API.EXAMS.GET_ORG_BATCHES.name], API.EXAMS.GET_ORG_BATCHES, { enabled: open })
  const { mutateAsync: publish, isLoading } = useMutation(API.EXAMS.PUBLISH_TO_EXAMBATCH)
  const org = batchesQuery.data?.data?.data?.organization
  const options = useMemo(
    () =>
      (batchesQuery.data?.data?.data?.batches || []).map((b) => ({
        value: b.id,
        label: `${b.name}${b.status && b.status !== 'active' ? ` (${b.status})` : ''} · ${b.examCount} exam${b.examCount === 1 ? '' : 's'}${b.price ? ` · ৳${b.price}` : ' · free'}`,
      })),
    [batchesQuery.data]
  )

  if (exam.type !== 'mock') return null

  const go = async () => {
    if (!batch) return toast.error('Choose the batch on exam.pmacademy.app')
    if (!closesAt) return toast.error('Choose when the exam closes')
    const opens = opensAt ? new Date(opensAt) : new Date()
    const closes = new Date(closesAt)
    if (closes <= opens) return toast.error('The closing time must be after the opening time')
    if (closes <= new Date()) return toast.error('The closing time must be in the future')
    const when = (d) => format(d, 'dd MMM yyyy, h:mm a')
    const msg =
      `Publish "${exam.title}" to exam.pmacademy.app in the batch "${batch.label.split(' · ')[0]}"?\n\n` +
      `Opens: ${opensAt ? when(opens) : 'now'}\nCloses: ${when(closes)}\n\n` +
      'After this, its title, time, marks and questions are edited on exam.pmacademy.app and follow here.'
    if (!window.confirm(msg)) return
    try {
      await publish({
        id: exam._id,
        batch_id: batch.value,
        is_quiz: isQuiz,
        opens_at: fromLocalInput(opensAt),
        closes_at: fromLocalInput(closesAt),
      })
      toast.success('Published to exam.pmacademy.app - the exam link now opens it there without the app')
      setOpen(false)
      onDone()
    } catch (err) {
      toast.error(err?.response?.data?.msg || err?.message)
    }
  }

  if (!open) {
    return (
      <Panel style={{ padding: '16px', display: 'flex', gap: '14px', alignItems: 'center' }}>
        <CardIcon svg={I.globe} tone='amber' />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: '15px', fontWeight: 700 }}>exam.pmacademy.app</div>
          <div style={{ fontSize: '12px', color: C.muted, lineHeight: 1.45 }}>Not there yet. Publish it there too, so students without the app can take it on the web.</div>
        </div>
        <Btn small variant='soft' onClick={() => setOpen(true)}>
          Publish there
        </Btn>
      </Panel>
    )
  }
  return (
    <div className={`pmx-keep ${styles.share}`} style={{ display: 'block', gridColumn: '1 / -1', margin: 0 }}>
      <strong>Publish to {org?.origin || 'exam.pmacademy.app'}</strong>
      <p className={styles.hint} style={{ margin: '4px 0 12px' }}>
        Every question must come from the ExamBatch question bank. The exam keeps its title, time and marks, and is open
        there between the times below. It is published there when it is published here.
        Afterwards it is linked like any exam.pmacademy.app exam: edit its settings and questions there.
      </p>
      <div className='form-group'>
        <label>Batch on exam.pmacademy.app</label>
        <Select
          isSearchable
          isLoading={batchesQuery.isLoading}
          menuPosition='fixed'
          placeholder='The batch this exam goes in'
          options={options}
          value={batch}
          onChange={setBatch}
          noOptionsMessage={() =>
            batchesQuery.isError
              ? batchesQuery.error?.response?.data?.msg || "Couldn't load the batches"
              : 'No batches - create one on exam.pmacademy.app first'
          }
        />
        <p className={styles.hint}>Students of this batch see the exam on exam.pmacademy.app.</p>
      </div>
      <div className='d-flex gap-3 flex-wrap'>
        <div className='form-group' style={{ flex: '1 1 220px' }}>
          <label htmlFor='eb-opens'>Opens</label>
          <input
            id='eb-opens'
            type='datetime-local'
            className='form-control'
            value={opensAt}
            onChange={(e) => setOpensAt(e.target.value)}
          />
          <p className={styles.hint}>Empty = opens as soon as it is published.</p>
        </div>
        <div className='form-group' style={{ flex: '1 1 220px' }}>
          <label htmlFor='eb-closes'>Closes (required)</label>
          <input
            id='eb-closes'
            type='datetime-local'
            className='form-control'
            value={closesAt}
            onChange={(e) => setClosesAt(e.target.value)}
          />
          <p className={styles.hint}>After this students can only practise it. Each attempt still gets the exam time.</p>
        </div>
      </div>
      <div className='form-group'>
        <label>Type</label>
        <div className='d-flex gap-3'>
          {TYPES.map((t) => (
            <label key={t.label} className='d-flex align-items-center gap-1' style={{ cursor: 'pointer' }}>
              <input type='radio' checked={isQuiz === t.value} onChange={() => setIsQuiz(t.value)} /> {t.label}
            </label>
          ))}
        </div>
      </div>
      <div className='d-flex gap-2 justify-content-end'>
        <Button variant='secondary' onClick={() => setOpen(false)} disabled={isLoading}>
          Cancel
        </Button>
        <Button onClick={go} disabled={isLoading}>
          Publish {isLoading && <Spinner animation='border' size='sm' />}
        </Button>
      </div>
    </div>
  )
}
