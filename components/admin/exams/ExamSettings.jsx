import { API } from '@/api'
import { Card, Field, Help, Pick, Row, Segment, Toggle, area, field } from '@/components/admin/CourseForm'
import ExamTypeCards, { RadioCard } from '@/components/admin/exams/ExamTypeCards'
import { Btn, C, errMsg } from '@/components/pm/admin/kit'
import { fromLocalInput, toLocalInput } from '@/utils/examUtils'
import { useEffect, useMemo, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useMutation, useQuery } from 'react-query'
import { toast } from 'react-toastify'

// Exam "Settings" tab (redesign "AExamSet" board): the old Details and Assign
// tabs in one form with one Save. Same fields and checks as before.

export const splitEmails = (text) => [...new Set(String(text).split(/[\s,;]+/).map((e) => e.trim()).filter(Boolean))]

/** "Chapter 2 › Part A" labels for a course's modules, in course order. */
export const moduleOptions = (modules) => {
  const byParent = new Map()
  for (const m of modules) {
    const key = m.parent_module_id ? String(m.parent_module_id) : ''
    if (!byParent.has(key)) byParent.set(key, [])
    byParent.get(key).push(m)
  }
  const out = []
  const walk = (parent, prefix) => {
    for (const m of (byParent.get(parent) || []).sort((a, b) => a.serial - b.serial)) {
      const label = prefix ? `${prefix} › ${m.title}` : m.title
      out.push({ value: m._id, label })
      walk(String(m._id), label)
    }
  }
  walk('', '')
  return out
}

const toForm = (exam) => {
  const c = (exam.course_ids || [])[0]
  return {
    title: exam.title,
    type: exam.type,
    description: exam.description || '',
    instructions: exam.instructions || '',
    duration_minutes: exam.duration_minutes || 0,
    start_at: toLocalInput(exam.start_at),
    deadline: toLocalInput(exam.deadline),
    shuffle_questions: !!exam.shuffle_questions,
    review_after: exam.review_after || 'submit',
    show_leaderboard: exam.show_leaderboard !== false,
    audience: exam.audience || 'assigned',
    course: c ? { value: c._id, label: c.title } : null,
    module: exam.module_id ? { value: exam.module_id._id, label: exam.module_id.title } : null,
    emails: (exam.student_ids || []).map((s) => s.email).filter(Boolean).join('\n'),
  }
}

export default function ExamSettings({ exam, onSaved }) {
  const { register, handleSubmit, watch, reset, setValue, control } = useForm({ defaultValues: toForm(exam) })
  const { mutateAsync: updateExam, isLoading } = useMutation(API.EXAMS.UPDATE_EXAM)
  const [notFound, setNotFound] = useState([])
  const type = watch('type')
  const audience = watch('audience')
  const course = watch('course')
  const module = watch('module')
  const emails = watch('emails')
  const linkOnly = audience === 'everyone'

  useEffect(() => reset(toForm(exam)), [exam._id, exam.updatedAt])

  const coursesQuery = useQuery([API.COURSES.GET_COURSES.name, { admin: true }], API.COURSES.GET_COURSES, { staleTime: 5 * 60 * 1000, cacheTime: 30 * 60 * 1000 })
  const courseOptions = useMemo(
    () =>
      (Array.isArray(coursesQuery.data?.data) ? coursesQuery.data.data : [])
        .filter((c) => c.type === 'course')
        .map((c) => ({ value: c._id, label: `${c.title}${c.hide ? ' (hidden)' : ''}` })),
    [coursesQuery.data]
  )
  const modulesQuery = useQuery([API.MODULES.GET_MODULES.name, { course_id: course?.value }], API.MODULES.GET_MODULES, { enabled: !!course?.value })
  const modules = useMemo(() => moduleOptions(modulesQuery.data?.data?.data || []), [modulesQuery.data])

  // Show the full "Parent › Child" label once the course's modules load.
  useEffect(() => {
    if (module && modules.length) {
      const full = modules.find((m) => m.value === module.value)
      if (full && full.label !== module.label) setValue('module', full)
    }
  }, [modules])

  const onSubmit = async (v) => {
    if (!v.title?.trim()) return toast.error('Please add a title.')
    if (v.type === 'mock' && !(Number(v.duration_minutes) > 0)) return toast.error('Please set the duration in minutes.')
    if (!linkOnly && (!v.course || !v.module)) return toast.error('Choose the course and the module')
    if (linkOnly && v.course && !v.module) return toast.error('Choose the module too, or clear the course')
    try {
      const { data } = await updateExam({
        id: exam._id,
        title: v.title.trim(),
        type: v.type,
        description: v.description,
        instructions: v.instructions,
        duration_minutes: Number(v.duration_minutes) || 0,
        start_at: fromLocalInput(v.start_at),
        deadline: fromLocalInput(v.deadline),
        shuffle_questions: !!v.shuffle_questions,
        review_after: v.review_after,
        show_leaderboard: !!v.show_leaderboard,
        audience: v.audience,
        course_ids: v.course ? [v.course.value] : [],
        module_id: v.module ? v.module.value : null,
        // "Only these students" applies to course exams only.
        student_emails: linkOnly ? [] : splitEmails(v.emails),
      })
      const missing = data?.data?.not_found_emails || []
      setNotFound(missing)
      toast[missing.length ? 'warning' : 'success'](missing.length ? `Saved. ${missing.length} email(s) have no website account and were skipped.` : 'Saved')
      onSaved()
    } catch (err) {
      toast.error(errMsg(err))
    }
  }

  const emailCount = splitEmails(emails).length
  const dateField = { ...field, colorScheme: 'light' }
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className='pme-grid' style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.35fr) minmax(0,1fr)', gap: '18px', alignItems: 'start' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', minWidth: 0 }}>
        <Card title='Exam details' id='pme-s-details'>
          <Field label='Title' id='pme-title' required>
            <input id='pme-title' style={field} {...register('title')} />
          </Field>
          <Field label='Type'>
            <ExamTypeCards value={type} onChange={(v) => setValue('type', v)} />
          </Field>
          <Field label='Description' id='pme-desc' help='Shown on the exam card'>
            <textarea id='pme-desc' rows={3} style={area} {...register('description')} />
          </Field>
          <Field label='Instructions' id='pme-instr' help='Shown before the student starts; one point per line'>
            <textarea id='pme-instr' rows={5} placeholder={'Each right answer: +1, wrong: −0.25\nDon’t leave the app during the exam'} style={area} {...register('instructions')} />
          </Field>
        </Card>
        <Card title='Timing' id='pme-s-time'>
          <Row cols={3}>
            <Field label={type === 'mock' ? 'Duration (minutes)' : 'Time cap (minutes)'} id='pme-dur' required={type === 'mock'} help={type === 'mock' ? undefined : '0 = no cap'}>
              <input id='pme-dur' type='number' min={type === 'mock' ? 1 : 0} style={field} {...register('duration_minutes')} />
            </Field>
            <Field label='Opens at' id='pme-start' help='Empty = as soon as published'>
              <input id='pme-start' type='datetime-local' style={dateField} {...register('start_at')} />
            </Field>
            <Field label='Deadline' id='pme-end' help='Empty = no deadline'>
              <input id='pme-end' type='datetime-local' style={dateField} {...register('deadline')} />
            </Field>
          </Row>
          <Help>A student who starts late still gets the full duration, but never past the deadline. The exam is submitted at whichever comes first.</Help>
        </Card>
        <Card title='Student view' id='pme-s-view'>
          <Controller name='shuffle_questions' control={control} render={({ field: f }) => <Toggle id='pme-shuffle' checked={f.value} onChange={f.onChange} label='Shuffle question order for each student' />} />
          <Controller name='show_leaderboard' control={control} render={({ field: f }) => <Toggle id='pme-board' checked={f.value} onChange={f.onChange} label='Show the leaderboard to students' />} />
          {type === 'mock' && (
            <Field label='When can students see the correct answers and explanations?'>
              <Controller
                name='review_after'
                control={control}
                render={({ field: f }) => (
                  <Segment
                    label='When answers are shown'
                    value={f.value}
                    onChange={f.onChange}
                    options={[
                      { value: 'submit', label: 'Right after they submit' },
                      { value: 'deadline', label: 'Only after the deadline' },
                    ]}
                  />
                )}
              />
              <Help>After the deadline stops answers being shared while others are still taking it.</Help>
            </Field>
          )}
        </Card>
      </div>

      <div className='pmf-side' style={{ display: 'flex', flexDirection: 'column', gap: '14px', minWidth: 0, position: 'sticky', top: '88px' }}>
        <Card title='Who can take it' id='pme-s-who'>
          <div role='radiogroup' aria-label='Who can take it' style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <RadioCard on={!linkOnly} title='Students of a course' text='Shows inside a course module in the app. Only that course’s students (or the emails below) can take it.' onClick={() => setValue('audience', 'assigned')} />
            <RadioCard on={linkOnly} title='Anyone with the link' text='No course needed. Anyone logged in can take it from the link (announcement, push, message).' onClick={() => setValue('audience', 'everyone')} />
          </div>
          <Field label='Course' id='pme-course' hint={linkOnly ? '(optional)' : undefined} help={linkOnly ? 'Optional: also show the exam inside one of this course’s modules.' : 'Includes students who bought a bundle or package that contains it.'}>
            <Controller
              name='course'
              control={control}
              render={({ field: f }) => (
                <Pick
                  inputId='pme-course'
                  isSearchable
                  isClearable={linkOnly}
                  isLoading={coursesQuery.isLoading}
                  placeholder={linkOnly ? 'None: the exam is only reached by its link' : 'The course this exam belongs to'}
                  options={courseOptions}
                  value={f.value}
                  onChange={(v) => {
                    f.onChange(v)
                    setValue('module', null)
                  }}
                />
              )}
            />
          </Field>
          <Field label='Module' id='pme-module' help='The exam appears inside this module, next to its videos and quizzes. A module called e.g. “Exams” keeps them together.'>
            <Controller
              name='module'
              control={control}
              render={({ field: f }) => (
                <Pick
                  inputId='pme-module'
                  isSearchable
                  isDisabled={!course}
                  isLoading={modulesQuery.isFetching}
                  placeholder={course ? 'The module (chapter) the exam goes in' : 'Choose a course first'}
                  options={modules}
                  value={f.value}
                  onChange={f.onChange}
                  noOptionsMessage={() => 'This course has no modules yet. Add one under Courses → Manage'}
                />
              )}
            />
          </Field>
          {!linkOnly && (
            <Field label='Only these students' id='pme-emails' hint='(optional)'>
              <textarea id='pme-emails' rows={4} placeholder={'one@example.com\ntwo@example.com'} style={{ ...area, fontFamily: 'ui-monospace, Consolas, monospace', fontSize: '13px' }} {...register('emails')} />
              <Help>{emailCount ? `${emailCount} email${emailCount === 1 ? '' : 's'}: only these students of the course see the exam.` : 'Empty means every student of the course.'} One per line, or separated by commas.</Help>
              {!!notFound.length && <p style={{ margin: '6px 0 0', fontSize: '13px', color: C.red }}>No website account for: {notFound.join(', ')}</p>}
            </Field>
          )}
        </Card>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <Btn onClick={() => reset(toForm(exam))}>Discard</Btn>
          <Btn variant='primary' type='submit' disabled={isLoading}>
            {isLoading ? 'Saving…' : 'Save'}
          </Btn>
        </div>
      </div>
    </form>
  )
}
