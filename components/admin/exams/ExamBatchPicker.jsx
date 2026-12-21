import { API } from '@/api'
import ExamHtml from '@/components/Exam/ExamHtml'
import styles from '@/components/admin/exams/Exams.module.css'
import Button from '@/components/admin/shared/Button'
import { useEffect, useMemo, useState } from 'react'
import { Form, Modal, Spinner } from 'react-bootstrap'
import { useMutation, useQuery } from 'react-query'
import { toast } from 'react-toastify'

const LETTERS = ['A', 'B', 'C', 'D']
const PAGE = 20

/** ExamBatch HTML for the admin preview: sanitized, maths drawn like students see it. */
export const ExamBatchHtml = ({ html, className }) => <ExamHtml className={className} html={html} format='html' />

const flatten = (nodes, depth = 0, out = []) => {
  for (const n of nodes || []) {
    out.push({ id: n.id, title: n.title, total: n.total, depth, type: n.type })
    flatten(n.children, depth + 1, out)
  }
  return out
}

/**
 * "Add from question bank": the shared Precise Mentorship question bank on
 * ExamBatch - subject -> paper -> chapter (-> topic), the same questions
 * ExamBatch uses. Added questions stay linked: students always get
 * ExamBatch's latest version.
 */
export default function ExamBatchPicker({ children, exam, onAdded }) {
  const [open, setOpen] = useState(false)
  const [groupKey, setGroupKey] = useState('')
  const [paperId, setPaperId] = useState('')
  const [tagId, setTagId] = useState('')
  const [search, setSearch] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState({})

  const catalog = useQuery([API.EXAMS.GET_BANK_CATALOG.name], API.EXAMS.GET_BANK_CATALOG, {
    enabled: open,
    staleTime: 10 * 60 * 1000,
    retry: false,
  })
  const subjects = catalog.data?.data?.data?.subjects || []
  const group = subjects.find((s) => s.key === groupKey)

  const syllabus = useQuery([API.EXAMS.GET_BANK_SYLLABUS.name, paperId], API.EXAMS.GET_BANK_SYLLABUS, {
    enabled: open && !!paperId,
    staleTime: 10 * 60 * 1000,
  })
  const nodes = useMemo(() => flatten(syllabus.data?.data?.data?.chapters), [syllabus.data])

  const listParams = { tag_id: tagId || paperId, search: appliedSearch, offset: page * PAGE, limit: PAGE, exam_id: exam._id }
  const list = useQuery([API.EXAMS.GET_BANK_QUESTIONS.name, listParams], API.EXAMS.GET_BANK_QUESTIONS, {
    enabled: open && !!(tagId || paperId),
    keepPreviousData: true,
  })
  const items = list.data?.data?.data?.questions || []
  const total = list.data?.data?.data?.total || 0
  const pages = Math.max(1, Math.ceil(total / PAGE))

  const { mutateAsync: addQuestions, isLoading: adding } = useMutation(API.EXAMS.ADD_BANK_QUESTIONS)

  useEffect(() => setPage(0), [tagId, paperId, appliedSearch])

  const toggle = (q) => {
    const next = { ...selected }
    if (next[q.id]) delete next[q.id]
    else next[q.id] = true
    setSelected(next)
  }
  const pickable = items.filter((q) => !q.in_exam)
  const allOnPage = pickable.length > 0 && pickable.every((q) => selected[q.id])

  const add = async () => {
    try {
      const ids = Object.keys(selected).map(Number)
      const { data } = await addQuestions({ id: exam._id, bank_ids: ids })
      const r = data.data
      toast.success(`${r.added} question${r.added === 1 ? '' : 's'} added from ExamBatch${r.already ? ` (${r.already} already in the exam)` : ''}`)
      setSelected({})
      setOpen(false)
      onAdded()
    } catch (err) {
      toast.error(err?.response?.data?.msg || err?.message)
    }
  }

  const selectedCount = Object.keys(selected).length

  return (
    <>
      <span onClick={() => setOpen(true)}>{children}</span>
      <Modal show={open} onHide={() => setOpen(false)} size='xl' scrollable>
        <Modal.Header closeButton>
          <Modal.Title>Add from ExamBatch question bank</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {catalog.isError ? (
            <p className={styles.error}>{catalog.error?.response?.data?.msg || "Couldn't reach the ExamBatch question bank."}</p>
          ) : (
            <>
              <div className={styles.row}>
                <Form.Select
                  value={groupKey}
                  onChange={(e) => {
                    setGroupKey(e.target.value)
                    setPaperId('')
                    setTagId('')
                  }}
                >
                  <option value=''>{catalog.isLoading ? 'Loading subjects…' : 'Subject'}</option>
                  {subjects.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.title} ({s.total.toLocaleString()})
                    </option>
                  ))}
                </Form.Select>
                <Form.Select
                  value={paperId}
                  disabled={!group}
                  onChange={(e) => {
                    setPaperId(e.target.value)
                    setTagId('')
                  }}
                >
                  <option value=''>Paper</option>
                  {(group?.papers || []).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.total.toLocaleString()})
                    </option>
                  ))}
                </Form.Select>
                <Form.Select value={tagId} disabled={!paperId || syllabus.isLoading} onChange={(e) => setTagId(e.target.value)}>
                  <option value=''>{syllabus.isLoading ? 'Loading chapters…' : 'Whole paper (or pick a chapter / topic)'}</option>
                  {nodes.map((n) => (
                    <option key={`${n.id}-${n.depth}`} value={n.id}>
                      {'   '.repeat(n.depth)}
                      {n.depth ? '↳ ' : ''}
                      {n.title} ({n.total})
                    </option>
                  ))}
                </Form.Select>
              </div>
              <form
                className='d-flex gap-2 mt-2'
                onSubmit={(e) => {
                  e.preventDefault()
                  setAppliedSearch(search.trim())
                }}
              >
                <Form.Control value={search} onChange={(e) => setSearch(e.target.value)} placeholder='Search question text (optional)' />
                <Button type='submit' variant='secondary'>
                  Search
                </Button>
              </form>

              {!paperId ? (
                <p className='text-muted mt-3'>Choose a subject and paper to see ExamBatch questions.</p>
              ) : list.isLoading ? (
                <p className='mt-3'>
                  <Spinner animation='border' size='sm' /> Loading questions from ExamBatch… (a big chapter can take a few seconds)
                </p>
              ) : list.isError ? (
                <p className={`${styles.error} mt-3`}>{list.error?.response?.data?.msg || "Couldn't load the questions."}</p>
              ) : (
                <>
                  <div className='d-flex align-items-center justify-content-between mt-3'>
                    <Form.Check
                      type='checkbox'
                      id='bank-page-all'
                      label={`Select all on this page`}
                      checked={allOnPage}
                      disabled={!pickable.length}
                      onChange={(e) => {
                        const next = { ...selected }
                        pickable.forEach((q) => (e.target.checked ? (next[q.id] = true) : delete next[q.id]))
                        setSelected(next)
                      }}
                    />
                    <span className={styles.meta}>
                      {total.toLocaleString()} questions {list.isFetching && <Spinner animation='border' size='sm' />}
                    </span>
                  </div>
                  {!items.length && <p className='text-muted mt-3'>No questions here.</p>}
                  <div className={styles.qList}>
                    {items.map((q, i) => (
                      <label key={q.id} className={styles.qItem} style={{ cursor: q.in_exam ? 'default' : 'pointer', opacity: q.in_exam ? 0.6 : 1 }}>
                        <input type='checkbox' disabled={q.in_exam} checked={!!selected[q.id] || q.in_exam} onChange={() => toggle(q)} />
                        <div className={styles.qNum}>{page * PAGE + i + 1}.</div>
                        <div className={styles.qBody}>
                          <ExamBatchHtml html={q.html} className={styles.qTitle} />
                          <div className={styles.qOptions}>
                            {q.options.map((o, k) => (
                              <div key={k} className={o.answer ? styles.right : ''} style={{ display: 'flex', gap: 4 }}>
                                <span>{LETTERS[k]}.</span>
                                <ExamBatchHtml html={o.html} />
                                {o.answer && <span>✓</span>}
                              </div>
                            ))}
                          </div>
                          <div className={styles.qMeta}>
                            ExamBatch #{q.id} · {q.explanation ? 'has explanation' : 'no explanation'}
                            {q.in_exam && ' · already in this exam'}
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </Modal.Body>
        <Modal.Footer className='d-flex justify-content-between'>
          <div className='d-flex align-items-center gap-2'>
            <Button variant='secondary' disabled={page === 0} onClick={() => setPage(page - 1)}>
              Previous
            </Button>
            <span className={styles.meta}>
              Page {page + 1} of {pages}
            </span>
            <Button variant='secondary' disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>
              Next
            </Button>
          </div>
          <Button disabled={!selectedCount || adding} onClick={add}>
            Add {selectedCount || ''} selected {adding && <Spinner animation='border' size='sm' />}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  )
}
