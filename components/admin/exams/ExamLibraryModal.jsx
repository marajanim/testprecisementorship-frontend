import { API } from '@/api'
import styles from '@/components/admin/exams/Exams.module.css'
import { ExamBatchHtml } from '@/components/admin/exams/ExamBatchPicker'
import Button from '@/components/admin/shared/Button'
import { useState } from 'react'
import { Form, Modal, Spinner } from 'react-bootstrap'
import { useMutation, useQuery } from 'react-query'
import Select from 'react-select'
import { toast } from 'react-toastify'

const LETTERS = ['A', 'B', 'C', 'D']

// Same filters and dependencies as ExamBatch's "Add Question from Library".
const GROUP_FILTERS = [
  { key: 'examTypeIds', type: 'examType', label: 'Exam Type' },
  { key: 'institutionIds', type: 'institution', label: 'Institution', parent: 'examTypeIds' },
  { key: 'yearIds', type: 'year', label: 'Year', parent: 'institutionIds' },
  { key: 'unitIds', type: 'unit', label: 'Unit', parent: 'institutionIds' },
  { key: 'shiftIds', type: 'shift', label: 'Shift', parent: 'institutionIds' },
]
const CONFIG_FILTERS = [
  { key: 'subjectIds', type: 'subject', label: 'Subject' },
  { key: 'chapterIds', type: 'chapter', label: 'Chapter', parent: 'subjectIds' },
  { key: 'topicIds', type: 'topic', label: 'Topic', parent: 'chapterIds' },
]

const newConfig = () => ({ subjectIds: [], chapterIds: [], topicIds: [], questionCount: 10 })
const newGroup = () => ({ examTypeIds: [], institutionIds: [], yearIds: [], unitIds: [], shiftIds: [], configurations: [newConfig()] })

/** One multi-select filter; options come from ExamBatch, under the selected parent. */
function TagFilter({ filter, values, parentValues, onChange }) {
  const needsParent = !!filter.parent
  const enabled = !needsParent || parentValues.length > 0
  const q = useQuery([API.EXAMS.GET_BANK_TAGS.name, filter.type, needsParent ? parentValues : []], API.EXAMS.GET_BANK_TAGS, {
    enabled,
    staleTime: 10 * 60 * 1000,
    keepPreviousData: true,
  })
  const tags = q.data?.data?.data?.tags || []
  const ids = new Set(tags.map((t) => t.id))
  const options = tags.map((t) => ({ value: t.id, label: (t.parentId && ids.has(t.parentId) ? '↳ ' : '') + t.title }))
  const selected = options.filter((o) => values.includes(o.value))
  return (
    <div style={{ flex: '1 1 170px', minWidth: 150 }}>
      <label className={styles.meta} style={{ fontWeight: 600 }}>
        {filter.label}
      </label>
      <Select
        isMulti
        isSearchable
        isClearable
        isDisabled={!enabled}
        isLoading={enabled && q.isFetching}
        menuPosition='fixed'
        closeMenuOnSelect={false}
        placeholder={enabled ? 'Any' : `Pick ${GROUP_FILTERS.concat(CONFIG_FILTERS).find((f) => f.key === filter.parent)?.label} first`}
        options={options}
        value={selected}
        onChange={(v) => onChange((v || []).map((o) => o.value))}
        styles={{ valueContainer: (b) => ({ ...b, maxHeight: 70, overflowY: 'auto' }) }}
      />
    </div>
  )
}

/**
 * "Add questions from library": ExamBatch's exam-builder filters (groups of
 * exam type / institution / year / unit / shift, each with subject /
 * chapter / topic rows and a question count) -> Generate -> preview ->
 * add. Questions stay linked to ExamBatch (latest version used).
 */
export default function ExamLibraryModal({ children, exam, onAdded }) {
  const [open, setOpen] = useState(false)
  const [groups, setGroups] = useState([newGroup()])
  const [result, setResult] = useState(null)
  const [selected, setSelected] = useState({})
  const { mutateAsync: generate, isLoading: generating } = useMutation(API.EXAMS.GENERATE_BANK_QUESTIONS)
  const { mutateAsync: addQuestions, isLoading: adding } = useMutation(API.EXAMS.ADD_BANK_QUESTIONS)

  const setGroup = (gi, patch) => setGroups((gs) => gs.map((g, i) => (i === gi ? { ...g, ...patch } : g)))
  const setConfig = (gi, ci, patch) =>
    setGroups((gs) =>
      gs.map((g, i) => (i === gi ? { ...g, configurations: g.configurations.map((c, j) => (j === ci ? { ...c, ...patch } : c)) } : g))
    )

  // Clearing a parent clears what depended on it.
  const childrenOf = (key, list) => list.filter((f) => f.parent === key)
  const clearBelow = (obj, key, list) => {
    const out = {}
    for (const f of childrenOf(key, list)) {
      out[f.key] = []
      Object.assign(out, clearBelow(obj, f.key, list))
    }
    return out
  }

  const run = async () => {
    const empty = groups.some((g) => g.configurations.some((c) => GROUP_FILTERS.every((f) => !g[f.key].length) && CONFIG_FILTERS.every((f) => !c[f.key].length)))
    if (empty) return toast.error('Every row needs at least one filter (e.g. a subject or chapter)')
    try {
      const { data } = await generate({
        exam_id: exam._id,
        groups: groups.map((g) => ({
          ...Object.fromEntries(GROUP_FILTERS.map((f) => [f.key, g[f.key]])),
          configurations: g.configurations.map((c) => ({
            ...Object.fromEntries(CONFIG_FILTERS.map((f) => [f.key, c[f.key]])),
            questionCount: Math.min(Math.max(Number(c.questionCount) || 1, 1), 200),
          })),
        })),
      })
      const r = data.data
      setResult(r)
      setSelected(Object.fromEntries(r.questions.filter((q) => !q.in_exam).map((q) => [q.id, true])))
      if (!r.questions.length) toast.info('No questions match these filters')
    } catch (err) {
      toast.error(err?.response?.data?.msg || err?.message)
    }
  }

  const add = async () => {
    try {
      const ids = Object.keys(selected).map(Number)
      const { data } = await addQuestions({ id: exam._id, bank_ids: ids })
      toast.success(`${data.data.added} question${data.data.added === 1 ? '' : 's'} added from the library`)
      setOpen(false)
      setResult(null)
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
          <Modal.Title>
            Add questions from library
            <div className={styles.meta} style={{ fontSize: 14, fontWeight: 400 }}>
              Same filters as ExamBatch. Questions stay linked to ExamBatch, so students always get the latest version.
            </div>
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {!result ? (
            <>
              {groups.map((g, gi) => (
                <div key={gi} className={styles.qItem} style={{ display: 'block', marginBottom: 12, position: 'relative' }}>
                  {groups.length > 1 && (
                    <button type='button' className={styles.iconBtn} style={{ position: 'absolute', right: 10, top: 10 }} onClick={() => setGroups(groups.filter((_, i) => i !== gi))}>
                      Remove group
                    </button>
                  )}
                  <div className='d-flex flex-wrap gap-2' style={{ paddingRight: groups.length > 1 ? 110 : 0 }}>
                    {GROUP_FILTERS.map((f) => (
                      <TagFilter
                        key={f.key}
                        filter={f}
                        values={g[f.key]}
                        parentValues={f.parent ? g[f.parent] : []}
                        onChange={(v) => setGroup(gi, { [f.key]: v, ...clearBelow(g, f.key, GROUP_FILTERS) })}
                      />
                    ))}
                  </div>
                  <hr />
                  {g.configurations.map((c, ci) => (
                    <div key={ci} className='d-flex flex-wrap gap-2 align-items-end mb-2'>
                      {CONFIG_FILTERS.map((f) => (
                        <TagFilter
                          key={f.key}
                          filter={f}
                          values={c[f.key]}
                          parentValues={f.parent ? c[f.parent] : []}
                          onChange={(v) => setConfig(gi, ci, { [f.key]: v, ...clearBelow(c, f.key, CONFIG_FILTERS) })}
                        />
                      ))}
                      <div style={{ width: 120 }}>
                        <label className={styles.meta} style={{ fontWeight: 600 }}>
                          Question count
                        </label>
                        <Form.Control type='number' min={1} max={200} value={c.questionCount} onChange={(e) => setConfig(gi, ci, { questionCount: e.target.value })} />
                      </div>
                      <button
                        type='button'
                        className={styles.iconBtn}
                        style={{ height: 38 }}
                        title='Remove row'
                        disabled={g.configurations.length === 1}
                        onClick={() => setGroup(gi, { configurations: g.configurations.filter((_, j) => j !== ci) })}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                  <Button variant='secondary' onClick={() => setGroup(gi, { configurations: [...g.configurations, newConfig()] })}>
                    Add configuration
                  </Button>
                </div>
              ))}
              <Button variant='secondary' onClick={() => setGroups([...groups, newGroup()])}>
                Add group
              </Button>
              <p className={`${styles.hint} mt-3`}>
                A question is picked when it matches at least one value in every filter you set. Each row picks its count at random; a
                question is never picked twice. Only MCQs with 2–4 options are used.
              </p>
            </>
          ) : (
            <>
              <div className={styles.cards}>
                {result.rows.map((r, i) => (
                  <div key={i} className={styles.card}>
                    <b>
                      {r.found} / {r.requested}
                    </b>
                    <span>
                      Row {i + 1} · {r.available.toLocaleString()} available
                    </span>
                  </div>
                ))}
              </div>
              <Form.Check
                type='checkbox'
                id='lib-all'
                label={`Select all (${result.questions.filter((q) => !q.in_exam).length})`}
                checked={result.questions.filter((q) => !q.in_exam).every((q) => selected[q.id])}
                onChange={(e) => setSelected(e.target.checked ? Object.fromEntries(result.questions.filter((q) => !q.in_exam).map((q) => [q.id, true])) : {})}
              />
              <div className={styles.qList}>
                {result.questions.map((q, i) => (
                  <label key={q.id} className={styles.qItem} style={{ cursor: q.in_exam ? 'default' : 'pointer', opacity: q.in_exam ? 0.6 : 1 }}>
                    <input
                      type='checkbox'
                      disabled={q.in_exam}
                      checked={!!selected[q.id] || q.in_exam}
                      onChange={() =>
                        setSelected((s) => {
                          const n = { ...s }
                          n[q.id] ? delete n[q.id] : (n[q.id] = true)
                          return n
                        })
                      }
                    />
                    <div className={styles.qNum}>{i + 1}.</div>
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
                        ExamBatch #{q.id}
                        {q.in_exam && ' · already in this exam'}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </>
          )}
        </Modal.Body>
        <Modal.Footer className='d-flex justify-content-between'>
          {!result ? (
            <>
              <span />
              <Button onClick={run} disabled={generating}>
                Generate questions {generating && <Spinner animation='border' size='sm' />}
              </Button>
            </>
          ) : (
            <>
              <Button variant='secondary' onClick={() => setResult(null)}>
                ← Change filters
              </Button>
              <div className='d-flex gap-2'>
                <Button variant='secondary' onClick={run} disabled={generating}>
                  Pick again {generating && <Spinner animation='border' size='sm' />}
                </Button>
                <Button onClick={add} disabled={!selectedCount || adding}>
                  Add {selectedCount} to exam {adding && <Spinner animation='border' size='sm' />}
                </Button>
              </div>
            </>
          )}
        </Modal.Footer>
      </Modal>
    </>
  )
}
