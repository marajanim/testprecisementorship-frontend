import { API } from '@/api'
import ExamBatchPicker from '@/components/admin/exams/ExamBatchPicker'
import ExamLibraryModal from '@/components/admin/exams/ExamLibraryModal'
import styles from '@/components/admin/exams/Exams.module.css'
import AddEditQuestion from '@/components/admin/modals/AddEditQuestion'
import Button from '@/components/admin/shared/Button'
import { Btn, C, I, Panel, Pill, Svg } from '@/components/pm/admin/kit'
import { createMarkup } from '@/lib/utils'
import { QUESTION_CSV_TEMPLATE, csvToQuestionRows, downloadText } from '@/utils/examUtils'
import { useEffect, useState } from 'react'
import { Modal, Spinner } from 'react-bootstrap'
import { useMutation } from 'react-query'
import { toast } from 'react-toastify'

const LETTERS = ['a', 'b', 'c', 'd']

/** The exam's question list. Order and membership are saved on the exam. */
export default function ExamQuestions({ exam, onSaved }) {
  const [questions, setQuestions] = useState(exam.questions || [])
  const { mutateAsync: updateExam, isLoading } = useMutation(API.EXAMS.UPDATE_EXAM)
  const [dirty, setDirty] = useState(false)

  useEffect(() => {
    setQuestions(exam.questions || [])
    setDirty(false)
  }, [exam._id, exam.updatedAt])

  const save = async (list = questions, msg = 'Questions saved') => {
    try {
      await updateExam({ id: exam._id, questions: list.map((q) => q._id) })
      toast.success(msg)
      setDirty(false)
      onSaved()
    } catch (err) {
      toast.error(err?.response?.data?.msg || err?.message)
    }
  }

  const change = (list) => {
    setQuestions(list)
    setDirty(true)
  }
  const move = (i, d) => {
    const list = [...questions]
    const [q] = list.splice(i, 1)
    list.splice(i + d, 0, q)
    change(list)
  }
  const totalMarks = questions.reduce((s, q) => s + Number(q.mark ?? 1), 0)

  return (
    <div style={{ color: C.ink }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', marginBottom: '14px' }}>
        <AddEditQuestion additionalInfo={{ identifier_title: exam.title }} onCreated={(q) => save([...questions, q], 'Question added')}>
          <Btn variant='primary' icon={I.plus}>
            New question
          </Btn>
        </AddEditQuestion>
        <ExamLibraryModal exam={exam} onAdded={onSaved}>
          <Btn icon={I.book}>Add from library</Btn>
        </ExamLibraryModal>
        <ExamBatchPicker exam={exam} onAdded={onSaved}>
          <Btn icon={I.layers}>Browse by chapter</Btn>
        </ExamBatchPicker>
        <ImportCsv exam={exam} onImported={onSaved}>
          <Btn icon={I.file}>Import CSV</Btn>
        </ImportCsv>
        {dirty && (
          <Btn variant='soft' disabled={isLoading} onClick={() => save()}>
            {isLoading ? 'Saving…' : 'Save order / removals'}
          </Btn>
        )}
        <span style={{ marginLeft: 'auto', fontSize: '14px', fontWeight: 700 }}>
          {questions.length} questions · {Math.round(totalMarks * 100) / 100} marks
        </span>
      </div>
      {exam.status === 'published' && (
        <div role='note' style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', padding: '12px 16px', borderRadius: '16px', background: C.amberBg, color: '#6B4A00', fontSize: '14px', lineHeight: 1.5, marginBottom: '14px' }}>
          <Svg svg={I.warn} style={{ color: '#D99A00', marginTop: '1px' }} />
          <span>
            This exam is published. Students who already started keep the questions they got. If you change a right answer or a mark, use <b>Recalculate results</b> on the Results tab.
          </span>
        </div>
      )}
      {!questions.length && (
        <Panel style={{ padding: '28px 18px', color: C.faint, textAlign: 'center' }}>
          No questions yet. Add one, pick from the library or by chapter, or import a CSV.
        </Panel>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {questions.map((q, i) => {
          const right = q.right_ans || []
          return (
            <Panel key={q._id} className='pme-q' style={{ padding: '16px 18px' }}>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <span style={{ flexShrink: 0, minWidth: '28px', height: '28px', padding: '0 6px', boxSizing: 'border-box', borderRadius: '8px', background: C.ink, color: '#FFFFFF', fontSize: '13px', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>
                <div style={{ flex: 1, minWidth: 0, fontSize: '16px', fontWeight: 700, lineHeight: 1.5, overflowWrap: 'anywhere' }}>
                  {q.format === 'html' ? <div dangerouslySetInnerHTML={createMarkup(q.title)} /> : <div>{q.title}</div>}
                  {q.description && <div style={{ marginTop: '6px', fontSize: '14px', fontWeight: 500, color: C.muted }} dangerouslySetInnerHTML={createMarkup(q.description)} />}
                </div>
                <span style={{ display: 'flex', gap: '2px', flexShrink: 0 }}>
                  <button type='button' aria-label={`Move question ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)} style={arrowBtn(i === 0)}>
                    <Svg svg={I.up} />
                  </button>
                  <button type='button' aria-label={`Move question ${i + 1} down`} disabled={i === questions.length - 1} onClick={() => move(i, 1)} style={arrowBtn(i === questions.length - 1)}>
                    <Svg svg={I.down} />
                  </button>
                </span>
              </div>
              <div className='pme-opts' style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: '8px', margin: '12px 0' }}>
                {LETTERS.filter((l) => q[l]).map((l) => {
                  const ok = right.includes(l)
                  return (
                    <div key={l} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 12px', borderRadius: '12px', background: ok ? C.greenBg : '#F8F7FA', border: `1px solid ${ok ? '#BFE6D2' : 'transparent'}`, fontSize: '15px', minWidth: 0 }}>
                      <span style={{ flexShrink: 0, width: '24px', height: '24px', borderRadius: '7px', background: ok ? C.green : '#FFFFFF', color: ok ? '#FFFFFF' : C.muted, border: ok ? 'none' : `1px solid ${C.line}`, fontSize: '12px', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{l.toUpperCase()}</span>
                      <span style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>{q.format === 'html' ? <span dangerouslySetInnerHTML={createMarkup(q[l])} /> : q[l]}</span>
                      {ok && <Svg svg={I.check} style={{ color: C.green }} />}
                    </div>
                  )
                })}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <Pill tone='violet'>
                  +{q.mark ?? 1} / −{q.negative_mark ?? 0}
                </Pill>
                {q.explanation ? <Pill tone='green'>has explanation</Pill> : <Pill>no explanation</Pill>}
                {q.subject && <Pill>{q.subject}</Pill>}
                {q.chapter && <Pill>{q.chapter}</Pill>}
                {q.bank_source === 'exambatch' && <Pill>ExamBatch #{q.bank_id} · synced</Pill>}
                <span style={{ marginLeft: 'auto', display: 'flex', gap: '4px' }}>
                  {q.bank_source !== 'exambatch' && (
                    <AddEditQuestion
                      data={q}
                      onUpdated={(updated) => {
                        setQuestions((list) => list.map((x) => (x._id === updated._id ? updated : x)))
                        onSaved()
                      }}
                    >
                      <Btn small>Edit</Btn>
                    </AddEditQuestion>
                  )}
                  <button type='button' title='Remove from this exam (it stays in the bank)' onClick={() => change(questions.filter((x) => x._id !== q._id))} style={{ height: '36px', padding: '0 12px', borderRadius: '999px', border: 'none', background: 'transparent', color: C.red, font: '700 14px Inter, sans-serif', cursor: 'pointer' }}>
                    Remove
                  </button>
                </span>
              </div>
            </Panel>
          )
        })}
      </div>
      {dirty && questions.length > 3 && (
        <div style={{ position: 'sticky', bottom: '16px', display: 'flex', justifyContent: 'center', marginTop: '14px' }}>
          <Btn variant='primary' disabled={isLoading} onClick={() => save()}>
            {isLoading ? 'Saving…' : 'Save order / removals'}
          </Btn>
        </div>
      )}
    </div>
  )
}

const arrowBtn = (disabled) => ({ '--pmk-bg': 'transparent', '--pmk-bd': 'none', width: '32px', height: '32px', borderRadius: '9px', border: 'none', background: 'transparent', color: disabled ? '#CFC8DA' : C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: disabled ? 'default' : 'pointer' })

function ImportCsv({ children, exam, onImported }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const { mutateAsync: importQuestions, isLoading } = useMutation(API.EXAMS.IMPORT_QUESTIONS)
  const parsed = text.trim() ? csvToQuestionRows(text) : { rows: [], unknown: [] }

  const submit = async () => {
    setError('')
    try {
      const { data } = await importQuestions({ id: exam._id, rows: parsed.rows })
      toast.success(`${data.data.imported} questions imported`)
      setText('')
      setOpen(false)
      onImported()
    } catch (err) {
      setError(err?.response?.data?.msg || err?.message)
    }
  }

  return (
    <>
      <span onClick={() => setOpen(true)}>{children}</span>
      <Modal show={open} onHide={() => setOpen(false)} size='lg'>
        <Modal.Header closeButton>
          <Modal.Title>Import questions from CSV</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className='text-muted'>
            Columns: <code>question, a, b, c, d, answer</code> (required) and <code>mark, negative_mark, explanation, subject, chapter, topic</code>{' '}
            (optional). Answer is a letter, or several like <code>A,C</code>. Save from Excel / Google Sheets as CSV (UTF-8) — Bangla works.
            Up to 500 rows at a time; if any row is wrong nothing is imported.
          </p>
          <div className='d-flex flex-wrap gap-2 mb-2'>
            <Button variant='secondary' onClick={() => downloadText('exam-questions-template.csv', QUESTION_CSV_TEMPLATE)}>
              Download template
            </Button>
            <label className='adminBtn secondary mb-0' style={{ cursor: 'pointer' }}>
              Choose CSV file
              <input
                type='file'
                accept='.csv,text/csv'
                hidden
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (file) setText(await file.text())
                  e.target.value = ''
                }}
              />
            </label>
          </div>
          <textarea
            rows={6}
            style={{ width: '100%', padding: 10, fontFamily: 'monospace', fontSize: 13 }}
            placeholder='…or paste the CSV here'
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          {!!parsed.unknown.length && <p className={styles.hint}>Ignored columns: {parsed.unknown.join(', ')}</p>}
          {!!parsed.rows.length && (
            <div className={styles.preview}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Question</th>
                    <th>Answer</th>
                    <th>Mark</th>
                  </tr>
                </thead>
                <tbody>
                  {parsed.rows.slice(0, 50).map((r, i) => (
                    <tr key={i}>
                      <td>{i + 1}</td>
                      <td>{r.title || <span className={styles.error}>missing</span>}</td>
                      <td>{(r.answer || '').toUpperCase() || <span className={styles.error}>missing</span>}</td>
                      <td>
                        {r.mark || 1} / −{r.negative_mark || 0.25}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {error && <p className={`${styles.error} mt-2`}>{error}</p>}
          <div className='d-flex justify-content-end mt-3'>
            <Button disabled={!parsed.rows.length || isLoading} onClick={submit}>
              Import {parsed.rows.length || ''} questions {isLoading && <Spinner animation='border' size='sm' />}
            </Button>
          </div>
        </Modal.Body>
      </Modal>
    </>
  )
}
