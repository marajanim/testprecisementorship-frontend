import { API } from '@/api'
import AdminLayout from '@/components/admin/AdminLayout'
import { Field, Help, Pick, Row, Segment, Toggle, area, field } from '@/components/admin/CourseForm'
import ExamQuestions from '@/components/admin/exams/ExamQuestions'
import { moduleOptions, splitEmails } from '@/components/admin/exams/ExamSettings'
import ExamTypeCards, { RadioCard } from '@/components/admin/exams/ExamTypeCards'
import { Btn, C, I, Panel, Svg, errMsg } from '@/components/pm/admin/kit'
import { formatExamDate, fromLocalInput, toLocalInput } from '@/utils/examUtils'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import { toast } from 'react-toastify'

// Admin: make an exam in 4 short steps. The draft is created after step 1
// (so the question tools have an exam to add to); its id and step live in
// the URL, so a refresh keeps your place. Everything not asked here keeps
// its default and can be changed later on the exam's Settings tab.

const STEPS = ['Name', 'Questions', 'Who & when', 'Review']
const TYPE_LABEL = { mock: 'Mock Exam', stopwatch: 'Stopwatch Challenge' }

function Stepper({ step }) {
  return (
    <ol aria-label='Steps' style={{ display: 'flex', gap: '8px', listStyle: 'none', padding: 0, margin: '0 0 22px', flexWrap: 'wrap' }}>
      {STEPS.map((s, i) => {
        const n = i + 1
        const done = n < step
        const on = n === step
        return (
          <li key={s} aria-current={on ? 'step' : undefined} style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '1 1 140px', minWidth: 0 }}>
            <span style={{ flexShrink: 0, width: '30px', height: '30px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 800, background: done ? C.green : on ? C.red : '#FFFFFF', color: done || on ? '#FFFFFF' : C.faint, border: done || on ? 'none' : `1.5px solid ${C.line}` }}>{done ? '✓' : n}</span>
            <span style={{ fontSize: '14px', fontWeight: on ? 800 : 600, color: on ? C.ink : C.muted, whiteSpace: 'nowrap' }}>{s}</span>
            {n < STEPS.length && <span aria-hidden='true' style={{ flex: 1, height: '2px', minWidth: '12px', borderRadius: '2px', background: done ? C.green : C.line }} />}
          </li>
        )
      })}
    </ol>
  )
}

const StepCard = ({ title, sub, children }) => (
  <Panel style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
    <div>
      <h2 style={{ margin: 0, fontSize: '22px', fontWeight: 800 }}>{title}</h2>
      {sub && <p style={{ margin: '4px 0 0', fontSize: '15px', color: C.muted }}>{sub}</p>}
    </div>
    {children}
  </Panel>
)

const Nav = ({ back, next, nextLabel, busy, extra }) => (
  <div style={{ display: 'flex', gap: '10px', justifyContent: 'space-between', alignItems: 'center', marginTop: '18px', flexWrap: 'wrap' }}>
    <span>{back && <Btn icon={I.back} onClick={back}>Back</Btn>}</span>
    <span style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
      {extra}
      {next && (
        <Btn variant='primary' disabled={busy} onClick={next}>
          {busy ? 'Saving…' : nextLabel}
        </Btn>
      )}
    </span>
  </div>
)

export default function NewExam() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const id = router.query.id
  const step = Math.min(4, Math.max(1, Number(router.query.step) || 1))
  const go = (s, newId = id) => router.replace({ pathname: '/admin/exams/new', query: newId ? { id: newId, step: s } : { step: s } }, undefined, { shallow: true })

  const examQuery = useQuery([API.EXAMS.GET_EXAM.name, id], API.EXAMS.GET_EXAM, { enabled: !!id })
  const exam = examQuery.data?.data?.data
  const refresh = () => {
    queryClient.invalidateQueries(API.EXAMS.GET_EXAM.name)
    queryClient.invalidateQueries(API.EXAMS.GET_EXAMS.name)
  }

  let body
  if (id && !exam) body = <p style={{ color: examQuery.isError ? C.red : C.faint }}>{examQuery.isError ? errMsg(examQuery.error) : 'Loading…'}</p>
  else if (step === 1) body = <StepName exam={exam} onDone={(newId) => go(2, newId)} onSaved={refresh} />
  else if (step === 2) body = <StepQuestions exam={exam} onSaved={refresh} back={() => go(1)} next={() => go(3)} />
  else if (step === 3) body = <StepWho exam={exam} onSaved={refresh} back={() => go(2)} next={() => go(4)} />
  else body = <StepReview exam={exam} onSaved={refresh} back={() => go(3)} />

  return (
    <AdminLayout redesigned>
      <div style={{ color: C.ink, fontFamily: 'Inter, LiPurno, sans-serif', maxWidth: step === 2 ? 'none' : '820px' }}>
        <Link href='/admin/exams'>
          <a style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '14px', fontWeight: 600, color: C.muted, textDecoration: 'none', marginBottom: '10px' }}>
            <Svg svg={I.back} />
            All exams
          </a>
        </Link>
        <h1 style={{ margin: '0 0 6px', fontSize: '32px', fontWeight: 800, letterSpacing: '-0.02em' }}>{exam ? exam.title : 'New exam'}</h1>
        <p style={{ margin: '0 0 18px', fontSize: '15px', color: C.muted }}>
          Step {step} of 4.{exam ? ' Saved as a draft as you go: students see nothing until you publish.' : ''}
        </p>
        <Stepper step={step} />
        {body}
      </div>
    </AdminLayout>
  )
}

/* Step 1: name, type, minutes. Creates the draft (or renames it on Back). */
function StepName({ exam, onDone, onSaved }) {
  const [title, setTitle] = useState(exam?.title || '')
  const [type, setType] = useState(exam?.type || 'mock')
  const [duration, setDuration] = useState(exam ? exam.duration_minutes : 30)
  const { mutateAsync: createExam, isLoading: creating } = useMutation(API.EXAMS.CREATE_EXAM)
  const { mutateAsync: updateExam, isLoading: updating } = useMutation(API.EXAMS.UPDATE_EXAM)

  const next = async () => {
    if (!title.trim()) return toast.error('Please give the exam a name.')
    if (type === 'mock' && !(Number(duration) > 0)) return toast.error('How many minutes do students get?')
    const payload = { title: title.trim(), type, duration_minutes: type === 'mock' ? Number(duration) || 0 : 0 }
    try {
      if (exam) {
        await updateExam({ id: exam._id, ...payload })
        onSaved()
        onDone(exam._id)
      } else {
        const { data } = await createExam(payload)
        onDone(data.data.exam._id)
      }
    } catch (err) {
      toast.error(errMsg(err))
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        next()
      }}
      noValidate
    >
      <StepCard title='Name the exam' sub='You can change all of this later.'>
        <Field label='Exam name' id='pmw-title' required>
          <input id='pmw-title' autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder='e.g. HSC Physics Weekly Mock 1' style={field} />
        </Field>
        <Field label='Type'>
          <ExamTypeCards value={type} onChange={setType} />
        </Field>
        {type === 'mock' && (
          <Field label='Minutes' id='pmw-min' required help='How long each student gets once they start'>
            <input id='pmw-min' type='number' min={1} value={duration} onChange={(e) => setDuration(e.target.value)} style={{ ...field, maxWidth: '160px' }} />
          </Field>
        )}
      </StepCard>
      <Nav next={next} nextLabel='Next: add questions →' busy={creating || updating} />
    </form>
  )
}

/* Step 2: the existing question tools (new, library, chapter, CSV). */
function StepQuestions({ exam, onSaved, back, next }) {
  const n = exam.questions.length
  return (
    <>
      <StepCard title='Add questions' sub='Pick them by chapter or from the library, type a new one, or import a CSV file.'>
        <ExamQuestions exam={exam} onSaved={onSaved} />
      </StepCard>
      <Nav back={back} next={() => (n ? next() : toast.error('Add at least one question first.'))} nextLabel={`Next: who takes it →`} />
    </>
  )
}

/* Step 3: course + module (or anyone with the link) and when it's open; the rest under More options. */
function StepWho({ exam, onSaved, back, next }) {
  const c0 = (exam.course_ids || [])[0]
  const [audience, setAudience] = useState(exam.audience || 'assigned')
  const [course, setCourse] = useState(c0 ? { value: c0._id, label: c0.title } : null)
  const [module, setModule] = useState(exam.module_id ? { value: exam.module_id._id, label: exam.module_id.title } : null)
  const [opens, setOpens] = useState(toLocalInput(exam.start_at))
  const [deadline, setDeadline] = useState(toLocalInput(exam.deadline))
  const [more, setMore] = useState(false)
  const [description, setDescription] = useState(exam.description || '')
  const [instructions, setInstructions] = useState(exam.instructions || '')
  const [shuffle, setShuffle] = useState(!!exam.shuffle_questions)
  const [board, setBoard] = useState(exam.show_leaderboard !== false)
  const [review, setReview] = useState(exam.review_after || 'submit')
  const [emails, setEmails] = useState((exam.student_ids || []).map((s) => s.email).filter(Boolean).join('\n'))
  const linkOnly = audience === 'everyone'
  const { mutateAsync: updateExam, isLoading } = useMutation(API.EXAMS.UPDATE_EXAM)

  const coursesQuery = useQuery([API.COURSES.GET_COURSES.name, { admin: true }], API.COURSES.GET_COURSES, { staleTime: 5 * 60 * 1000, cacheTime: 30 * 60 * 1000 })
  const courseOptions = useMemo(
    () =>
      (Array.isArray(coursesQuery.data?.data) ? coursesQuery.data.data : [])
        .filter((x) => x.type === 'course')
        .map((x) => ({ value: x._id, label: `${x.title}${x.hide ? ' (hidden)' : ''}` })),
    [coursesQuery.data]
  )
  const modulesQuery = useQuery([API.MODULES.GET_MODULES.name, { course_id: course?.value }], API.MODULES.GET_MODULES, { enabled: !!course?.value })
  const modules = useMemo(() => moduleOptions(modulesQuery.data?.data?.data || []), [modulesQuery.data])
  useEffect(() => {
    if (module && modules.length) {
      const full = modules.find((m) => m.value === module.value)
      if (full && full.label !== module.label) setModule(full)
    }
  }, [modules])

  const save = async () => {
    if (!linkOnly && (!course || !module)) return toast.error('Choose the course and the module')
    if (linkOnly && course && !module) return toast.error('Choose the module too, or clear the course')
    if (opens && deadline && new Date(deadline) <= new Date(opens)) return toast.error('The deadline must be after the opening time')
    try {
      const { data } = await updateExam({
        id: exam._id,
        audience,
        course_ids: course ? [course.value] : [],
        module_id: module ? module.value : null,
        start_at: fromLocalInput(opens),
        deadline: fromLocalInput(deadline),
        description,
        instructions,
        shuffle_questions: shuffle,
        show_leaderboard: board,
        review_after: review,
        student_emails: linkOnly ? [] : splitEmails(emails),
      })
      const missing = data?.data?.not_found_emails || []
      if (missing.length) toast.warning(`${missing.length} email(s) have no website account and were skipped: ${missing.join(', ')}`)
      onSaved()
      next()
    } catch (err) {
      toast.error(errMsg(err))
    }
  }

  return (
    <>
      <StepCard title='Who takes it, and when' sub='Students of a course see it inside a module in the app, next to its videos.'>
        <div role='radiogroup' aria-label='Who can take it' className='pmf-row' style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: '10px' }}>
          <RadioCard on={!linkOnly} title='Students of a course' text='Only that course’s students can take it.' onClick={() => setAudience('assigned')} />
          <RadioCard on={linkOnly} title='Anyone with the link' text='No course needed. Share the link anywhere.' onClick={() => setAudience('everyone')} />
        </div>
        <Row>
          <Field label='Course' id='pmw-course' hint={linkOnly ? '(optional)' : undefined}>
            <Pick
              inputId='pmw-course'
              isSearchable
              isClearable={linkOnly}
              isLoading={coursesQuery.isLoading}
              placeholder='Choose the course'
              options={courseOptions}
              value={course}
              onChange={(v) => {
                setCourse(v)
                setModule(null)
              }}
            />
          </Field>
          <Field label='Module' id='pmw-module' hint={linkOnly && !course ? '(optional)' : undefined}>
            <Pick
              inputId='pmw-module'
              isSearchable
              isDisabled={!course}
              isLoading={modulesQuery.isFetching}
              placeholder={course ? 'Choose the module' : 'Choose a course first'}
              options={modules}
              value={module}
              onChange={setModule}
              noOptionsMessage={() => 'This course has no modules yet. Add one under Courses → Manage'}
            />
          </Field>
        </Row>
        <Row>
          <Field label='Opens' id='pmw-open' hint='(optional)' help='Empty = as soon as you publish'>
            <input id='pmw-open' type='datetime-local' value={opens} onChange={(e) => setOpens(e.target.value)} style={field} />
          </Field>
          <Field label='Deadline' id='pmw-end' hint='(optional)' help='Empty = no deadline'>
            <input id='pmw-end' type='datetime-local' value={deadline} onChange={(e) => setDeadline(e.target.value)} style={field} />
          </Field>
        </Row>

        <button type='button' aria-expanded={more} onClick={() => setMore(!more)} style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '6px', padding: 0, border: 'none', background: 'transparent', color: C.red, font: '700 15px Inter, sans-serif', cursor: 'pointer' }}>
          <Svg svg={more ? I.up : I.down} />
          {more ? 'Fewer options' : 'More options'}
          <span style={{ fontWeight: 500, color: C.faint }}>(description, instructions, shuffle, leaderboard…)</span>
        </button>
        {more && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', paddingTop: '4px', borderTop: `1px solid ${C.line}` }}>
            <span />
            <Field label='Description' id='pmw-desc' help='Shown on the exam card'>
              <textarea id='pmw-desc' rows={2} value={description} onChange={(e) => setDescription(e.target.value)} style={area} />
            </Field>
            <Field label='Instructions' id='pmw-ins' help='Shown before the student starts; one point per line'>
              <textarea id='pmw-ins' rows={3} placeholder={'Each right answer: +1, wrong: −0.25'} value={instructions} onChange={(e) => setInstructions(e.target.value)} style={area} />
            </Field>
            <Toggle id='pmw-shuffle' checked={shuffle} onChange={setShuffle} label='Shuffle question order for each student' />
            <Toggle id='pmw-board' checked={board} onChange={setBoard} label='Show the leaderboard to students' />
            {exam.type === 'mock' && (
              <Field label='When can students see the correct answers?'>
                <Segment
                  label='When answers are shown'
                  value={review}
                  onChange={setReview}
                  options={[
                    { value: 'submit', label: 'Right after they submit' },
                    { value: 'deadline', label: 'After the deadline' },
                  ]}
                />
              </Field>
            )}
            {!linkOnly && (
              <Field label='Only these students' id='pmw-emails' hint='(optional)'>
                <textarea id='pmw-emails' rows={3} placeholder={'one@example.com\ntwo@example.com'} value={emails} onChange={(e) => setEmails(e.target.value)} style={{ ...area, fontFamily: 'ui-monospace, Consolas, monospace', fontSize: '13px' }} />
                <Help>Empty means every student of the course.</Help>
              </Field>
            )}
          </div>
        )}
      </StepCard>
      <Nav back={back} next={save} nextLabel='Next: review →' busy={isLoading} />
    </>
  )
}

/* Step 4: one look at everything, then publish or keep as a draft. */
function StepReview({ exam, onSaved, back }) {
  const router = useRouter()
  const { mutateAsync: setStatus, isLoading } = useMutation(API.EXAMS.SET_EXAM_STATUS)
  const marks = exam.questions.reduce((s, q) => s + Number(q.mark ?? 1), 0)
  const who =
    exam.audience === 'everyone'
      ? 'Anyone logged in, with the link'
      : `${(exam.course_ids || []).map((c) => c.title).join(', ') || '—'}${exam.module_id ? ` › ${exam.module_id.title}` : ''}${exam.student_ids?.length ? ` · only ${exam.student_ids.length} student${exam.student_ids.length > 1 ? 's' : ''}` : ''}`
  const rows = [
    ['Name', exam.title, 1],
    ['Type', `${TYPE_LABEL[exam.type]}${exam.type === 'mock' ? ` · ${exam.duration_minutes} min` : ''}`, 1],
    ['Questions', `${exam.questions.length} questions · ${Math.round(marks * 100) / 100} marks`, 2],
    ['Who', who, 3],
    ['Opens', exam.start_at ? formatExamDate(exam.start_at) : 'As soon as you publish', 3],
    ['Deadline', exam.deadline ? formatExamDate(exam.deadline) : 'No deadline', 3],
  ]
  const finish = async (publish) => {
    if (publish) {
      try {
        await setStatus({ id: exam._id, status: 'published' })
        toast.success(exam.audience === 'everyone' ? 'Published - anyone with the link can take it now' : 'Published - the course’s students see it in the app now')
        onSaved()
      } catch (err) {
        return toast.error(errMsg(err))
      }
    } else toast.success('Saved as a draft')
    router.push(`/admin/exams/${exam._id}`)
  }
  return (
    <>
      <StepCard title='Check and publish' sub='Students see the exam as soon as you publish (or from its opening time).'>
        <div style={{ border: `1px solid ${C.line}`, borderRadius: '16px' }}>
          {rows.map(([k, v, s], i) => (
            <div key={k} style={{ display: 'flex', gap: '14px', alignItems: 'center', padding: '12px 16px', borderTop: i ? `1px solid ${C.line}` : 'none' }}>
              <span style={{ width: '96px', flexShrink: 0, fontSize: '14px', color: C.faint }}>{k}</span>
              <span style={{ flex: 1, minWidth: 0, fontSize: '15px', fontWeight: 700, overflowWrap: 'anywhere' }}>{v}</span>
              <button
                type='button'
                onClick={() => router.replace({ pathname: '/admin/exams/new', query: { id: exam._id, step: s } }, undefined, { shallow: true })}
                style={{ border: 'none', background: 'transparent', color: C.red, font: '700 14px Inter, sans-serif', cursor: 'pointer', padding: '4px' }}
              >
                Change
              </button>
            </div>
          ))}
        </div>
        {exam.share_url && (
          <Help>
            Exam link: <span style={{ fontFamily: 'ui-monospace, Consolas, monospace' }}>{exam.share_url}</span>
          </Help>
        )}
      </StepCard>
      <Nav
        back={back}
        extra={
          <Btn disabled={isLoading} onClick={() => finish(false)}>
            Save as draft
          </Btn>
        }
        next={() => finish(true)}
        nextLabel='Publish now'
        busy={isLoading}
      />
    </>
  )
}
